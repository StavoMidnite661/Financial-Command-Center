import { SdkFinanceClient } from './client';
import { SdkWallet, SdkApiResponse } from './types';

export class SdkWallets {
  constructor(private client: SdkFinanceClient) {}

  /**
   * Get list of wallets (coins) for the user
   * GET /coins/user
   */
  async getWallets(): Promise<SdkApiResponse<SdkWallet[]>> {
    return this.client.get<SdkWallet[]>('/coins/user');
  }

  /**
   * Get total balance across all wallets
   */
  async getTotalBalance(): Promise<SdkApiResponse<{ total: number; currency: string }>> {
    const wallets = await this.getWallets();
    if (!wallets.success || !wallets.data) return { success: false, error: wallets.error };
    
    const total = wallets.data.reduce((acc, w) => acc + w.balance, 0);
    return { success: true, data: { total, currency: 'USD' } };
  }
}
