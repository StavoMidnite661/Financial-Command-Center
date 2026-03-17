/**
 * SOLVR Message Processing Service
 * Real-time message queue, processing, and WebSocket streaming
 * 
 * Port: 3030
 * Protocol: WebSocket (Socket.IO) + HTTP REST
 */

import { createServer, IncomingMessage, ServerResponse } from 'http'
import { Server as SocketIOServer, Socket } from 'socket.io'
import { v4 as uuidv4 } from 'uuid'
import CryptoJS from 'crypto-js'

// ============ TYPES ============
interface PaymentMessage {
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

interface MessageQueue {
  queued: PaymentMessage[]
  processing: PaymentMessage[]
  settled: PaymentMessage[]
  failed: PaymentMessage[]
}

interface QueueStats {
  queued: number
  processing: number
  settled: number
  failed: number
  totalValue: number
}

// ============ MESSAGE PROCESSOR CLASS ============
class MessageProcessor {
  private queue: MessageQueue = {
    queued: [],
    processing: [],
    settled: [],
    failed: []
  }
  
  private io: SocketIOServer | null = null
  private signingKey: string = 'SOLVR-DEMO-KEY'
  
  setIO(io: SocketIOServer): void {
    this.io = io
  }
  
  // Generate SHA-256 hash
  generateHash(message: PaymentMessage): string {
    const data = `${message.id}${message.amount}${message.currency}${message.sender}${message.receiver}${message.timestamp}`
    return CryptoJS.SHA256(data).toString()
  }
  
  // Sign message with HMAC-SHA256
  signMessage(message: PaymentMessage): string {
    const hash = this.generateHash(message)
    return CryptoJS.HmacSHA256(hash, this.signingKey).toString()
  }
  
