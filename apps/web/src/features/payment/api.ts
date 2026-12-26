import { apiClient, ApiClientOptions } from '@/shared/lib/api-client';
import {
  buildCreatePaymentRequest,
  type CreatePaymentRequest,
  type CreatePaymentResponse,
} from '@arcadeum/games-core/contracts';

export type CreatePaymentSessionParams = CreatePaymentRequest;

export type CreatePaymentSessionResponse = CreatePaymentResponse;

export interface CreateNoteParams {
  note: string;
  amount: number;
  currency: string;
  transactionId: string;
  displayName?: string;
  isPublic?: boolean;
}

export interface PaymentNote {
  id: string;
  note: string;
  amount: number;
  currency: string;
  displayName: string | null;
  createdAt: string;
}

export interface PaginatedNotes {
  notes: PaymentNote[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const paymentApi = {
  createSession: async (
    params: CreatePaymentSessionParams,
    options?: ApiClientOptions,
  ): Promise<CreatePaymentSessionResponse> => {
    return apiClient.post<CreatePaymentSessionResponse>(
      '/payments/session',
      buildCreatePaymentRequest(params),
      options,
    );
  },

  createSubscription: async (
    params: {
      amount: number;
      currency: string;
      interval: 'MONTHLY' | 'YEARLY';
      description?: string;
      returnUrl?: string;
      cancelUrl?: string;
    },
    options?: ApiClientOptions,
  ): Promise<CreatePaymentSessionResponse> => {
    return apiClient.post<CreatePaymentSessionResponse>(
      '/payments/subscription',
      params,
      options,
    );
  },

  createNote: async (
    params: CreateNoteParams,
    options?: ApiClientOptions,
  ): Promise<PaymentNote> => {
    return apiClient.post<PaymentNote>('/payments/notes', params, options);
  },

  getNotes: async (
    page = 0,
    limit = 20,
    options?: ApiClientOptions,
  ): Promise<PaginatedNotes> => {
    return apiClient.get<PaginatedNotes>(
      `/payments/notes?page=${page}&limit=${limit}`,
      options,
    );
  },
};
