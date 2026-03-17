import { SdkFinanceClient } from './client';
import { SdkAuthResponse, SdkApiResponse } from './types';

export class SdkAuth {
  constructor(private client: SdkFinanceClient) {}

  /**
   * Login to SDK.finance
   * POST /authorization
   */
  async login(login: string, password: string): Promise<SdkApiResponse<SdkAuthResponse>> {
    const response = await this.client.post<SdkAuthResponse>('/authorization', {
      login,
      password,
    });

    if (response.success && response.data) {
      this.client.setToken(response.data.accessToken);
    }

    return response;
  }

  /**
   * Confirm 2FA
   * POST /authorization/confirm
   */
  async confirm2FA(otp: string): Promise<SdkApiResponse<SdkAuthResponse>> {
    const response = await this.client.post<SdkAuthResponse>('/authorization/confirm', {
      otp,
    });

    if (response.success && response.data) {
      this.client.setToken(response.data.accessToken);
    }

    return response;
  }

  /**
   * Get current token status
   */
  async checkSession(): Promise<boolean> {
    const response = await this.client.get('/profile');
    return response.success;
  }
}
