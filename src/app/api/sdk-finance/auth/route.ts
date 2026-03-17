import { NextResponse } from 'next/server';
import { sdkClient } from '@/lib/sdk-finance';

export async function POST() {
  try {
    const login = process.env.SDK_FINANCE_LOGIN;
    const password = process.env.SDK_FINANCE_PASSWORD;

    if (!login || !password) {
      return NextResponse.json({ 
        success: false, 
        message: 'SDK.finance credentials not configured' 
      }, { status: 500 });
    }

    const response = await sdkClient.auth.login(login, password);
    
    return NextResponse.json({ 
      success: response.success,
      connected: response.success,
      message: response.success ? 'Connected to SDK.finance' : 'Authentication failed'
    });
  } catch (error) {
    return NextResponse.json({ success: false, message: 'Connection error' }, { status: 500 });
  }
}
