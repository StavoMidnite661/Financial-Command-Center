import { NextRequest, NextResponse } from 'next/server'

interface Transaction {
  id: string
  type: 'incoming' | 'outgoing'
  amount: number
  currency: string
  from: string
  to: string
  status: 'verified' | 'pending' | 'processing' | 'failed'
  spvProof: string
  timestamp: string
  blockHeight: number
  confirmations: number
  gasFee?: number
  memo?: string
}

// Generate random transaction
function generateTransaction(index: number): Transaction {
  const statuses: Transaction['status'][] = ['verified', 'pending', 'processing', 'verified', 'verified', 'verified']
  const currencies = ['USDC', 'BTC', 'ETH', 'EURC', 'SOL', 'USDT']
  const types: Transaction['status'][] = ['incoming', 'outgoing']
  
  const now = Date.now()
  const timestamp = new Date(now - index * 30000 - Math.random() * 60000)
  
  return {
    id: `TX${now - index * 30000}${Math.random().toString(36).substr(2, 6)}`.toUpperCase(),
    type: Math.random() > 0.5 ? 'incoming' : 'outgoing',
    amount: Math.random() * 50000 + 100,
    currency: currencies[Math.floor(Math.random() * currencies.length)],
    from: `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 4)}`,
    to: `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 4)}`,
    status: statuses[Math.floor(Math.random() * statuses.length)],
    spvProof: `SPV-${Math.random().toString(36).substr(2, 16)}`.toUpperCase(),
    timestamp: timestamp.toISOString(),
    blockHeight: 892456 + index,
    confirmations: Math.floor(Math.random() * 12) + 1,
    gasFee: Math.random() * 5 + 0.1,
    memo: Math.random() > 0.7 ? 'Payment for services' : undefined
  }
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const limit = parseInt(searchParams.get('limit') || '20')
  const status = searchParams.get('status')
  const currency = searchParams.get('currency')
  const type = searchParams.get('type')
  
  // Generate transactions
  let transactions: Transaction[] = []
  for (let i = 0; i < limit * 2; i++) {
    transactions.push(generateTransaction(i))
  }
  
  // Apply filters
  if (status) {
    transactions = transactions.filter(t => t.status === status)
  }
  if (currency) {
    transactions = transactions.filter(t => t.currency === currency)
  }
  if (type) {
    transactions = transactions.filter(t => t.type === type)
  }
  
  // Limit results
  transactions = transactions.slice(0, limit)
  
  // Calculate summary stats
  const stats = {
    total: transactions.length,
    totalVolume: transactions.reduce((sum, t) => sum + t.amount, 0),
    byStatus: {
      verified: transactions.filter(t => t.status === 'verified').length,
      pending: transactions.filter(t => t.status === 'pending').length,
      processing: transactions.filter(t => t.status === 'processing').length,
      failed: transactions.filter(t => t.status === 'failed').length
    },
    byCurrency: currencies => {
      const result = {}
      currencies.forEach(c => {
        result[c] = transactions.filter(t => t.currency === c).length
      })
      return result
    }
  }
  
  return NextResponse.json({
    success: true,
    data: transactions,
    stats,
    timestamp: new Date().toISOString()
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Simulate transaction creation
    const newTransaction: Transaction = {
      id: `TX${Date.now()}${Math.random().toString(36).substr(2, 6)}`.toUpperCase(),
      type: body.type || 'outgoing',
      amount: body.amount || 0,
      currency: body.currency || 'USDC',
      from: body.from || `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 4)}`,
      to: body.to || `0x${Math.random().toString(16).substr(2, 8)}...${Math.random().toString(16).substr(2, 4)}`,
      status: 'pending',
      spvProof: `SPV-${Math.random().toString(36).substr(2, 16)}`.toUpperCase(),
      timestamp: new Date().toISOString(),
      blockHeight: 892479,
      confirmations: 0,
      gasFee: Math.random() * 5 + 0.1
    }
    
    return NextResponse.json({
      success: true,
      data: newTransaction,
      message: 'Transaction submitted for SPV verification'
    })
    
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Invalid transaction data' },
      { status: 400 }
    )
  }
}
