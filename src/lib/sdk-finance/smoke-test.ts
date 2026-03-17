import { SdkFinanceClient } from './index';

async function smokeTest() {
  console.log('🚀 Starting SDK.finance Client Smoke Test');
  
  // 1. Initialize Client
  const client = new SdkFinanceClient();
  console.log('✅ Client initialized');
  
  // 2. Check Auth Methods
  console.log('🔍 Checking Auth status...');
  try {
    const isAuth = await client.auth.checkSession();
    console.log('✅ Auth check executed (Status:', isAuth, ')');
  } catch (error) {
    console.log('ℹ️ Auth check error handled');
  }
  
  // 3. Check Wallet Methods
  console.log('🔍 Checking Wallet client...');
  if (typeof client.wallets.getWallets === 'function') {
    console.log('✅ Wallets client found');
  } else {
    throw new Error('Wallets client missing getWallets method');
  }
  
  // 4. Check Transaction Methods
  console.log('🔍 Checking Transaction client...');
  if (typeof client.transactions.getTransactions === 'function') {
    console.log('✅ Transactions client found');
  } else {
    throw new Error('Transactions client missing getTransactions method');
  }
  
  // 5. Check Exchange Methods
  console.log('🔍 Checking Exchange client...');
  if (typeof client.exchange.getRates === 'function') {
    console.log('✅ Exchange client found');
  } else {
    throw new Error('Exchange client missing getRates method');
  }
  
  console.log('\n✨ Smoke Test Completed Successfully (Client structure is valid)');
}

smokeTest().catch(err => {
  console.error('❌ Smoke Test Failed:', err);
  process.exit(1);
});
