import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Process settlement batch
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { transactionIds } = body
    
    if (!transactionIds || !Array.isArray(transactionIds) || transactionIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Transaction IDs are required' },
        { status: 400 }
      )
    }
    
    // Create batch
    const batchNumber = `BATCH-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`.toUpperCase()
    
    const batch = await db.settlementBatch.create({
      data: {
        batchNumber,
        status: 'PENDING',
        totalCount: transactionIds.length
      }
    })
    
    // Queue transactions
    await db.transaction.updateMany({
      where: { id: { in: transactionIds } },
      data: {
        status: 'QUEUED',
        settlementBatchId: batch.id
      }
    })
    
    return NextResponse.json({
      success: true,
      data: batch,
      message: 'Settlement batch created'
    })
  } catch (error) {
    console.error('Settlement error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create settlement' },
      { status: 500 }
    )
  }
}

// Get settlement status
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    
    const batches = await db.settlementBatch.findMany({
      where: status ? { status } : undefined,
      include: {
        transactions: {
          select: { id: true, amount: true, status: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    
    return NextResponse.json({
      success: true,
      data: batches
    })
  } catch (error) {
    console.error('Settlement fetch error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch settlements' },
      { status: 500 }
    )
  }
}
