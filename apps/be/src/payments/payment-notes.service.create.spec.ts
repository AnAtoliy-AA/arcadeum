import { BadRequestException, ConflictException } from '@nestjs/common';
import { PaymentNotesService, sanitizeNoteText } from './payment-notes.service';

/** A real Error that still carries Mongo's error code, as the driver throws. */
const failure = (details: { code?: number }): Error =>
  Object.assign(new Error('save failed'), details);

function make(opts: {
  order?: Record<string, unknown>;
  captured?: Record<string, unknown>;
  exists?: boolean;
  saveError?: { code?: number };
}) {
  const save = jest
    .fn()
    .mockImplementation(() =>
      opts.saveError
        ? Promise.reject(failure(opts.saveError))
        : Promise.resolve(),
    );
  const ctor = jest
    .fn()
    .mockImplementation((data: unknown) => ({ ...(data as object), save }));
  const noteModel = Object.assign(ctor, {
    exists: jest.fn().mockResolvedValue(opts.exists ? { _id: 1 } : null),
  });
  const paypal = {
    getOrder: jest.fn().mockResolvedValue(opts.order),
    captureOrder: jest.fn().mockResolvedValue(opts.captured),
  };
  const svc = new PaymentNotesService(
    noteModel as never,
    {} as never,
    paypal as never,
  );
  return { svc, ctor, paypal, save };
}

const completed = (value = '5.00') => ({
  id: 'ORDER17CHARS000001',
  status: 'COMPLETED',
  purchase_units: [{ amount: { currency_code: 'USD', value } }],
});
const dto = {
  note: 'Great games',
  amount: 9999,
  currency: 'EUR',
  transactionId: 'ORDER17CHARS000001',
  isPublic: true,
};

describe('PaymentNotesService.createNote', () => {
  it('stores the PayPal amount and currency, not the client claim', async () => {
    const { svc, ctor } = make({ order: completed('5.00') });
    await svc.createNote(dto, '64b000000000000000000001');
    expect((ctor.mock.calls as unknown[][])[0][0]).toMatchObject({
      amount: 5,
      currency: 'USD',
    });
  });

  it('rejects an invented transaction id (order not found)', async () => {
    const { svc, ctor, paypal } = make({});
    paypal.getOrder.mockRejectedValue(new Error('404'));
    await expect(svc.createNote(dto, 'u')).rejects.toThrow();
    expect(ctor).not.toHaveBeenCalled();
  });

  it('rejects an order that is not paid', async () => {
    const { svc, ctor } = make({ order: { status: 'CREATED' } });
    await expect(svc.createNote(dto, 'u')).rejects.toThrow(
      new BadRequestException('payments.noteUnverified'),
    );
    expect(ctor).not.toHaveBeenCalled();
  });

  it('captures an approved order, then accepts it', async () => {
    const { svc, paypal } = make({
      order: { status: 'APPROVED' },
      captured: completed(),
    });
    await svc.createNote(dto, '64b000000000000000000001');
    expect(paypal.captureOrder).toHaveBeenCalledWith('ORDER17CHARS000001');
  });

  it('allows one note per order', async () => {
    const { svc, paypal } = make({ order: completed(), exists: true });
    await expect(svc.createNote(dto, 'u')).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(paypal.getOrder).not.toHaveBeenCalled();
  });

  it('maps a unique-index race to a conflict', async () => {
    const { svc } = make({ order: completed(), saveError: { code: 11000 } });
    await expect(
      svc.createNote(dto, '64b000000000000000000001'),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('refuses links in a public note', async () => {
    const { svc, ctor } = make({ order: completed() });
    await expect(
      svc.createNote({ ...dto, note: 'buy at http://spam.example' }, 'u'),
    ).rejects.toThrow(new BadRequestException('payments.noteInvalid'));
    expect(ctor).not.toHaveBeenCalled();
  });
});

describe('sanitizeNoteText', () => {
  it('strips markup and control characters, collapses spaces', () => {
    expect(sanitizeNoteText('  Hi <b>there</b>\n\n friend\u0000 ')).toBe(
      'Hi bthere/b friend',
    );
  });
  it('flags bare domains and www links', () => {
    expect(sanitizeNoteText('visit www.x.test')).toBe('');
    expect(sanitizeNoteText('spam.com')).toBe('');
    expect(sanitizeNoteText('Love this site!')).toBe('Love this site!');
  });
});
