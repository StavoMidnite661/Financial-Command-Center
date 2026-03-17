import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Get master account status
export async function GET() {
  try {
    let masterAccount = await db.masterAccount.findUnique({
      where: { id: 'MASTER-001' }
    })
    
    // Initialize master account if it doesn't exist
    if (!masterAccount) {
      masterAccount = await db.masterAccount.create({
        data: {
          id: 'MASTER-001',
          name: 'SOLVR Master Reserve',
          totalReserve: 10000000,  // $10M USD backing
          creditsIssued: 0,
          creditsReserved: 0
        }
      })
    }
    
    // Calculate key metrics
    const totalAccounts = await db.internalAccount.count({
      where: { status: 'ACTIVE' }
    })
    
    const totalBalance = await db.internalAccount.aggregate({
      _sum: { balance: true },
      where: { status: 'ACTIVE' }
    })
    
    const pendingTransactions = await db.transaction.count({
      where: { status: { in: ['PENDING', 'QUEUED', 'PROCESSING'] } }
    })
    
    const recentEntries = await db.ledgerEntry.findMany({
      take: 10,
      orderBy: { timestamp: 'desc' },
      include: {
        account: {
          select: { name: true, accountNumber: true, type: true }
        }
      }
    })
    
    // Calculate circulating supply integrity
    const circulatingBalance = totalBalance._sum.balance || 0
    const balanceCheck = Math.abs(masterAccount.creditsIssued - circulatingBalance) < 0.01
    
    return NextResponse.json({
      success: true,
      masterAccount: {
        id: masterAccount.id,
        name: masterAccount.name,
        totalReserve: masterAccount.totalReserve,
        creditsIssued: masterAccount.creditsIssued,
        creditsReserved: masterAccount.creditsReserved,
        availableForIssuance: masterAccount.totalReserve - masterAccount.creditsIssued,
        backingRatio: masterAccount.creditsIssued > 0 
          ? (masterAccount.totalReserve / masterAccount.creditsIssued * 100).toFixed(2) 
          : 100,
        lastUpdated: masterAccount.updatedAt
      },
      networkStats: {
        totalAccounts,
        totalCirculating: circulatingBalance,
        pendingTransactions,
        integrityStatus: balanceCheck ? 'VERIFIED' : 'DISCREPANCY_DETECTED'
      },
      recentEntries,
      timestamp: new Date().toISOString()
    })
  } catch (error) {
    console.error('Master account error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch master account' },
      { status: 500 }
    )
  }
}

// Issue new credits from master account
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { amount, reason, authorizedBy } = body
    
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid amount' },
        { status: 400 }
      )
    }
    
    const masterAccount = await db.masterAccount.findUnique({
      where: { id: 'MASTER-001' }
    })
    
    if (!masterAccount) {
      return NextResponse.json(
        { success: false, error: 'Master account not found' },
        { status: 404 }
      )
    }
    
    if (amount > masterAccount.totalReserve - masterAccount.creditsIssued) {
      return NextResponse.json(
        { success: false, error: 'Insufficient reserve for issuance' },
        { status: 400 }
      )
    }
    
    // Create issuance transaction
    const transaction = await db.transaction.create({
      data: {
        transactionType: 'ISSUANCE',
        amount,
        status: 'COMPLETED',
        purpose: reason || 'Credit issuance',
        createdBy: authorizedBy,
        settledAt: new Date()
      }
    })
    
    // Update master account
    const updatedMaster = await db.masterAccount.update({
      where: { id: 'MASTER-001' },
      data: {
        creditsIssued: { increment: amount }
      }
    })
    
    // Create ledger entry for master
    const lastEntry = await db.ledgerEntry.findFirst({
      orderBy: { sequenceNumber: 'desc' }
    })
    
    const sequenceNumber = (lastEntry?.sequenceNumber || 0) + 1
    const hash = `H${Date.now()}${Math.random().toString(36).substr(2, 8)}`.toUpperCase()
    
    await db.ledgerEntry.create({
      data: {
        sequenceNumber,
        transactionId: transaction.id,
        accountId: 'MASTER-001',
        entryType: 'ISSUANCE',
        amount,
        balanceAfter: updatedMaster.creditsIssued,
        description: reason || 'Credit issuance',
        hash,
        previousHash: lastEntry?.hash
      }
    })
    
    return NextResponse.json({
      success: true,
      transaction: {
        id: transaction.id,
        type: 'ISSUANCE',
        amount,
        status: 'COMPLETED'
      },
      masterAccount: updatedMaster,
      sequenceNumber
    })
  } catch (error) {
    console.error('Issuance error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to process issuance' },
      { status: 500 }
    )
  }
}
