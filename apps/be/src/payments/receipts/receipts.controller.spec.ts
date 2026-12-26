import { NotFoundException } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { ConfigService } from '@nestjs/config';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { JwtAuthGuard } from '../../auth/jwt/jwt.guard';
import { ReceiptsController } from './receipts.controller';
import { ReceiptHistoryQueryDto, ReceiptNumberParamDto } from './receipts.dto';
import type { ReceiptsService } from './receipts.service';
import type { ReceiptView } from './receipt.types';
import { explorerTxUrl, resolveCluster } from './explorer-url';

const view = { receiptNumber: 'R-20261101-AAAAAAAA' } as ReceiptView;

function build() {
  const service = {
    listForUser: jest.fn(),
    listPageForUser: jest.fn(),
    findForUser: jest.fn(),
  };
  const controller = new ReceiptsController(
    service as unknown as ReceiptsService,
  );
  return { controller, service };
}

const req = (userId: string) => ({ user: { userId } }) as never;

describe('ReceiptsController access control', () => {
  it('requires a session on the whole controller', () => {
    const guards: unknown = Reflect.getMetadata(
      GUARDS_METADATA,
      ReceiptsController,
    );
    expect(guards).toContain(JwtAuthGuard);
  });

  it('looks receipts up with the session user, never a client id', async () => {
    const { controller, service } = build();
    service.findForUser.mockResolvedValue(view);
    await controller.detail(req('user-a'), {
      receiptNumber: view.receiptNumber,
    });
    expect(service.findForUser).toHaveBeenCalledWith(
      'user-a',
      view.receiptNumber,
    );
  });

  it("answers 404 for another user's or a missing receipt", async () => {
    const { controller, service } = build();
    service.findForUser.mockResolvedValue(null);
    await expect(
      controller.detail(req('user-b'), { receiptNumber: view.receiptNumber }),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('paginates the session user history only', async () => {
    const { controller, service } = build();
    service.listPageForUser.mockResolvedValue({ items: [] });
    await controller.history(req('user-a'), { page: 2, pageSize: 5 });
    expect(service.listPageForUser).toHaveBeenCalledWith('user-a', 2, 5);
  });
});

describe('receipt DTOs', () => {
  it('rejects malformed receipt numbers', async () => {
    const bad = plainToInstance(ReceiptNumberParamDto, {
      receiptNumber: '{"$ne":null}',
    });
    expect(await validate(bad)).toHaveLength(1);
    const ok = plainToInstance(ReceiptNumberParamDto, {
      receiptNumber: 'R-20261101-AB12CD34',
    });
    expect(await validate(ok)).toHaveLength(0);
  });

  it('bounds page and pageSize', async () => {
    const bad = plainToInstance(ReceiptHistoryQueryDto, {
      page: '0',
      pageSize: '500',
    });
    expect((await validate(bad)).length).toBe(2);
    const ok = plainToInstance(ReceiptHistoryQueryDto, {
      page: '2',
      pageSize: '10',
    });
    expect(await validate(ok)).toHaveLength(0);
  });
});

describe('explorer url', () => {
  const cfg = (values: Record<string, string>) =>
    ({ get: (k: string) => values[k] }) as unknown as ConfigService;

  it('defaults to mainnet', () => {
    expect(resolveCluster(cfg({}))).toBe('mainnet-beta');
    expect(explorerTxUrl(cfg({}), 'sig1')).toBe('https://solscan.io/tx/sig1');
  });

  it('uses devnet from SOLANA_CLUSTER or a devnet RPC', () => {
    expect(explorerTxUrl(cfg({ SOLANA_CLUSTER: 'devnet' }), 'sig1')).toBe(
      'https://solscan.io/tx/sig1?cluster=devnet',
    );
    expect(
      resolveCluster(cfg({ SOLANA_RPC_URL: 'https://api.devnet.solana.com' })),
    ).toBe('devnet');
  });
});
