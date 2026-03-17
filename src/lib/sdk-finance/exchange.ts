import { SdkFinanceClient } from './client';
import { SdkExchangeRate, SdkApiResponse, SdkTransaction } from './types';

export class SdkExchange {
  constructor(private client: SdkFinanceClient) {}

  /**
   * Get list of supported exchange rates
   * GET /rates
   */
  async getRates(): Promise<SdkApiResponse<SdkExchangeRate[]>> {
    return this.client.get<SdkExchangeRate[]>('/rates');
  }

  /**
   * Create a currency exchange
   * POST /exchanges
   */
  async createExchange(data: {
    sourceWalletId: string;
    destinationWalletId: string;
    amount: number;
  }): Promise<SdkApiResponse<SdkTransaction>> {
    return this.client.post<SdkTransaction>('/exchanges', data);
  }
}
