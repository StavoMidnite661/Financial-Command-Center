import { NextRequest, NextResponse } from 'next/server';
import { sdkClient } from '@/lib/sdk-finance';

async function ensureAuth() {
  const login = process.env.SDK_FINANCE_LOGIN;
  const password = process.env.SDK_FINANCE_PASSWORD;
  if (login && password) await sdkClient.auth.login(login, password);
}

export async function GET(request: NextRequest) {
  try {
    await ensureAuth();
    const { searchParams } = new URL(request.url);
    const pageSize = Number(searchParams.get('limit')) || 20;
    const walletId = searchParams.get('walletId') || undefined;

    const response = await sdkClient.transactions.getTransactions({ pageSize, walletId });
    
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
    const response = await sdkClient.transactions.createTransfer(body);
    
    if (!response.success) {
      return NextResponse.json(response.error, { status: 400 });
    }
    
    return NextResponse.json(response.data);
  } catch (error) {
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
