import { apiClient } from '@/shared/lib/api-client';

/** `GET/POST /payments/arc-risk-ack` response. */
export interface ArcRiskAckStatus {
  acknowledged: boolean;
  version: string;
  acknowledgedAt: string | null;
}

export function getArcRiskAck(token?: string): Promise<ArcRiskAckStatus> {
  return apiClient.get<ArcRiskAckStatus>('/payments/arc-risk-ack', { token });
}

/** Only call after the user ticked all three boxes. */
export function acknowledgeArcRisk(token?: string): Promise<ArcRiskAckStatus> {
  return apiClient.post<ArcRiskAckStatus>(
    '/payments/arc-risk-ack',
    { acceptRisk: true, notInvestmentAdvice: true, confirmAdult: true },
    { token },
  );
}
