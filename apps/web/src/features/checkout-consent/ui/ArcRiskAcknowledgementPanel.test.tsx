import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { en } from '@/shared/i18n/messages/checkoutConsent';
import { ApiError } from '@/shared/lib/api-client';

const acknowledgeArcRisk = vi.fn();
vi.mock('@/shared/api/arc-risk-ack', () => ({
  acknowledgeArcRisk: (...a: unknown[]) => acknowledgeArcRisk(...a),
}));
vi.mock('@/shared/i18n/useTranslation', async () =>
  (await import('./test-i18n')).walletEnTranslation(),
);

import { ArcRiskAcknowledgementPanel } from './ArcRiskAcknowledgementPanel';

const tickAll = () => {
  fireEvent.click(screen.getByTestId('arc-risk-accept'));
  fireEvent.click(screen.getByTestId('arc-risk-not-advice'));
  fireEvent.click(screen.getByTestId('arc-risk-adult'));
};

beforeEach(() => {
  acknowledgeArcRisk.mockReset();
});

describe('ArcRiskAcknowledgementPanel', () => {
  it('shows the risk, not-advice and 18+ statements, all unticked', () => {
    render(<ArcRiskAcknowledgementPanel onAcknowledged={vi.fn()} />);
    for (const id of [
      'arc-risk-accept',
      'arc-risk-not-advice',
      'arc-risk-adult',
    ]) {
      expect((screen.getByTestId(id) as HTMLInputElement).checked).toBe(false);
    }
    expect(screen.getByText(en.arcRisk.notAdvice)).toBeTruthy();
    expect(screen.getByText(en.arcRisk.adult)).toBeTruthy();
  });

  it('refuses to save until all three boxes are ticked', () => {
    const onAcknowledged = vi.fn();
    render(<ArcRiskAcknowledgementPanel onAcknowledged={onAcknowledged} />);
    fireEvent.click(screen.getByTestId('arc-risk-accept'));
    fireEvent.click(screen.getByTestId('arc-risk-confirm'));
    expect(acknowledgeArcRisk).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toBe(en.arcRisk.allRequired);
  });

  it('saves the acknowledgement and continues', async () => {
    acknowledgeArcRisk.mockResolvedValue({ acknowledged: true });
    const onAcknowledged = vi.fn();
    render(
      <ArcRiskAcknowledgementPanel token="T" onAcknowledged={onAcknowledged} />,
    );
    tickAll();
    fireEvent.click(screen.getByTestId('arc-risk-confirm'));
    await waitFor(() => expect(onAcknowledged).toHaveBeenCalledTimes(1));
    expect(acknowledgeArcRisk).toHaveBeenCalledWith('T');
  });

  it('shows a region message when the backend blocks the caller', async () => {
    acknowledgeArcRisk.mockRejectedValue(
      new ApiError('blocked', 403, { code: 'GEO_SANCTIONED' }),
    );
    const onAcknowledged = vi.fn();
    render(<ArcRiskAcknowledgementPanel onAcknowledged={onAcknowledged} />);
    tickAll();
    fireEvent.click(screen.getByTestId('arc-risk-confirm'));
    expect((await screen.findByRole('alert')).textContent).toBe(
      en.errors.regionBlocked,
    );
    expect(onAcknowledged).not.toHaveBeenCalled();
  });

  it('shows a retryable error when saving fails', async () => {
    acknowledgeArcRisk.mockRejectedValue(new Error('network'));
    render(<ArcRiskAcknowledgementPanel onAcknowledged={vi.fn()} />);
    tickAll();
    fireEvent.click(screen.getByTestId('arc-risk-confirm'));
    expect((await screen.findByRole('alert')).textContent).toBe(
      en.arcRisk.saveError,
    );
  });
});
