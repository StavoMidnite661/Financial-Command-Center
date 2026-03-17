import { SdkAuth } from './auth';
import { SdkWallets } from './wallets';
import { SdkTransactions } from './transactions';
import { SdkExchange } from './exchange';
import { SdkAuthResponse, SdkApiResponse, SdkError } from './types';

export class SdkFinanceClient {
  private baseUrl: string;
  private token: string | null = null;
  private version: string = '4.53.0';

  public auth: SdkAuth;
  public wallets: SdkWallets;
  public transactions: SdkTransactions;
  public exchange: SdkExchange;

  constructor() {
    this.baseUrl = process.env.SDK_FINANCE_API_URL || 'https://api.sdk.finance/v1';
    this.auth = new SdkAuth(this);
    this.wallets = new SdkWallets(this);
    this.transactions = new SdkTransactions(this);
    this.exchange = new SdkExchange(this);
  }

  setToken(token: string) {
    this.token = token;
  }

  async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<SdkApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');
    headers.set('X-Api-Version', this.version);
    
    if (this.token) {
      headers.set('Authorization', `Bearer ${this.token}`);
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: {
            errorCode: data.errorCode || response.status.toString(),
            message: data.message || response.statusText,
            details: data.details,
          },
        };
      }

      return {
        success: true,
        data: data as T,
      };
    } catch (error: any) {
      return {
        success: false,
        error: {
          errorCode: 'FETCH_ERROR',
          message: error.message || 'Unknown network error',
        },
      };
    }
  }

  async get<T>(endpoint: string, options: RequestInit = {}): Promise<SdkApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T>(endpoint: string, body: any, options: RequestInit = {}): Promise<SdkApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    });
  }
}

// Export singleton instance
export const sdkClient = new SdkFinanceClient();
