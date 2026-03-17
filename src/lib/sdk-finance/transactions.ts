import { SdkFinanceClient } from './client';
import { SdkTransaction, SdkApiResponse } from './types';

export class SdkTransactions {
  constructor(private client: SdkFinanceClient) {}

  /**
   * Get transaction history
   * GET /transactions
   */
  async getTransactions(params?: {
    page?: number;
    pageSize?: number;
    walletId?: string;
  }): Promise<SdkApiResponse<SdkTransaction[]>> {
    const query = new URLSearchParams(params as any).toString();
    return this.client.get<SdkTransaction[]>(`/transactions?${query}`);
  }

  /**
   * Create a transfer between wallets
   * POST /transfers
   */
  async createTransfer(data: {
    senderWalletId: string;
    recipientWalletId: string;
    amount: number;
    description?: string;
  }): Promise<SdkApiResponse<SdkTransaction>> {
    return this.client.post<SdkTransaction>('/transfers', data);
  }
}
