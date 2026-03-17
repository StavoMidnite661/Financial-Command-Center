import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// List all internal accounts
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get('type')
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    
    const where: any = {}
    
    if (type) {
      where.type = type
    }
    if (status) {
      where.status = status
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { accountNumber: { contains: search } }
      ]
    }
    
    const accounts = await db.internalAccount.findMany({
      where,
      include: {
        _count: {
          select: { 
            ledgerEntries: true,
            fromTransactions: true,
            toTransactions: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    
    // Add computed fields
    const enrichedAccounts = accounts.map(account => ({
      ...account,
      transactionCount: account._count.fromTransactions + account._count.toTransactions,
      totalActivity: account._count.ledgerEntries
    }))
    
    return NextResponse.json({
      success: true,
      data: enrichedAccounts,
    })
  } catch (error) {
    console.error('Accounts fetch error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch accounts' },
      { status: 500 }
    )
  }
}

