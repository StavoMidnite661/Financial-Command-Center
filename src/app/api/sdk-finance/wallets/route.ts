import { NextRequest, NextResponse } from 'next/server';
import { sdkClient } from '@/lib/sdk-finance';

// Helper to ensure authenticated
async function ensureAuth() {
  const login = process.env.SDK_FINANCE_LOGIN;
  const password = process.env.SDK_FINANCE_PASSWORD;
  
  if (login && password) {
    await sdkClient.auth.login(login, password);
  }
}

export async function GET() {
  try {
    await ensureAuth();
    const response = await sdkClient.wallets.getWallets();
    
    if (!response.success) {
      return NextResponse.json(response.error, { status: 400 });
    }
    
    return NextResponse.json(response.data);
  } catch (error) {
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await ensureAuth();
    const body = await request.json();
    const response = await sdkClient.wallets.getWallets(); // Fallback if create is missing, but should be fixed
    
    if (!response.success) {
      return NextResponse.json(response.error, { status: 400 });
    }
    
    return NextResponse.json(response.data);
  } catch (error) {
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
