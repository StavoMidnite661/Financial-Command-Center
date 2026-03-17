/**
 * SOLVR WebSocket Hook
 * Real-time connection to message processing service
 */

'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { io, Socket } from 'socket.io-client'

export interface RealtimeMessage {
  id: string
  type: 'outgoing' | 'incoming'
  messageType: 'ISO20022' | 'SWIFT' | 'SEPA' | 'ACH' | 'RTGS' | 'RTP'
  amount: number
  currency: string
  sender: string
  receiver: string
  status: 'draft' | 'queued' | 'sending' | 'sent' | 'pending' | 'settled' | 'failed' | 'returned'
  priority: 'normal' | 'urgent' | 'critical'
  purpose: string
  reference: string
  timestamp: Date
  settlementDate?: Date
  spvProof?: string
  confirmations?: number
  signature?: string
  hash?: string
  rawMessage?: string
}

export interface QueueStats {
  queued: number
  processing: number
  settled: number
  failed: number
  totalValue: number
}

export function useMessageSocket() {
  const [connected, setConnected] = useState(false)
  const [messages, setMessages] = useState<RealtimeMessage[]>([])
  const [stats, setStats] = useState<QueueStats>({ queued: 0, processing: 0, settled: 0, failed: 0, totalValue: 0 })
  const socketRef = useRef<Socket | null>(null)
  
  useEffect(() => {
    // Connect to message service via gateway
    const socket = io('http://localhost:3030', {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    })
    
    socketRef.current = socket
    
    socket.on('connect', () => {
      console.log('[WS] Connected to message service')
      setConnected(true)
    })
    
    socket.on('disconnect', () => {
      console.log('[WS] Disconnected from message service')
      setConnected(false)
    })
    
    // Receive all messages
    socket.on('messages:all', (data: RealtimeMessage[]) => {
      setMessages(data.map(m => ({ ...m, timestamp: new Date(m.timestamp) })))
    })
    
    // Receive queue stats
    socket.on('queue:stats', (data: QueueStats) => {
      setStats(data)
    })
    
    // New message queued
    socket.on('message:queued', (message: RealtimeMessage) => {
      setMessages(prev => [{ ...message, timestamp: new Date(message.timestamp) }, ...prev])
    })
    
    // Message processing
    socket.on('message:processing', (message: RealtimeMessage) => {
      setMessages(prev => prev.map(m => m.id === message.id ? { ...message, timestamp: new Date(message.timestamp) } : m))
    })
    
    // Message settled
    socket.on('message:settled', (message: RealtimeMessage) => {
      setMessages(prev => prev.map(m => m.id === message.id ? { ...message, timestamp: new Date(message.timestamp) } : m))
      setStats(prev => ({ ...prev, settled: prev.settled + 1, processing: Math.max(0, prev.processing - 1) }))
    })
    
    // Message failed
    socket.on('message:failed', (message: RealtimeMessage) => {
      setMessages(prev => prev.map(m => m.id === message.id ? { ...message, timestamp: new Date(message.timestamp) } : m))
      setStats(prev => ({ ...prev, failed: prev.failed + 1, processing: Math.max(0, prev.processing - 1) }))
    })
    
    return () => {
      socket.disconnect()
    }
  }, [])
  
  // Create a new message
  const createMessage = useCallback((data: Partial<RealtimeMessage>) => {
    if (socketRef.current) {
      socketRef.current.emit('message:create', data)
    }
  }, [])
  
  // Refresh messages
  const refreshMessages = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.emit('messages:getAll')
      socketRef.current.emit('queue:getStats')
    }
  }, [])
  
  return {
    connected,
    messages,
    stats,
    createMessage,
    refreshMessages
  }
}
