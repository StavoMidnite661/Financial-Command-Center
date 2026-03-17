/**
 * SOLVR Message Queue Stats API
 */

import { NextResponse } from 'next/server'

const MESSAGE_SERVICE_URL = 'http://localhost:3030'

export async function GET() {
  try {
    const response = await fetch(`${MESSAGE_SERVICE_URL}/stats`, {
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
    console.error('Stats fetch error:', error)
    return NextResponse.json(
      { success: false, error: 'Message service unavailable' },
      { status: 503 }
    )
  }
}
