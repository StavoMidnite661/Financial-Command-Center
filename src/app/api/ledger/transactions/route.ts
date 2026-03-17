import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Create a new transaction
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      transactionType,
      fromAccountId,
      toAccountId,
      amount,
      currency,
      purpose,
      reference,
      priority,
      createdBy
    } = body
    
    // Validate required fields
    if (!amount || amount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Amount is required and must be positive' },
        { status: 400 }
      )
    }
    
    if (!toAccountId && !fromAccountId) {
      return NextResponse.json(
        { success: false, error: 'At least one account is required' },
        { status: 400 }
      )
    }
    
    // Create the transaction
    const transaction = await db.transaction.create({
      data: {
        transactionType: transactionType || 'TRANSFER',
        fromAccountId,
        toAccountId,
        amount,
        currency: currency || 'SCRED',
        purpose,
        reference,
        priority: priority || 'NORMAL',
        createdBy,
        status: 'PENDING'
      }
    })
    
    return NextResponse.json({
      success: true,
      data: transaction,
      message: 'Transaction created successfully'
    })
  } catch (error) {
    console.error('Transaction creation error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create transaction' },
      { status: 500 }
    )
  }
}