  // Create ISO20022 XML format
  createISO20022(message: PaymentMessage): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.09">
  <FIToFICstmrCdtTrf>
    <GrpHdr>
      <MsgId>${message.id}</MsgId>
      <CreDtTm>${new Date().toISOString()}</CreDtTm>
      <NbOfTxs>1</NbOfTxs>
    </GrpHdr>
    <CdtTrfTxInf>
      <PmtId><EndToEndId>${message.id}</EndToEndId></PmtId>
      <Amt><InstdAmt Ccy="${message.currency}">${message.amount.toFixed(2)}</InstdAmt></Amt>
      <RmtInf><Ustrd>${message.purpose}</Ustrd></RmtInf>
    </CdtTrfTxInf>
  </FIToFICstmrCdtTrf>
</Document>`
  }
  
  // Create SWIFT MT103 format
  createSWIFTMT103(message: PaymentMessage): string {
    const d = message.timestamp
    const dateStr = `${d.getFullYear().toString().slice(-2)}${(d.getMonth()+1).toString().padStart(2,'0')}${d.getDate().toString().padStart(2,'0')}`
    return `{1:F01${message.sender}0000000000}
{2:I103${message.receiver}N}
{4:
:20:${message.reference}
:23B:CRED
:32A:${dateStr}${message.currency}${message.amount.toFixed(2).replace('.',',')}
:70:${message.purpose}
-}`
  }
  
  // Queue a new message
  queueMessage(message: Partial<PaymentMessage>): PaymentMessage {
    const fullMessage: PaymentMessage = {
      id: message.id || `PM${Date.now()}${Math.random().toString(36).substr(2, 6)}`.toUpperCase(),
      type: message.type || 'outgoing',
      messageType: message.messageType || 'ISO20022',
      amount: message.amount || 0,
      currency: message.currency || 'USD',
      sender: message.sender || 'SOLVR-HOLDINGS',
      receiver: message.receiver || 'RECEIVER-BANK',
      status: 'queued',
      priority: message.priority || 'normal',
      purpose: message.purpose || 'Payment',
      reference: message.reference || `REF-${uuidv4().split('-')[0].toUpperCase()}`,
      timestamp: new Date(),
      settlementDate: new Date(Date.now() + 86400000),
    }
    
    // Generate hash and signature
    fullMessage.hash = this.generateHash(fullMessage)
    fullMessage.signature = this.signMessage(fullMessage)
    
    // Generate raw message
    if (fullMessage.messageType === 'ISO20022') {
      fullMessage.rawMessage = this.createISO20022(fullMessage)
    } else if (fullMessage.messageType === 'SWIFT') {
      fullMessage.rawMessage = this.createSWIFTMT103(fullMessage)
    }
    
    this.queue.queued.push(fullMessage)
    
    if (this.io) {
      this.io.emit('message:queued', fullMessage)
    }
    
    console.log(`[QUEUE] ${fullMessage.id} - ${fullMessage.amount} ${fullMessage.currency}`)
    return fullMessage
  }
  
  // Process one message from queue
  async processQueue(): Promise<void> {
    if (this.queue.queued.length === 0) return
    
    const message = this.queue.queued.shift()
    if (!message) return
    
    this.queue.processing.push(message)
    message.status = 'sending'
    
    if (this.io) {
      this.io.emit('message:processing', message)
    }
    
    console.log(`[PROCESSING] ${message.id}`)
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))
    
    // 95% success rate
    const success = Math.random() > 0.05
    
    if (success) {
      message.status = 'settled'
      message.spvProof = `SPV-${uuidv4().split('-')[0].toUpperCase()}`
      message.confirmations = Math.floor(Math.random() * 12) + 6
      
      this.queue.settled.push(message)
      if (this.io) this.io.emit('message:settled', message)
      console.log(`[SETTLED] ${message.id}`)
    } else {
      message.status = 'failed'
      this.queue.failed.push(message)
      if (this.io) this.io.emit('message:failed', message)
      console.log(`[FAILED] ${message.id}`)
    }
    
    this.queue.processing = this.queue.processing.filter(m => m.id !== message.id)
  }
  
  // Get stats
  getStats(): QueueStats {
    return {
      queued: this.queue.queued.length,
      processing: this.queue.processing.length,
      settled: this.queue.settled.length,
      failed: this.queue.failed.length,
      totalValue: [...this.queue.queued, ...this.queue.processing, ...this.queue.settled]
        .reduce((sum, m) => sum + m.amount, 0)
    }
  }
  
  // Get all messages
  getAllMessages(): PaymentMessage[] {
    return [
      ...this.queue.queued,
      ...this.queue.processing,
      ...this.queue.settled.slice(-50),
      ...this.queue.failed.slice(-20)
    ].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
  }
  
  // Start automatic processing
  startAutoProcess(): void {
    setInterval(() => this.processQueue(), 5000)
    console.log('[AUTO] Queue processor started (5s interval)')
  }
}

// ============ CREATE PROCESSOR ============
const processor = new MessageProcessor()

// ============ HTTP SERVER ============
const httpServer = createServer((req: IncomingMessage, res: ServerResponse) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200)
    res.end()
    return
  }
  
  // GET /stats
  if (req.method === 'GET' && req.url === '/stats') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(processor.getStats()))
    return
  }
  
  // GET /messages
  if (req.method === 'GET' && req.url === '/messages') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify(processor.getAllMessages()))
    return
  }
  
  // POST /messages
  if (req.method === 'POST' && req.url === '/messages') {
    let body = ''
    req.on('data', chunk => body += chunk)
    req.on('end', () => {
      try {
        const data = JSON.parse(body)
        const message = processor.queueMessage(data)
        res.writeHead(201, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify(message))
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Invalid JSON' }))
      }
    })
    return
  }
  
  // 404
  res.writeHead(404, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ error: 'Not found' }))
})

// ============ SOCKET.IO SERVER ============
const io = new SocketIOServer(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  path: '/socket.io/'
})

processor.setIO(io)

io.on('connection', (socket: Socket) => {
  console.log(`[WS] Connected: ${socket.id}`)
  
  // Send current state
  socket.emit('queue:stats', processor.getStats())
  socket.emit('messages:all', processor.getAllMessages())
  
  // Handle message creation
  socket.on('message:create', (data: Partial<PaymentMessage>) => {
    const message = processor.queueMessage(data)
    socket.emit('message:created', message)
  })
  
  // Handle stats request
  socket.on('queue:getStats', () => {
    socket.emit('queue:stats', processor.getStats())
  })
  
  // Handle messages request
  socket.on('messages:getAll', () => {
    socket.emit('messages:all', processor.getAllMessages())
  })
  
  socket.on('disconnect', () => {
    console.log(`[WS] Disconnected: ${socket.id}`)
  })
})

// ============ START SERVER ============
const PORT = 3030

httpServer.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║     SOLVR Message Processing Service                       ║
║     Port: ${PORT}                                            ║
║     Status: OPERATIONAL                                     ║
║     HTTP: GET /stats, GET /messages, POST /messages        ║
║     WebSocket: socket.io path /socket.io/                   ║
╚════════════════════════════════════════════════════════════╝
  `)
  
  // Start auto-processing
  processor.startAutoProcess()
})
