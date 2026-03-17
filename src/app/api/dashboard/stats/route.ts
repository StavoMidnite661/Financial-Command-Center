import { NextResponse } from 'next/server'

// Simulated real-time dashboard statistics
export async function GET() {
  const now = Date.now()
  const randomFactor = Math.sin(now / 10000) * 0.1 + 1 // Creates subtle variation
  
  const stats = {
    timestamp: new Date().toISOString(),
    kpis: {
      totalVolume: {
        value: (12847932 * randomFactor).toFixed(2),
        change: (23.5 + Math.random() * 5 - 2.5).toFixed(1),
        unit: 'USD'
      },
      activeUsers: {
        value: Math.floor(15847 * randomFactor),
        change: (12.3 + Math.random() * 3 - 1.5).toFixed(1),
        unit: 'users'
      },
      transactionCount: {
        value: Math.floor(89247 * randomFactor),
        change: (8.7 + Math.random() * 2 - 1).toFixed(1),
        unit: 'transactions'
      },
      complianceScore: {
        value: Math.floor(97 + Math.random() * 2),
        change: (2.1 + Math.random() * 0.5 - 0.25).toFixed(1),
        unit: '%'
      }
    },
    spvStatus: {
      nodesOnline: 3,
      totalNodes: 3,
      avgLatency: Math.floor(14 + Math.random() * 4),
      blockHeight: 892478 + Math.floor((Date.now() % 100000) / 1000),
      verificationRate: 99.98
    },
    networkHealth: {
      status: 'operational',
      tps: Math.floor(1247 + Math.random() * 100),
      mempoolSize: Math.floor(2847 + Math.random() * 200),
      avgBlockTime: 12.1
    },
    compliance: {
      frameworks: [
        { name: 'NYDFS 500', status: 'compliant', score: 98 },
        { name: 'PCI DSS', status: 'compliant', score: 100 },
        { name: 'GDPR', status: 'compliant', score: 96 },
        { name: 'SOX', status: 'compliant', score: 94 },
        { name: 'FTC Rules', status: 'compliant', score: 97 }
      ],
      lastAudit: '2025-02-15',
      nextAudit: '2025-05-15'
    },
    alerts: [
      {
        id: 'ALT-001',
        type: 'info',
        message: 'Transaction volume spike detected in USDC pairs',
        timestamp: new Date(Date.now() - 300000).toISOString()
      },
      {
        id: 'ALT-002',
        type: 'warning',
        message: 'SPV Archive Node syncing in progress',
        timestamp: new Date(Date.now() - 600000).toISOString()
      }
    ]
  }
  
  return NextResponse.json(stats)
}
