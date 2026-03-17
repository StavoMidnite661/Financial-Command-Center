/**
 * SDK.finance API v4.53.0 TypeScript Definitions
 */

export interface SdkAuthResponse {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
  tokenType: string;
}

export interface SdkWallet {
  id: string;
  coinName: string;
  coinShortName: string;
  balance: number;
  availableBalance: number;
  blockedBalance: number;
  currency: string;
  status: 'ACTIVE' | 'DORMANT' | 'CLOSED';
}

export interface SdkTransaction {
  id: string;
  amount: number;
  currency: string;
  type: 'DEPOSIT' | 'WITHDRAWAL' | 'TRANSFER' | 'EXCHANGE' | 'FEE' | 'SWEEP';
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'CANCELLED';
  description?: string;
  reference?: string;
  createdAt: string;
  updatedAt: string;
  sweepingStatus?: string; // Added in v4.53.0
  from?: string;
  to?: string;
}

export interface SdkExchangeRate {
  id: string;
  sourceCurrency: string;
  destinationCurrency: string;
  rate: number;
  timestamp: string;
}

export interface SdkError {
  errorCode: string;
  message: string;
  details?: any;
}

export interface SdkApiResponse<T> {
  success: boolean;
  data?: T;
  error?: SdkError;
}
