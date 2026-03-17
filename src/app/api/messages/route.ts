/**
 * SOLVR Message API
 * Bridge between frontend and message processing service
 */

import { NextRequest, NextResponse } from 'next/server'

const MESSAGE_SERVICE_URL = 'http://localhost:3030'

export async function GET(request: NextRequest) {
  try {
    const response = await fetch(`${MESSAGE_SERVICE_URL}/messages`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
    
    if (!response.ok) {
      throw new Error('Message service unavailable')
    }
    
    const data = await response.json()
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Message fetch error:', error)
    return NextResponse.json(
      { success: false, error: 'Message service unavailable' },
      { status: 503 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const response = await fetch(`${MESSAGE_SERVICE_URL}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
    
    if (!response.ok) {
      throw new Error('Failed to queue message')
    }
    
    const data = await response.json()
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('Message queue error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to queue message' },
      { status: 500 }
    )
  }
}
