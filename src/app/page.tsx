'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { io, Socket } from 'socket.io-client'
import {
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Shield,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Send,
  Search,
  ChevronRight,
  ExternalLink,
  RefreshCw,
  Cpu,
  Database,
  Server,
  Wifi,
  X,
  Plus,
  FileText,
  CreditCard,
  Building2,
  Receipt,
  MessageSquare,
  Paperclip,
  Lock,
  Copy,
  CheckCheck,
  Hourglass,
  Wallet,
  ArrowRightLeft,
  Banknote,
  Landmark,
  Layers,
  Target,
  Gauge,
  MoreHorizontal,
  Filter,
  Download,
  Bell,
  Settings,
  User,
  LogOut,
  Home,
  BarChart3,
  Link2,
  ArrowUp,
  ArrowDown,
  Minus,
  CircleDot,
  Loader2,
  Coins,
  PieChart,
  BookOpen,
  Hash,
  Fingerprint,
  Rocket,
  Globe,
  Key,
  FileCheck,
  AlertCircle,
  WifiOff,
  Repeat
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

// ============ TYPES ============
interface PaymentMessage {
  id: string
  type: 'outgoing' | 'incoming'
  messageType: 'ISO20022' | 'SWIFT' | 'SEPA' | 'ACH' | 'RTGS' | 'RTP'
  amount: number
  currency: string
  sender: string
  receiver: string
  status: 'draft' | 'queued' | 'sent' | 'pending' | 'settled' | 'failed' | 'returned'
  priority: 'normal' | 'urgent' | 'critical'
  purpose: string
  reference: string
  timestamp: Date
  settlementDate?: Date
  spvProof?: string
  confirmations?: number
  utilityType?: 'electric' | 'gas' | 'water' | 'internet' | 'phone' | 'other'
  vendorId?: string
  invoiceRef?: string
  attachments?: string[]
}

interface UtilityProvider {
  id: string
  name: string
  type: 'electric' | 'gas' | 'water' | 'internet' | 'phone' | 'other'
  accountNumber: string
  balance: number
  dueDate?: Date
  logo?: string
}

interface Requisition {
  id: string
  title: string
  requestedBy: string
  department: string
  amount: number
  status: 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'processing' | 'completed'
  items: RequisitionItem[]
  createdAt: Date
  approvedBy?: string
  approvedAt?: Date
}

interface RequisitionItem {
  description: string
  quantity: number
  unitPrice: number
  total: number
  vendor?: string
}

interface InternalAccount {
  id: string
  accountNumber: string
  name: string
  type: string
  balance: number
  creditLimit: number
  status: string
  createdAt: string
}

interface LedgerEntry {
  id: string
  sequenceNumber: number
  entryType: string
  amount: number
  balanceAfter: number
  description: string | null
  hash: string
  timestamp: string
  account: {
    name: string
    accountNumber: string
    type: string
  }
}

interface MasterAccount {
  id: string
  name: string
  totalReserve: number
  creditsIssued: number
  creditsReserved: number
  availableForIssuance: number
  backingRatio: string
}

interface SdkWallet {
  id: string
  coin: string
  balance: number
  formattedBalance: string
  status: string
}

interface SdkTransaction {
  id: string
  amount: number
  type: string
  status: string
  date: string
  coin: string
}

// ============ MOCK DATA ============
const ExchangePanel = ({ rates, sdkConnection }: { rates: any[], sdkConnection: string }) => {
  return (
    <Card className="glass h-full">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-primary" />
            Currency Exchange
          </CardTitle>
          <Badge variant="outline" className="text-[10px] h-5">LIVE RATES</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-[10px] uppercase opacity-70">From</Label>
              <Select defaultValue="USD">
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-[10px] uppercase opacity-70">To</Label>
              <Select defaultValue="EUR">
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="p-3 rounded-lg bg-secondary/30 border border-border/20">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-muted-foreground">Estimated Rate</span>
              <span className="text-sm font-mono font-bold">1 USD = 0.92 EUR</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Exchange Fee</span>
              <span className="text-xs">0.5% (Internal)</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs">Amount to Send</Label>
            <div className="relative">
              <Input placeholder="0.00" className="pl-8" />
              <DollarSign className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            </div>
          </div>

          <Button className="w-full gap-2" disabled={sdkConnection !== 'connected'}>
            <Repeat className="h-4 w-4" />
            Execute Exchange
          </Button>
          
          {sdkConnection !== 'connected' && (
            <p className="text-[10px] text-center text-rose-400">
              Exchange unavailable while SDK.finance is offline
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

const generatePaymentMessages = (): PaymentMessage[] => {
  const messages: PaymentMessage[] = []
  const types: PaymentMessage['messageType'][] = ['ISO20022', 'SWIFT', 'SEPA', 'ACH', 'RTGS', 'RTP']
  const statuses: PaymentMessage['status'][] = ['settled', 'pending', 'sent', 'queued', 'settled', 'settled']
  const priorities: PaymentMessage['priority'][] = ['normal', 'urgent', 'critical']
  const currencies = ['USD', 'EUR', 'GBP', 'CHF', 'JPY']
  const purposes = [
    'Utility Bill Payment',
    'Invoice Settlement',
    'Vendor Payment',
    'Intercompany Transfer',
    'Payroll Disbursement',
    'Tax Payment',
    'Insurance Premium',
    'Lease Payment',
    'Service Fee'
  ]

  for (let i = 0; i < 20; i++) {
    messages.push({
      id: `PM${Date.now() - i * 60000}${Math.random().toString(36).substr(2, 6)}`.toUpperCase(),
      type: Math.random() > 0.4 ? 'outgoing' : 'incoming',
      messageType: types[Math.floor(Math.random() * types.length)],
      amount: Math.random() * 100000 + 500,
      currency: currencies[Math.floor(Math.random() * currencies.length)],
      sender: `BANK${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
      receiver: `BANK${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      priority: priorities[Math.floor(Math.random() * priorities.length)],
      purpose: purposes[Math.floor(Math.random() * purposes.length)],
      reference: `REF-${Math.random().toString(36).substr(2, 12).toUpperCase()}`,
      timestamp: new Date(Date.now() - i * 60000),
      settlementDate: new Date(Date.now() + Math.random() * 86400000 * 3),
      spvProof: `SPV-${Math.random().toString(36).substr(2, 16)}`.toUpperCase(),
      confirmations: Math.floor(Math.random() * 12) + 1
    })
  }
  return messages
}

const initialUtilityProviders: UtilityProvider[] = [
  { id: 'UTIL-001', name: 'Pacific Gas & Electric', type: 'electric', accountNumber: '****4521', balance: 847.32, dueDate: new Date(Date.now() + 5 * 86400000) },
  { id: 'UTIL-002', name: 'Southern California Gas', type: 'gas', accountNumber: '****7892', balance: 156.89, dueDate: new Date(Date.now() + 12 * 86400000) },
  { id: 'UTIL-003', name: 'City Water Services', type: 'water', accountNumber: '****3456', balance: 89.45 },
  { id: 'UTIL-004', name: 'Comcast Business', type: 'internet', accountNumber: '****9012', balance: 299.99, dueDate: new Date(Date.now() + 3 * 86400000) },
  { id: 'UTIL-005', name: 'Verizon Wireless', type: 'phone', accountNumber: '****5678', balance: 425.67, dueDate: new Date(Date.now() + 8 * 86400000) },
]

const initialRequisitions: Requisition[] = [
  {
    id: 'REQ-2025-001',
    title: 'Q1 Office Supplies',
    requestedBy: 'Sarah Chen',
    department: 'Operations',
    amount: 2450.00,
    status: 'pending_approval',
    items: [
      { description: 'Printer Paper (50 reams)', quantity: 50, unitPrice: 12.99, total: 649.50 },
      { description: 'Ink Cartridges', quantity: 20, unitPrice: 45.00, total: 900.00 },
    ],
    createdAt: new Date(Date.now() - 2 * 86400000)
  },
  {
    id: 'REQ-2025-002',
    title: 'Server Infrastructure Upgrade',
    requestedBy: 'Mike Johnson',
    department: 'IT',
    amount: 45000.00,
    status: 'approved',
    approvedBy: 'James Wilson',
    approvedAt: new Date(Date.now() - 1 * 86400000),
    items: [
      { description: 'Dell PowerEdge R750', quantity: 5, unitPrice: 8500.00, total: 42500.00, vendor: 'Dell Technologies' },
    ],
    createdAt: new Date(Date.now() - 5 * 86400000)
  }
]

// ============ COMPONENTS ============

// KPI Card
function KPICard({ title, value, change, icon: Icon, prefix = '', suffix = '', status = 'normal', delay = 0 }: {
  title: string
  value: string | number
  change?: number
  icon: React.ElementType
  prefix?: string
  suffix?: string
  status?: 'normal' | 'warning' | 'critical'
  delay?: number
}) {
  const isPositive = (change || 0) >= 0
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      <Card className="glass card-hover border-border/50 relative overflow-hidden">
        {status === 'warning' && <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />}
        {status === 'critical' && <div className="absolute top-0 left-0 right-0 h-1 bg-rose-500" />}
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
          <div className={`p-2 rounded-lg ${status === 'critical' ? 'bg-rose-500/20' : status === 'warning' ? 'bg-amber-500/20' : 'bg-primary/10'}`}>
            <Icon className={`h-4 w-4 ${status === 'critical' ? 'text-rose-400' : status === 'warning' ? 'text-amber-400' : 'text-primary'}`} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold font-mono">
            {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
          </div>
          {change !== undefined && (
            <div className="flex items-center mt-1">
              <span className={`flex items-center text-sm ${isPositive ? 'text-emerald-500' : 'text-rose-500'}`}>
                {isPositive ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
                {Math.abs(change)}%
              </span>
              <span className="text-xs text-muted-foreground ml-2">vs last period</span>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}

// Payment Message Row
function PaymentMessageRow({ message, onAction }: { message: PaymentMessage; onAction?: (action: string) => void }) {
  const statusColors = {
    draft: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
    queued: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    sent: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
    pending: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    settled: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    failed: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
    returned: 'bg-orange-500/20 text-orange-400 border-orange-500/30'
  }
  
  const statusIcons = {
    draft: FileText,
    queued: Hourglass,
    sent: Send,
    pending: Clock,
    settled: CheckCircle2,
    failed: AlertTriangle,
    returned: ArrowRightLeft
  }
  
  const StatusIcon = statusIcons[message.status]
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-all group"
    >
      <div className="flex items-center gap-4">
        <div className={`p-2 rounded-lg ${message.type === 'incoming' ? 'bg-emerald-500/20' : 'bg-rose-500/20'}`}>
          {message.type === 'incoming' ? (
            <ArrowDownRight className="h-5 w-5 text-emerald-400" />
          ) : (
            <ArrowUpRight className="h-5 w-5 text-rose-400" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-medium">{message.id}</span>
            <Badge variant="outline" className="text-xs">{message.messageType}</Badge>
            {message.priority !== 'normal' && (
              <span className={`text-xs ${message.priority === 'critical' ? 'text-rose-400 animate-pulse' : 'text-amber-400'}`}>
                {message.priority.toUpperCase()}
              </span>
            )}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            {message.sender} → {message.receiver} • {message.purpose}
          </div>
        </div>
      </div>
      
      <div className="text-right">
        <div className="font-mono font-bold">
          {message.type === 'incoming' ? '+' : '-'}{message.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })} {message.currency}
        </div>
        <div className="text-xs text-muted-foreground">
          Ref: {message.reference}
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <Badge variant="outline" className={statusColors[message.status]}>
          <StatusIcon className="h-3 w-3 mr-1" />
          {message.status.charAt(0).toUpperCase() + message.status.slice(1)}
        </Badge>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                <ExternalLink className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>View Details</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </motion.div>
  )
}

// New Payment Dialog
function NewPaymentDialog({ open, onOpenChange, onSubmit }: { 
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (payment: Partial<PaymentMessage>) => void 
}) {
  const [paymentType, setPaymentType] = useState<'standard' | 'utility' | 'settlement'>('standard')
  const [formData, setFormData] = useState({
    amount: '',
    currency: 'USD',
    receiver: '',
    purpose: '',
    reference: '',
    messageType: 'ISO20022' as PaymentMessage['messageType'],
    priority: 'normal' as PaymentMessage['priority'],
    utilityType: 'electric' as UtilityProvider['type'],
    utilityProvider: '',
    invoiceRef: '',
    route: 'internal' as 'internal' | 'sdk-finance',
    sdkWalletId: ''
  })
  
  const handleSubmit = () => {
    onSubmit({
      ...formData,
      amount: parseFloat(formData.amount),
      type: 'outgoing',
      status: 'queued'
    })
    onOpenChange(false)
  }
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-card/95 backdrop-blur-xl border-border/50">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="h-5 w-5 text-primary" />
            Originate Payment
          </DialogTitle>
          <DialogDescription>
            Create and send a new payment message through the SOVR network
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'standard', label: 'Standard Payment', icon: Banknote },
              { id: 'utility', label: 'Utility Bill', icon: Receipt },
              { id: 'settlement', label: 'Settlement', icon: ArrowRightLeft }
            ].map(type => (
              <button
                key={type.id}
                onClick={() => setPaymentType(type.id as typeof paymentType)}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border transition-all ${
                  paymentType === type.id 
                    ? 'border-primary bg-primary/10 text-primary' 
                    : 'border-border/50 hover:border-primary/50'
                }`}
              >
                <type.icon className="h-6 w-6" />
                <span className="text-sm font-medium">{type.label}</span>
              </button>
            ))}
          </div>
          
          <Separator />
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Amount</Label>
              <div className="relative">
                <DollarSign className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="number"
                  placeholder="0.00"
                  className="pl-10"
                  value={formData.amount}
                  onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Currency</Label>
              <Select value={formData.currency} onValueChange={(v) => setFormData(prev => ({ ...prev, currency: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="EUR">EUR</SelectItem>
                  <SelectItem value="GBP">GBP</SelectItem>
                  <SelectItem value="SCRED">SCRED (Internal)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Message Type</Label>
              <Select value={formData.messageType} onValueChange={(v) => setFormData(prev => ({ ...prev, messageType: v as PaymentMessage['messageType'] }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ISO20022">ISO 20022</SelectItem>
                  <SelectItem value="SWIFT">SWIFT MT</SelectItem>
                  <SelectItem value="SEPA">SEPA</SelectItem>
                  <SelectItem value="ACH">ACH</SelectItem>
                  <SelectItem value="RTGS">RTGS</SelectItem>
                  <SelectItem value="RTP">RTP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={formData.priority} onValueChange={(v) => setFormData(prev => ({ ...prev, priority: v as PaymentMessage['priority'] }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="col-span-2 space-y-4">
              <Separator />
              <div className="space-y-2">
                <Label>Payment Route</Label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setFormData(prev => ({ ...prev, route: 'internal' }))}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                      formData.route === 'internal'
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                        : 'border-border/50 hover:border-emerald-500/30'
                    }`}
                  >
                    <BookOpen className="h-4 w-4" />
                    <div className="text-left">
                      <div className="text-sm font-medium">Internal Ledger</div>
                      <div className="text-[10px] opacity-70">Settle via SCreds</div>
                    </div>
                  </button>
                  <button
                    onClick={() => setFormData(prev => ({ ...prev, route: 'sdk-finance' }))}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                      formData.route === 'sdk-finance' 
                        ? 'border-primary bg-primary/10 text-primary' 
                        : 'border-border/50 hover:border-primary/50'
                    }`}
                  >
                    <Globe className="h-4 w-4" />
                    <div className="text-left">
                      <div className="text-sm font-medium">SDK.finance</div>
                      <div className="text-[10px] opacity-70">External Banking Rail</div>
                    </div>
                  </button>
                </div>
              </div>

              {formData.route === 'sdk-finance' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                  <Label>Source SDK Wallet</Label>
                  <Select value={formData.sdkWalletId} onValueChange={(v) => setFormData(prev => ({ ...prev, sdkWalletId: v }))}>
                    <SelectTrigger><SelectValue placeholder="Select external wallet" /></SelectTrigger>
                    <SelectContent>
                      {/* In a real app, these would come from the sdkWallets state passed as a prop */}
                      <SelectItem value="wallet-1">USD Wallet (SDK)</SelectItem>
                      <SelectItem value="wallet-2">EUR Wallet (SDK)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            
            <div className="col-span-2 space-y-2">
              <Label>Purpose</Label>
              <Textarea
                placeholder="Payment purpose or description"
                value={formData.purpose}
                onChange={(e) => setFormData(prev => ({ ...prev, purpose: e.target.value }))}
                rows={2}
              />
            </div>
          </div>
        </div>
        
        <DialogFooter className="gap-2">
          <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
          <Button variant="outline" className="gap-2"><FileText className="h-4 w-4" />Save Draft</Button>
          <Button onClick={handleSubmit} className="gap-2"><Send className="h-4 w-4" />Queue for Settlement</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// Utility Bills Panel
function UtilityBillsPanel({ providers, onPay }: { providers: UtilityProvider[]; onPay: (provider: UtilityProvider) => void }) {
  const typeIcons: Record<string, React.ElementType> = {
    electric: Zap,
    gas: Flame,
    water: Droplets,
    internet: Wifi,
    phone: Phone,
    other: Receipt
  }
  
  const typeColors: Record<string, string> = {
    electric: 'bg-amber-500/20 text-amber-400',
    gas: 'bg-orange-500/20 text-orange-400',
    water: 'bg-cyan-500/20 text-cyan-400',
    internet: 'bg-violet-500/20 text-violet-400',
    phone: 'bg-emerald-500/20 text-emerald-400',
    other: 'bg-slate-500/20 text-slate-400'
  }
  
  return (
    <div className="space-y-3">
      {providers.map((provider, idx) => {
        const TypeIcon = typeIcons[provider.type]
        const daysUntilDue = provider.dueDate ? Math.ceil((provider.dueDate.getTime() - Date.now()) / 86400000) : null
        
        return (
          <motion.div
            key={provider.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-all"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${typeColors[provider.type]}`}>
                <TypeIcon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-medium">{provider.name}</div>
                <div className="text-sm text-muted-foreground">Account: {provider.accountNumber}</div>
              </div>
            </div>
            
            <div className="text-right">
              <div className="font-mono font-bold text-lg">${provider.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
              {daysUntilDue !== null && (
                <div className={`text-xs ${daysUntilDue <= 3 ? 'text-rose-400' : daysUntilDue <= 7 ? 'text-amber-400' : 'text-muted-foreground'}`}>
                  {daysUntilDue <= 0 ? 'Overdue!' : `Due in ${daysUntilDue} days`}
                </div>
              )}
            </div>
            
            <Button variant="outline" size="sm" onClick={() => onPay(provider)} className="gap-2">
              <Send className="h-4 w-4" />Pay Now
            </Button>
          </motion.div>
        )
      })}
    </div>
  )
}

// Requisitions Panel
function RequisitionsPanel({ requisitions, onAction }: { requisitions: Requisition[], onAction: (req: Requisition, action: 'approve' | 'reject' | 'process') => void }) {
  const statusColors: Record<string, string> = {
    draft: 'bg-slate-500/20 text-slate-400',
    pending_approval: 'bg-amber-500/20 text-amber-400',
    approved: 'bg-emerald-500/20 text-emerald-400',
    rejected: 'bg-rose-500/20 text-rose-400',
    processing: 'bg-cyan-500/20 text-cyan-400',
    completed: 'bg-violet-500/20 text-violet-400'
  }
  
  return (
    <div className="space-y-3">
      {requisitions.map((req, idx) => (
        <motion.div
          key={req.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: idx * 0.05 }}
          className="p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-all"
        >
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm">{req.id}</span>
                <Badge className={statusColors[req.status]}>{req.status.replace('_', ' ').toUpperCase()}</Badge>
              </div>
              <div className="font-medium mt-1">{req.title}</div>
              <div className="text-sm text-muted-foreground">{req.requestedBy} • {req.department}</div>
            </div>
            <div className="text-right">
              <div className="font-mono font-bold">${req.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">{req.items.length} item(s) • Created {req.createdAt.toLocaleDateString()}</div>
            <div className="flex gap-2">
              {req.status === 'pending_approval' && (
                <>
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => onAction(req, 'approve')}><CheckCircle2 className="h-3 w-3" />Approve</Button>
                  <Button variant="outline" size="sm" className="gap-1 text-rose-400" onClick={() => onAction(req, 'reject')}><X className="h-3 w-3" />Reject</Button>
                </>
              )}
              {req.status === 'approved' && (
                <Button variant="outline" size="sm" className="gap-1" onClick={() => onAction(req, 'process')}><Send className="h-3 w-3" />Process Payment</Button>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

// Message Queue Panel
function MessageQueuePanel({ messages, onSchedule, onProcess }: { messages: PaymentMessage[], onSchedule: () => void, onProcess: () => void }) {
  const queueStats = {
    total: messages.length,
    queued: messages.filter(m => m.status === 'queued').length,
    pending: messages.filter(m => m.status === 'pending').length,
    settled: messages.filter(m => m.status === 'settled').length,
    totalValue: messages.reduce((sum, m) => sum + m.amount, 0)
  }
  
  return (
    <Card className="glass">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5 text-primary" />
            Settlement Queue
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-cyan-500/20 text-cyan-400"><Hourglass className="h-3 w-3 mr-1" />{queueStats.queued} Queued</Badge>
            <Badge variant="outline" className="bg-amber-500/20 text-amber-400"><Clock className="h-3 w-3 mr-1" />{queueStats.pending} Pending</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="text-center p-3 rounded-lg bg-secondary/50">
            <div className="text-2xl font-bold font-mono">{queueStats.total}</div>
            <div className="text-xs text-muted-foreground">Total Messages</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-secondary/50">
            <div className="text-2xl font-bold font-mono">{queueStats.queued}</div>
            <div className="text-xs text-muted-foreground">Ready to Send</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-secondary/50">
            <div className="text-2xl font-bold font-mono">{queueStats.settled}</div>
            <div className="text-xs text-muted-foreground">Settled Today</div>
          </div>
          <div className="text-center p-3 rounded-lg bg-secondary/50">
            <div className="text-lg font-bold font-mono">${(queueStats.totalValue / 1000000).toFixed(2)}M</div>
            <div className="text-xs text-muted-foreground">Queue Value</div>
          </div>
        </div>
        
        <div className="flex items-center justify-between p-4 rounded-lg bg-primary/10 border border-primary/30">
          <div className="flex items-center gap-3">
            <Clock className="h-5 w-5 text-primary" />
            <div>
              <div className="font-medium">Next Settlement Window</div>
              <div className="text-sm text-muted-foreground">Batch processing in 2h 34m</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onSchedule}><Clock className="h-4 w-4 mr-2" />Schedule</Button>
            <Button size="sm" className="gap-2" onClick={onProcess}><Zap className="h-4 w-4" />Process Now</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Ledger Entry Row
function LedgerEntryRow({ entry }: { entry: LedgerEntry }) {
  const typeColors: Record<string, string> = {
    CREDIT: 'bg-emerald-500/20 text-emerald-400',
    DEBIT: 'bg-rose-500/20 text-rose-400',
    TRANSFER_IN: 'bg-cyan-500/20 text-cyan-400',
    TRANSFER_OUT: 'bg-violet-500/20 text-violet-400',
    ISSUANCE: 'bg-amber-500/20 text-amber-400',
    REDEMPTION: 'bg-orange-500/20 text-orange-400'
  }
  
  const isIncoming = ['CREDIT', 'TRANSFER_IN', 'ISSUANCE'].includes(entry.entryType)
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center justify-between p-4 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-all group"
    >
      <div className="flex items-center gap-4">
        <div className={`p-2 rounded-lg ${isIncoming ? 'bg-emerald-500/20' : 'bg-rose-500/20'}`}>
          {isIncoming ? <ArrowDownRight className="h-5 w-5 text-emerald-400" /> : <ArrowUpRight className="h-5 w-5 text-rose-400" />}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm">#{entry.sequenceNumber}</span>
            <Badge className={typeColors[entry.entryType] || 'bg-slate-500/20'}>{entry.entryType}</Badge>
          </div>
          <div className="text-xs text-muted-foreground mt-1">{entry.account.name} ({entry.account.accountNumber})</div>
          {entry.description && <div className="text-xs mt-1">{entry.description}</div>}
        </div>
      </div>
      
      <div className="text-right">
        <div className="font-mono font-bold">{isIncoming ? '+' : '-'}{entry.amount.toLocaleString()} SCreds</div>
        <div className="text-xs text-muted-foreground">Bal: {entry.balanceAfter.toLocaleString()}</div>
      </div>
      
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Hash className="h-3 w-3" />
          <span className="font-mono">{entry.hash.slice(0, 12)}...</span>
        </div>
        <Badge variant="outline" className="text-xs"><Fingerprint className="h-3 w-3 mr-1" />Verified</Badge>
      </div>
    </motion.div>
  )
}

// Custom Icons
function Flame(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>
    </svg>
  )
}

function Droplets(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"/>
      <path d="M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"/>
    </svg>
  )
}

function Phone(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  )
}

// ============ MAIN DASHBOARD ============
export default function SOVRCommandCenter() {
  const [messages, setMessages] = useState<PaymentMessage[]>([])
  const [activeTab, setActiveTab] = useState('overview')
  const [currentTime, setCurrentTime] = useState(new Date())
  const [mounted, setMounted] = useState(false)
  
  // Utilities & Requisitions state
  const [providers, setProviders] = useState<UtilityProvider[]>([])
  const [requisitions, setRequisitions] = useState<Requisition[]>([])
  const [isRefreshing, setIsRefreshing] = useState<string | null>(null)
  
  const handleRefresh = async (tab: string) => {
    setIsRefreshing(tab)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsRefreshing(null)
  }

  useEffect(() => {
    setMounted(true)
    setMessages(generatePaymentMessages())
    setProviders(initialUtilityProviders)
    setRequisitions(initialRequisitions)
  }, [])

  const [newPaymentOpen, setNewPaymentOpen] = useState(false)
  
  // New Dialog State Variables
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [filterOpen, setFilterOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [scheduleBatchOpen, setScheduleBatchOpen] = useState(false)
  const [processNowOpen, setProcessNowOpen] = useState(false)
  const [addProviderOpen, setAddProviderOpen] = useState(false)
  const [payAllDueOpen, setPayAllDueOpen] = useState(false)
  const [newRequisitionOpen, setNewRequisitionOpen] = useState(false)
  const [requisitionActionOpen, setRequisitionActionOpen] = useState(false)
  const [selectedRequisition, setSelectedRequisition] = useState<Requisition | null>(null)
  const [requisitionActionType, setRequisitionActionType] = useState<'' | 'approve' | 'reject' | 'process'>('')
  const [newAccountOpen, setNewAccountOpen] = useState(false)
  
  // Ledger state
  const [masterAccount, setMasterAccount] = useState<MasterAccount | null>(null)
  const [internalAccounts, setInternalAccounts] = useState<InternalAccount[]>([])
  const [ledgerEntries, setLedgerEntries] = useState<LedgerEntry[]>([])
  
  // WebSocket state

  const [wsConnected, setWsConnected] = useState(false)
  const [wsStats, setWsStats] = useState({ queued: 0, processing: 0, settled: 0, failed: 0, totalValue: 0 })
  
  // SDK.finance state
  const [sdkWallets, setSdkWallets] = useState<SdkWallet[]>([])
  const [sdkConnection, setSdkConnection] = useState<'checking' | 'connected' | 'error' | 'disconnected'>('disconnected')
  const [sdkTransactions, setSdkTransactions] = useState<SdkTransaction[]>([])
  const [sdkRates, setSdkRates] = useState<any[]>([])
  
  // Real-time clock
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])
  
  // WebSocket connection
  useEffect(() => {
    let socket: Socket | null = null
    
    try {
      socket = io('http://localhost:3030', {
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      })
      
      socket.on('connect', () => {
        console.log('[WS] Connected to message service')
        setWsConnected(true)
      })
      
      socket.on('disconnect', () => {
        console.log('[WS] Disconnected from message service')
        setWsConnected(false)
      })
      
      socket.on('queue:stats', (data) => {
        setWsStats(data)
      })
      
      socket.on('message:queued', (message) => {
        setMessages(prev => [{ ...message, timestamp: new Date(message.timestamp) }, ...prev])
      })
      
      socket.on('message:settled', (message) => {
        setMessages(prev => prev.map(m => m.id === message.id ? { ...message, timestamp: new Date(message.timestamp) } : m))
      })
    } catch (error) {
      console.log('[WS] Connection failed, using local mode')
    }
    
    return () => {
      if (socket) socket.disconnect()
    }
  }, [])
  
  // Fetch ledger data
  useEffect(() => {
    const fetchLedgerData = async () => {
      try {
        const masterRes = await fetch('/api/ledger/master')
        const masterData = await masterRes.json()
        if (masterData.success) {
          setMasterAccount(masterData.masterAccount)
          setLedgerEntries(masterData.recentEntries || [])
        }
        
        const accountsRes = await fetch('/api/ledger/accounts')
        const accountsData = await accountsRes.json()
        if (accountsData.success) {
          setInternalAccounts(accountsData.data || [])
        }
      } catch (error) {
        console.error('Failed to fetch ledger data:', error)
      }
    }
    
    fetchLedgerData()
  }, [])

  // Fetch SDK.finance data
  useEffect(() => {
    const fetchSdkData = async () => {
      setSdkConnection('checking')
      try {
        // Check Auth Status first
        const authRes = await fetch('/api/sdk-finance/auth')
        const authData = await authRes.json()
        
        if (authData.success) {
          setSdkConnection('connected')
          
          // Fetch Wallets
          const walletsRes = await fetch('/api/sdk-finance/wallets')
          const walletsData = await walletsRes.json()
          if (walletsData.success) {
            setSdkWallets(walletsData.data || [])
          }
          
          // Fetch Transactions
          const txRes = await fetch('/api/sdk-finance/transactions')
          const txData = await txRes.json()
          if (txData.success) {
            setSdkTransactions(txData.data || [])
          }

          // Fetch Rates
          const ratesRes = await fetch('/api/sdk-finance/exchange')
          const ratesData = await ratesRes.json()
          if (ratesData.success) {
            setSdkRates(ratesData.data || [])
          }
        } else {
          setSdkConnection('error')
        }
      } catch (error) {
        console.error('Failed to fetch SDK.finance data:', error)
        setSdkConnection('error')
      }
    }
    
    if (mounted) {
      fetchSdkData()
    }
  }, [mounted])
  
  const handleNewPayment = (payment: Partial<PaymentMessage>) => {
    const newMsg: PaymentMessage = {
      id: `PM${Date.now()}${Math.random().toString(36).substr(2, 6)}`.toUpperCase(),
      type: payment.type || 'outgoing',
      messageType: payment.messageType || 'ISO20022',
      amount: payment.amount || 0,
      currency: payment.currency || 'USD',
      sender: 'SOVR-HOLDINGS',
      receiver: payment.receiver || '',
      status: payment.status || 'queued',
      priority: payment.priority || 'normal',
      purpose: payment.purpose || '',
      reference: payment.reference || `REF-${Math.random().toString(36).substr(2, 12).toUpperCase()}`,
      timestamp: new Date()
    }
    setMessages(prev => [newMsg, ...prev])
  }
  
  const handlePayUtility = (provider: UtilityProvider) => {
    handleNewPayment({
      amount: provider.balance,
      currency: 'USD',
      receiver: provider.id,
      purpose: `${provider.name} - ${provider.type} bill payment`,
      messageType: 'ACH',
      utilityType: provider.type
    })
    setNewPaymentOpen(true)
  }

  // E2E Workflow Handlers


  const handleCreateAccount = (data: any) => {
    const newAccount: InternalAccount = {
      id: `ACC-${Date.now()}`,
      accountNumber: `****${Math.floor(1000 + Math.random() * 9000)}`,
      name: data.name || 'New Internal Account',
      type: data.type || 'Operating Account',
      balance: 0,
      creditLimit: data.creditLimit || 50000,
      status: 'active',
      createdAt: new Date().toISOString()
    }
    setInternalAccounts(prev => [newAccount, ...prev])
    setNewAccountOpen(false)
  }

  const handlePayBalance = (amountToPay: number) => {
    setProviders(prev => prev.map(p => ({ ...p, balance: 0 })))
    setPayAllDueOpen(false)
  }

  const handleUpdateRequisitionStatus = (id: string, status: Requisition['status']) => {
    setRequisitions(prev => prev.map(r => r.id === id ? { ...r, status } : r))
    setRequisitionActionOpen(false)
  }

  const handleCreateRequisition = (data: any) => {
    const newReq: Requisition = {
      id: `REQ-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      title: data.title || 'Untitled Request',
      requestedBy: 'Admin',
      department: data.department || 'Operations',
      amount: parseFloat(data.amount) || 0,
      status: 'pending_approval',
      items: [],
      createdAt: new Date()
    }
    setRequisitions(prev => [newReq, ...prev])
    setNewRequisitionOpen(false)
  }

  // Define Requisition Form State
  const [reqForm, setReqForm] = useState({ title: '', department: 'eng', amount: '' })

  const renderNewRequisitionDialog = () => {
    return (
      <Dialog open={newRequisitionOpen} onOpenChange={setNewRequisitionOpen}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50">
          <DialogHeader><DialogTitle>New Purchase Requisition</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Asset / Service Title</Label>
              <Input 
                placeholder="E.g. AWS Reserve Instances" 
                className="bg-secondary/20" 
                value={reqForm.title}
                onChange={(e) => setReqForm(prev => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Department</Label>
                <Select value={reqForm.department} onValueChange={(v) => setReqForm(prev => ({ ...prev, department: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="eng">Engineering</SelectItem>
                    <SelectItem value="ops">Operations</SelectItem>
                    <SelectItem value="hr">Human Resources</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Estimated Total</Label>
                <Input 
                  type="number" 
                  placeholder="0.00" 
                  className="bg-secondary/20 text-emerald-400 font-mono" 
                  value={reqForm.amount}
                  onChange={(e) => setReqForm(prev => ({ ...prev, amount: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Justification</Label>
              <Textarea placeholder="Why is this purchase required?" className="bg-secondary/20 h-20 resize-none" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewRequisitionOpen(false)}>Save Draft</Button>
            <Button onClick={() => handleCreateRequisition(reqForm)}>Submit for Approval</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  // Define Account Form State
  const [accountForm, setAccountForm] = useState({ name: '', type: 'operating', creditLimit: '50000' })

  const renderNewAccountDialog = () => {
    return (
      <Dialog open={newAccountOpen} onOpenChange={setNewAccountOpen}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50">
          <DialogHeader><DialogTitle>Provision New Internal Account</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Account Name</Label>
              <Input 
                placeholder="E.g. Marketing Liquidity Pool" 
                className="bg-secondary/20" 
                value={accountForm.name}
                onChange={(e) => setAccountForm(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Account Type</Label>
              <Select value={accountForm.type} onValueChange={(v) => setAccountForm(prev => ({ ...prev, type: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="operating">Operating Account</SelectItem>
                  <SelectItem value="escrow">Escrow Hold</SelectItem>
                  <SelectItem value="reserve">Reserve Pool</SelectItem>
                  <SelectItem value="settlement">Settlement Clearing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Initial Credit Limit</Label>
              <Input 
                type="number" 
                placeholder="50000" 
                className="bg-secondary/20 font-mono" 
                value={accountForm.creditLimit}
                onChange={(e) => setAccountForm(prev => ({ ...prev, creditLimit: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewAccountOpen(false)}>Cancel</Button>
            <Button onClick={() => handleCreateAccount(accountForm)}>Generate Credentials & Provision</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  const totalDue = providers.reduce((sum, p) => sum + p.balance, 0)

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden glow-emerald">
                <img src="/solvr-logo.png" alt="SOVR" className="w-full h-full object-cover" />
              </div>
              <div>
                <div className="font-bold text-lg gradient-text">SOVR</div>
                <div className="text-xs text-muted-foreground">Financial Command Center</div>
              </div>
            </div>
            
            <Separator orientation="vertical" className="h-8" />
            
            {/* Navigation */}
            <nav className="flex items-center gap-1">
              {[
                { id: 'overview', label: 'Overview', icon: Home },
                { id: 'payments', label: 'Payments', icon: Send },
                { id: 'settlements', label: 'Settlements', icon: ArrowRightLeft },
                { id: 'utilities', label: 'Utilities', icon: Receipt },
                { id: 'requisitions', label: 'Requisitions', icon: FileText },
                { id: 'ledger', label: 'Internal Ledger', icon: BookOpen },
                { id: 'golive', label: 'Go Live', icon: Rocket },
              ].map((tab) => (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setActiveTab(tab.id)}
                  className={`gap-2 ${tab.id === 'golive' ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' : ''}`}
                >
                  <tab.icon className="h-4 w-4" />
                  <span className="hidden md:inline">{tab.label}</span>
                </Button>
              ))}
            </nav>
          </div>
          
          <div className="flex items-center gap-4">
            {/* WebSocket Connection Status */}
            <div className="flex gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary/50">
                {wsConnected ? (
                  <>
                    <Wifi className="h-4 w-4 text-emerald-400" />
                    <span className="text-xs text-emerald-400 font-medium">MSG SVC</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="h-4 w-4 text-amber-400" />
                    <span className="text-xs text-amber-400 font-medium">LOCAL</span>
                  </>
                )}
              </div>

              {/* SDK.finance Status */}
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${
                sdkConnection === 'connected' ? 'bg-emerald-500/10' : 
                sdkConnection === 'checking' ? 'bg-amber-500/10' : 'bg-rose-500/10'
              }`}>
                {sdkConnection === 'connected' ? (
                  <Globe className="h-4 w-4 text-emerald-400" />
                ) : sdkConnection === 'checking' ? (
                  <Loader2 className="h-4 w-4 text-amber-400 animate-spin" />
                ) : (
                  <Globe className="h-4 w-4 text-rose-400" />
                )}
                <span className={`text-xs font-medium ${
                  sdkConnection === 'connected' ? 'text-emerald-400' : 
                  sdkConnection === 'checking' ? 'text-amber-400' : 'text-rose-400'
                }`}>
                  {sdkConnection === 'connected' ? 'SDK.FINANCE' : 
                   sdkConnection === 'checking' ? 'SYNCING' : 'SDK OFFLINE'}
                </span>
              </div>
            </div>
            
            <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span className="font-mono">{mounted ? currentTime.toLocaleTimeString() : '--:--:-- --'}</span>
            </div>
            
            <Button onClick={() => setNewPaymentOpen(true)} className="gap-2 bg-primary/10 border-primary/30 text-primary hover:bg-primary/20">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">New Payment</span>
            </Button>
            
            <Button variant="outline" size="icon" className="relative" onClick={() => setNotificationsOpen(true)}>
              <Bell className="h-4 w-4" />
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-[10px] flex items-center justify-center text-white font-bold">3</span>
            </Button>
            
            <Separator orientation="vertical" className="h-8" />
            
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center text-primary-foreground font-bold text-sm">AD</div>
              <div className="hidden md:block">
                <div className="text-sm font-medium">Admin</div>
                <div className="text-xs text-muted-foreground">Treasury Admin</div>
              </div>
            </div>
          </div>
        </div>
      </header>
      
      {/* Main Content */}
      <main className="flex-1 p-6 overflow-auto">
        <AnimatePresence mode="wait">
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <motion.div key="overview" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
              {/* Master Account Banner */}
              {masterAccount && (
                <Card className="glass border-primary/30 bg-primary/5">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-xl bg-primary/20">
                          <Landmark className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Master Reserve Account</div>
                          <div className="text-2xl font-bold font-mono">${masterAccount.totalReserve.toLocaleString()} USD</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="flex items-center gap-2 text-emerald-400">
                            <Shield className="h-4 w-4" />
                            <span className="font-bold">{masterAccount.backingRatio}% Backed</span>
                          </div>
                          <div className="text-sm text-muted-foreground">{masterAccount.creditsIssued.toLocaleString()} SCreds in circulation</div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground hover:text-primary transition-colors"
                          disabled={isRefreshing === 'overview'}
                          onClick={() => handleRefresh('overview')}
                        >
                          <RefreshCw className={`h-4 w-4 ${isRefreshing === 'overview' ? 'animate-spin' : ''}`} />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
              
              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <KPICard title="24h Volume" value="4.85" icon={DollarSign} prefix="$" suffix="M" change={18.5} delay={0} />
                <KPICard title="SDK.finance Balance" value={sdkWallets.length > 0 ? sdkWallets[0].formattedBalance : '---'} icon={Globe} change={0} delay={0.1} status={sdkConnection === 'connected' ? 'normal' : 'warning'} />
                <KPICard title="Active Requisitions" value={23} icon={FileText} change={12.3} delay={0.2} />
                <KPICard title="Utility Payments Due" value="1,819.32" icon={Receipt} prefix="$" change={-8.4} delay={0.3} status="warning" />
              </div>

              {/* Banking & Connectivity Status (Conditional) */}
              {sdkConnection !== 'connected' && (
                <Card className="glass border-amber-500/30 bg-amber-500/5">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3 text-amber-400">
                      <AlertTriangle className="h-5 w-5" />
                      <div>
                        <div className="font-bold">SDK.finance Disconnected</div>
                        <div className="text-sm opacity-80">External payment rails are currently unavailable.</div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" className="border-amber-500/50 text-amber-400 hover:bg-amber-500/10">
                      Reconnect Gateway
                    </Button>
                  </CardContent>
                </Card>
              )}
              
              {/* Main Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 glass">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5 text-primary" />Recent Payment Activity</CardTitle>
                      <Badge variant="outline" className="bg-emerald-500/20 text-emerald-400"><span className="w-2 h-2 rounded-full bg-emerald-400 mr-2 animate-pulse" />Live</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-96">
                      <div className="space-y-2">
                        <AnimatePresence mode="popLayout">
                          {messages.slice(0, 12).map((msg) => <PaymentMessageRow key={msg.id} message={msg} />)}
                        </AnimatePresence>
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
                
                <MessageQueuePanel messages={messages} onSchedule={() => setScheduleBatchOpen(true)} onProcess={() => setProcessNowOpen(true)} />
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <UtilityBillsPanel providers={providers} onPay={handlePayUtility} />
                <ExchangePanel rates={sdkRates} sdkConnection={sdkConnection} />
              </div>
              
              {/* Quick Actions */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { label: 'Send Payment', icon: Send, color: 'bg-emerald-500/20 text-emerald-400', tab: 'payments' },
                  { label: 'Pay Utility', icon: Receipt, color: 'bg-amber-500/20 text-amber-400', tab: 'utilities' },
                  { label: 'New Requisition', icon: FileText, color: 'bg-cyan-500/20 text-cyan-400', tab: 'requisitions' },
                  { label: 'View Settlements', icon: ArrowRightLeft, color: 'bg-violet-500/20 text-violet-400', tab: 'settlements' },
                  { label: 'Internal Ledger', icon: BookOpen, color: 'bg-rose-500/20 text-rose-400', tab: 'ledger' },
                ].map((action, idx) => (
                  <motion.button
                    key={action.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    onClick={() => setActiveTab(action.tab)}
                    className="flex flex-col items-center gap-3 p-6 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-all border border-border/50"
                  >
                    <div className={`p-3 rounded-lg ${action.color}`}><action.icon className="h-6 w-6" /></div>
                    <span className="font-medium">{action.label}</span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
          
          {/* Payments Tab */}
          {activeTab === 'payments' && (
            <motion.div key="payments" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Payment Messages</h2>
                  <p className="text-muted-foreground">Originate, track, and manage payment messages</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="gap-2" onClick={() => setFilterOpen(true)}><Filter className="h-4 w-4" />Filter</Button>
                  <Button variant="outline" size="sm" className="gap-2" onClick={() => setExportOpen(true)}><Download className="h-4 w-4" />Export</Button>
                  <Button onClick={() => setNewPaymentOpen(true)} className="gap-2"><Plus className="h-4 w-4" />New Payment</Button>
                </div>
              </div>
              
              <Card className="glass">
                <CardContent className="p-0">
                  <ScrollArea className="h-[600px]">
                    <div className="p-4 space-y-2">
                      {messages.map((msg) => <PaymentMessageRow key={msg.id} message={msg} />)}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </motion.div>
          )}
          
          {/* Settlements Tab */}
          {activeTab === 'settlements' && (
            <motion.div key="settlements" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Settlement Management</h2>
                  <p className="text-muted-foreground">Process and reconcile payment settlements</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="gap-2" onClick={() => setScheduleBatchOpen(true)}><Clock className="h-4 w-4" />Schedule Batch</Button>
                  <Button className="gap-2" onClick={() => setProcessNowOpen(true)}><Zap className="h-4 w-4" />Process Now</Button>
                </div>
              </div>
              
              <MessageQueuePanel messages={messages} onSchedule={() => setScheduleBatchOpen(true)} onProcess={() => setProcessNowOpen(true)} />
              
              <Card className="glass">
                <CardHeader><CardTitle>Pending Settlements</CardTitle></CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-96">
                    <div className="p-4 space-y-2">
                      {messages.filter(m => m.status === 'pending' || m.status === 'queued').map((msg) => <PaymentMessageRow key={msg.id} message={msg} />)}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </motion.div>
          )}
          
          {/* Utilities Tab */}
          {activeTab === 'utilities' && (
            <motion.div key="utilities" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Utility Bill Payments</h2>
                  <p className="text-muted-foreground">Manage recurring utility payments and due dates</p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-2" 
                    disabled={isRefreshing === 'utilities'}
                    onClick={() => handleRefresh('utilities')}
                  >
                    <RefreshCw className={`h-4 w-4 ${isRefreshing === 'utilities' ? 'animate-spin' : ''}`} />
                    {isRefreshing === 'utilities' ? 'Refreshing...' : 'Sync Status'}
                  </Button>
                  <Button variant="outline" size="sm" className="gap-2" onClick={() => setAddProviderOpen(true)}><Plus className="h-4 w-4" />Add Provider</Button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 glass">
                  <CardHeader><CardTitle>Active Utility Accounts</CardTitle></CardHeader>
                  <CardContent>
                    <UtilityBillsPanel providers={providers} onPay={handlePayUtility} />
                  </CardContent>
                </Card>
                
                <Card className="glass">
                  <CardHeader><CardTitle>Payment Summary</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="p-4 rounded-lg bg-secondary/50">
                      <div className="text-sm text-muted-foreground">Total Due</div>
                      <div className="text-2xl font-bold font-mono">${providers.reduce((sum, p) => sum + p.balance, 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
                    </div>
                    <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30">
                      <div className="flex items-center gap-2 text-rose-400 mb-2"><AlertTriangle className="h-4 w-4" /><span className="font-medium">Due Soon</span></div>
                      <div className="text-sm">{providers.filter(p => p.dueDate && (p.dueDate.getTime() - Date.now()) < 7 * 86400000).length} bills due within 7 days</div>
                    </div>
                    <Button className="w-full gap-2" onClick={() => setPayAllDueOpen(true)}><Send className="h-4 w-4" />Pay All Due</Button>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}
          
          {/* Requisitions Tab */}
          {activeTab === 'requisitions' && (
            <motion.div key="requisitions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Purchasing & Requisitions</h2>
                  <p className="text-muted-foreground">Source of truth for all purchase requisitions</p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-2" 
                    disabled={isRefreshing === 'requisitions'}
                    onClick={() => handleRefresh('requisitions')}
                  >
                    <RefreshCw className={`h-4 w-4 ${isRefreshing === 'requisitions' ? 'animate-spin' : ''}`} />
                    {isRefreshing === 'requisitions' ? 'Refreshing...' : 'Refresh'}
                  </Button>
                  <Button className="gap-2" onClick={() => setNewRequisitionOpen(true)}><Plus className="h-4 w-4" />New Requisition</Button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 glass">
                  <CardHeader><CardTitle>Active Requisitions</CardTitle></CardHeader>
                  <CardContent>
                    <RequisitionsPanel requisitions={requisitions} onAction={(req, type) => { setSelectedRequisition(req); setRequisitionActionType(type); setRequisitionActionOpen(true); }} />
                  </CardContent>
                </Card>
                
                <Card className="glass">
                  <CardHeader><CardTitle>Summary</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg bg-secondary/50 text-center">
                        <div className="text-2xl font-bold">{requisitions.length}</div>
                        <div className="text-xs text-muted-foreground">Total</div>
                      </div>
                      <div className="p-3 rounded-lg bg-amber-500/20 text-center">
                        <div className="text-2xl font-bold text-amber-400">{requisitions.filter(r => r.status === 'pending_approval').length}</div>
                        <div className="text-xs text-muted-foreground">Pending</div>
                      </div>
                    </div>
                    <Separator />
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Total Value</span>
                        <span className="font-mono">${requisitions.reduce((sum, r) => sum + r.amount, 0).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Pending Value</span>
                        <span className="font-mono text-amber-400">${requisitions.filter(r => r.status === 'pending_approval').reduce((sum, r) => sum + r.amount, 0).toLocaleString()}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}
          
          {/* Internal Ledger Tab */}
          {activeTab === 'ledger' && (
            <motion.div key="ledger" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">Internal Distributed Ledger</h2>
                  <p className="text-muted-foreground">Immutable record of all internal transactions with hash-chained integrity</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="gap-2" onClick={() => setNewAccountOpen(true)}><Plus className="h-4 w-4" />New Account</Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="gap-2" 
                    disabled={isRefreshing === 'ledger'}
                    onClick={() => handleRefresh('ledger')}
                  >
                    <RefreshCw className={`h-4 w-4 ${isRefreshing === 'ledger' ? 'animate-spin' : ''}`} />
                    {isRefreshing === 'ledger' ? 'Refreshing...' : 'Refresh'}
                  </Button>
                </div>
              </div>
              
              {/* Master Account */}
              {masterAccount && (
                <Card className="glass border-primary/30 bg-primary/5">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="p-4 rounded-xl bg-primary/20">
                          <Coins className="h-8 w-8 text-primary" />
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Master Reserve Account</div>
                          <div className="text-3xl font-bold font-mono">${masterAccount.totalReserve.toLocaleString()} USD</div>
                          <div className="text-sm text-muted-foreground">{masterAccount.creditsIssued.toLocaleString()} SCreds in circulation</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2 text-emerald-400">
                          <Shield className="h-5 w-5" />
                          <span className="font-bold">{masterAccount.backingRatio}% Backed</span>
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">Available: {masterAccount.availableForIssuance.toLocaleString()} SCreds</div>
                        <Badge className="mt-2 bg-emerald-500/20 text-emerald-400"><Fingerprint className="h-3 w-3 mr-1" />Integrity Verified</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="lg:col-span-2 glass">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary" />Distributed Log</CardTitle>
                      <Badge variant="outline" className="bg-emerald-500/20 text-emerald-400"><Hash className="h-3 w-3 mr-1" />Hash-Chained</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <ScrollArea className="h-[500px]">
                      <div className="p-4 space-y-2">
                        {ledgerEntries.length > 0 ? (
                          ledgerEntries.map((entry) => <LedgerEntryRow key={entry.id} entry={entry} />)
                        ) : (
                          <div className="text-center py-12 text-muted-foreground">
                            <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <div>No ledger entries yet</div>
                            <div className="text-sm mt-2">Create accounts and make transfers to see entries</div>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
                
                <Card className="glass">
                  <CardHeader><CardTitle>Internal Accounts</CardTitle></CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[400px]">
                      <div className="space-y-3">
                        {internalAccounts.length > 0 ? (
                          internalAccounts.map((account) => (
                            <div key={account.id} className="p-3 rounded-lg bg-secondary/30 border border-border/20">
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="font-medium">{account.name}</div>
                                  <div className="text-xs text-muted-foreground">{account.accountNumber}</div>
                                </div>
                                <Badge variant="outline">{account.type}</Badge>
                              </div>
                              <div className="mt-2 font-mono font-bold text-lg">{account.balance.toLocaleString()} SCreds</div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            <Wallet className="h-8 w-8 mx-auto mb-2 opacity-50" />
                            <div className="text-sm">No accounts yet</div>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>

                {/* SDK.finance Wallets */}
                <Card className="glass border-primary/20">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe className="h-5 w-5 text-primary" />
                      SDK.finance Wallets
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[400px]">
                      <div className="space-y-3">
                        {sdkWallets.length > 0 ? (
                          sdkWallets.map((wallet) => (
                            <div key={wallet.id} className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="font-medium">{wallet.coin} Wallet</div>
                                  <div className="text-xs text-muted-foreground">ID: {wallet.id.slice(0, 8)}...</div>
                                </div>
                                <Badge className="bg-primary/20 text-primary border-primary/30">{wallet.status}</Badge>
                              </div>
                              <div className="mt-2 font-mono font-bold text-lg">{wallet.formattedBalance}</div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            <Landmark className="h-8 w-8 mx-auto mb-2 opacity-50" />
                            <div className="text-sm">
                              {sdkConnection === 'connected' ? 'No external wallets found' : 'SDK.finance not connected'}
                            </div>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          )}
          
          {/* Go Live Tab - Production Readiness */}
          {activeTab === 'golive' && (
            <motion.div key="golive" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Rocket className="h-6 w-6 text-emerald-400" />
                    Production Readiness Checklist
                  </h2>
                  <p className="text-muted-foreground">Everything you need to go live with real message processing</p>
                </div>
                <Badge className="bg-amber-500/20 text-amber-400 text-lg px-4 py-2">
                  45% Ready
                </Badge>
              </div>
              
              {/* Current Status Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="glass border-emerald-500/30 bg-emerald-500/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-emerald-400">
                      <CheckCircle2 className="h-5 w-5" />
                      Ready
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">5</div>
                    <div className="text-sm text-muted-foreground">Components operational</div>
                  </CardContent>
                </Card>
                
                <Card className="glass border-amber-500/30 bg-amber-500/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-amber-400">
                      <Clock className="h-5 w-5" />
                      In Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">3</div>
                    <div className="text-sm text-muted-foreground">Needs configuration</div>
                  </CardContent>
                </Card>
                
                <Card className="glass border-slate-500/30 bg-slate-500/5">
                  <CardHeader className="pb-2">
                    <CardTitle className="flex items-center gap-2 text-slate-400">
                      <AlertCircle className="h-5 w-5" />
                      Required
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold">6</div>
                    <div className="text-sm text-muted-foreground">External integrations needed</div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Detailed Checklist */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Infrastructure */}
                <Card className="glass">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Server className="h-5 w-5 text-primary" />Infrastructure</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { name: 'Next.js Dashboard', status: 'ready', note: 'Running on port 3000' },
                      { name: 'Message Processing Service', status: 'ready', note: 'WebSocket on port 3030' },
                      { name: 'Internal Ledger Database', status: 'ready', note: 'SQLite + Prisma' },
                      { name: 'WebSocket Real-time Updates', status: wsConnected ? 'ready' : 'partial', note: wsConnected ? 'Connected' : 'Local mode active' },
                      { name: 'SSL/TLS Certificate', status: 'required', note: 'Need production cert' },
                      { name: 'Domain Name', status: 'required', note: 'Register domain' },
                    ].map((item) => (
                      <div key={item.name} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                        <div className="flex items-center gap-3">
                          {item.status === 'ready' && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
                          {item.status === 'partial' && <Clock className="h-5 w-5 text-amber-400" />}
                          {item.status === 'required' && <AlertCircle className="h-5 w-5 text-slate-400" />}
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-xs text-muted-foreground">{item.note}</div>
                          </div>
                        </div>
                        <Badge className={item.status === 'ready' ? 'bg-emerald-500/20 text-emerald-400' : item.status === 'partial' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-500/20 text-slate-400'}>
                          {item.status === 'ready' ? 'Ready' : item.status === 'partial' ? 'Partial' : 'Required'}
                        </Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                
                {/* Banking Integrations */}
                <Card className="glass">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Landmark className="h-5 w-5 text-primary" />Banking Networks</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { name: 'SWIFT Network', status: 'required', note: 'Apply for BIC membership' },
                      { name: 'ACH/Fedwire', status: 'required', note: 'Bank partnership needed' },
                      { name: 'SEPA Gateway', status: 'required', note: 'EU banking partner' },
                      { name: 'ISO20022 Parser', status: 'ready', note: 'XML message generation' },
                      { name: 'SWIFT MT Parser', status: 'ready', note: 'MT103 message format' },
                      { name: 'RTP/TCH Network', status: 'required', note: 'Via bank partnership' },
                    ].map((item) => (
                      <div key={item.name} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                        <div className="flex items-center gap-3">
                          {item.status === 'ready' && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
                          {item.status === 'required' && <AlertCircle className="h-5 w-5 text-slate-400" />}
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-xs text-muted-foreground">{item.note}</div>
                          </div>
                        </div>
                        <Badge className={item.status === 'ready' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-500/20 text-slate-400'}>
                          {item.status === 'ready' ? 'Ready' : 'Required'}
                        </Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                
                {/* Security */}
                <Card className="glass">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Shield className="h-5 w-5 text-primary" />Security</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { name: 'Message Signing', status: 'ready', note: 'HMAC-SHA256 implemented' },
                      { name: 'Hash Chain Integrity', status: 'ready', note: 'SHA-256 ledger entries' },
                      { name: 'HSM Integration', status: 'required', note: 'Hardware security module' },
                      { name: 'PKI Infrastructure', status: 'required', note: 'Certificate management' },
                      { name: 'Multi-sig Authorization', status: 'partial', note: 'UI ready, need backend' },
                    ].map((item) => (
                      <div key={item.name} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                        <div className="flex items-center gap-3">
                          {item.status === 'ready' && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
                          {item.status === 'partial' && <Clock className="h-5 w-5 text-amber-400" />}
                          {item.status === 'required' && <AlertCircle className="h-5 w-5 text-slate-400" />}
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-xs text-muted-foreground">{item.note}</div>
                          </div>
                        </div>
                        <Badge className={item.status === 'ready' ? 'bg-emerald-500/20 text-emerald-400' : item.status === 'partial' ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-500/20 text-slate-400'}>
                          {item.status === 'ready' ? 'Ready' : item.status === 'partial' ? 'Partial' : 'Required'}
                        </Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                
                {/* Compliance */}
                <Card className="glass">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><FileCheck className="h-5 w-5 text-primary" />Compliance</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { name: 'Audit Trail', status: 'ready', note: 'Immutable ledger entries' },
                      { name: 'Transaction Logging', status: 'ready', note: 'Full history preserved' },
                      { name: 'KYC/AML Integration', status: 'required', note: 'Identity verification' },
                      { name: 'OFAC Screening', status: 'required', note: 'Sanctions checking' },
                      { name: 'SOC 2 Certification', status: 'required', note: 'Security audit' },
                      { name: 'Regulatory Reporting', status: 'required', note: 'FinCEN/CFPB filings' },
                    ].map((item) => (
                      <div key={item.name} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30">
                        <div className="flex items-center gap-3">
                          {item.status === 'ready' && <CheckCircle2 className="h-5 w-5 text-emerald-400" />}
                          {item.status === 'required' && <AlertCircle className="h-5 w-5 text-slate-400" />}
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-xs text-muted-foreground">{item.note}</div>
                          </div>
                        </div>
                        <Badge className={item.status === 'ready' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-500/20 text-slate-400'}>
                          {item.status === 'ready' ? 'Ready' : 'Required'}
                        </Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
              
              {/* Next Steps */}
              <Card className="glass border-primary/30 bg-primary/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Target className="h-5 w-5 text-primary" />Recommended Next Steps</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-lg bg-secondary/30">
                      <div className="flex items-center gap-2 mb-2">
                        <Key className="h-5 w-5 text-amber-400" />
                        <span className="font-medium">1. Security Setup</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Implement HSM for key storage and set up PKI infrastructure for message signing.</p>
                    </div>
                    <div className="p-4 rounded-lg bg-secondary/30">
                      <div className="flex items-center gap-2 mb-2">
                        <Landmark className="h-5 w-5 text-amber-400" />
                        <span className="font-medium">2. Bank Partnership</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Partner with a bank for SWIFT, ACH, and RTP network access.</p>
                    </div>
                    <div className="p-4 rounded-lg bg-secondary/30">
                      <div className="flex items-center gap-2 mb-2">
                        <FileCheck className="h-5 w-5 text-amber-400" />
                        <span className="font-medium">3. Compliance</span>
                      </div>
                      <p className="text-sm text-muted-foreground">Implement KYC/AML screening and prepare for SOC 2 certification.</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      {/* Footer */}
      <footer className="sticky bottom-0 border-t border-border/50 bg-card/80 backdrop-blur-sm py-3 px-6">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span>&copy; 2025 SOVR Development Holdings LLC</span>
            <Separator orientation="vertical" className="h-4" />
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />All Systems Operational</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><Cpu className="h-3 w-3" />Node v2.4.1</span>
            <span className="flex items-center gap-1"><Database className="h-3 w-3" />Ledger: {ledgerEntries.length} entries</span>
            <span className="flex items-center gap-1"><Activity className="h-3 w-3" />{messages.length} Messages</span>
          </div>
        </div>
      </footer>
      
      {/* Dialogs */}
      <NewPaymentDialog open={newPaymentOpen} onOpenChange={setNewPaymentOpen} onSubmit={handleNewPayment} />
      
      {/* Notifications Dialog */}
      <Dialog open={notificationsOpen} onOpenChange={setNotificationsOpen}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50">
          <DialogHeader><DialogTitle>Notifications</DialogTitle></DialogHeader>
          <div className="py-2">
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-4">
                {[
                  { id: 1, title: 'System Update', message: 'Nodes updated to v2.4.1 successfully.', time: '10 mins ago', type: 'info', icon: Cpu },
                  { id: 2, title: 'Settlement Complete', message: 'Batch #4829 processed 127 transactions.', time: '1 hour ago', type: 'success', icon: CheckCircle2 },
                  { id: 3, title: 'High Priority Alert', message: 'Failed connection to RTP gateway.', time: '2 hours ago', type: 'error', icon: AlertTriangle },
                  { id: 4, title: 'New Device Login', message: 'A new device accessed the command center from New York.', time: '5 hours ago', type: 'info', icon: Shield },
                ].map((notif) => (
                  <div key={notif.id} className="flex gap-4 items-start p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className={`p-2 rounded-full ${notif.type === 'error' ? 'bg-rose-500/20 text-rose-500' : notif.type === 'success' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-blue-500/20 text-blue-400'}`}>
                      <notif.icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium">{notif.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>
                      <span className="text-xs text-muted-foreground mt-2 block">{notif.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
          <DialogFooter><Button onClick={() => setNotificationsOpen(false)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Filter Dialog */}
      <Dialog open={filterOpen} onOpenChange={setFilterOpen}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50">
          <DialogHeader><DialogTitle>Filter Payments</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Date Range</Label>
              <Select defaultValue="last-24h">
                <SelectTrigger><SelectValue placeholder="Select range" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="last-h">Last Hour</SelectItem>
                  <SelectItem value="last-24h">Last 24 Hours</SelectItem>
                  <SelectItem value="last-7d">Last 7 Days</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Transaction Type</Label>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1">Incoming</Button>
                <Button variant="outline" size="sm" className="flex-1">Outgoing</Button>
                <Button variant="secondary" size="sm" className="flex-1 border-emerald-500/50">Both</Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Currency</Label>
              <Select defaultValue="all">
                <SelectTrigger><SelectValue placeholder="All Currencies" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Currencies</SelectItem>
                  <SelectItem value="usd">USD</SelectItem>
                  <SelectItem value="eur">EUR</SelectItem>
                  <SelectItem value="gbp">GBP</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setFilterOpen(false)}>Reset</Button>
            <Button onClick={() => setFilterOpen(false)}>Apply Filters</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Export Dialog */}
      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50">
          <DialogHeader><DialogTitle>Export Data</DialogTitle></DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="space-y-3">
              <Label>Export Format</Label>
              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col items-center gap-2 p-3 rounded-lg border border-border/50 bg-secondary/20 hover:bg-secondary/30 cursor-pointer transition-colors border-emerald-500/50">
                  <FileText className="h-6 w-6 text-emerald-400" />
                  <span className="text-xs font-medium">CSV</span>
                </div>
                <div className="flex flex-col items-center gap-2 p-3 rounded-lg border border-border/50 bg-secondary/20 hover:bg-secondary/30 cursor-pointer transition-colors">
                  <Database className="h-6 w-6 text-blue-400" />
                  <span className="text-xs font-medium">JSON</span>
                </div>
                <div className="flex flex-col items-center gap-2 p-3 rounded-lg border border-border/50 bg-secondary/20 hover:bg-secondary/30 cursor-pointer transition-colors">
                  <FileCheck className="h-6 w-6 text-rose-400" />
                  <span className="text-xs font-medium">PDF</span>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Data Sensitivity</Label>
              <Select defaultValue="standard">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard Report</SelectItem>
                  <SelectItem value="masked">Masked PII</SelectItem>
                  <SelectItem value="full">Full Audit Log (Internal Only)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExportOpen(false)}>Cancel</Button>
            <Button className="gap-2" onClick={() => setExportOpen(false)}>
              <Download className="h-4 w-4" />
              Download Export
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Schedule Batch Dialog */}
      <Dialog open={scheduleBatchOpen} onOpenChange={setScheduleBatchOpen}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50">
          <DialogHeader><DialogTitle>Schedule Settlement Batch</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Execution Time</Label>
              <div className="grid grid-cols-2 gap-2">
                <Input type="date" defaultValue={new Date().toISOString().split('T')[0]} className="bg-secondary/20" />
                <Input type="time" defaultValue="00:00" className="bg-secondary/20" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Batch Priority</Label>
              <Select defaultValue="normal">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low (Standard T+2)</SelectItem>
                  <SelectItem value="normal">Normal (Next Window)</SelectItem>
                  <SelectItem value="high">High (Urgent Liquidity)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setScheduleBatchOpen(false)}>Discard</Button>
            <Button onClick={() => setScheduleBatchOpen(false)}>Queue Batch</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Process Now Dialog */}
      <Dialog open={processNowOpen} onOpenChange={setProcessNowOpen}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50">
          <DialogHeader><DialogTitle>Process Immediate Settlement</DialogTitle></DialogHeader>
          <div className="py-4 space-y-4">
            <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex gap-3">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Bypass Warning</p>
                <p className="mt-1">Processing immediate settlement will bypass the standard 2-hour queue window and incur a 0.5% liquidity surcharge ($2,425.00 estimated).</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Queue Depth:</span>
                <span className="font-mono">127 messages</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Priority Fee:</span>
                <span className="font-mono text-rose-400">+$2,425.00</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setProcessNowOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={() => setProcessNowOpen(false)}>Confirm & Authorize</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Add Provider Dialog */}
      <Dialog open={addProviderOpen} onOpenChange={setAddProviderOpen}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50">
          <DialogHeader><DialogTitle>Add Utility Provider</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>Provider Type</Label>
              <Select defaultValue="electric">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="electric">Electricity & Grid</SelectItem>
                  <SelectItem value="gas">Natural Gas</SelectItem>
                  <SelectItem value="water">Water & Sewage</SelectItem>
                  <SelectItem value="internet">ISP / Cloud Registry</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Account / Meter ID</Label>
              <Input placeholder="E.g. ACC-8293-X" className="bg-secondary/20" />
            </div>
            <div className="p-3 rounded-lg border border-border/50 bg-secondary/10 text-xs text-muted-foreground flex gap-2">
              <Zap className="h-4 w-4 text-amber-400 shrink-0" />
              <span>Linking a provider will allow SOVR to automatically pull invoice data and suggest settlement windows.</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddProviderOpen(false)}>Cancel</Button>
            <Button onClick={() => setAddProviderOpen(false)}>Authorize Connection</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>      {/* Pay All Due Dialog */}
      <Dialog open={payAllDueOpen} onOpenChange={setPayAllDueOpen}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50">
          <DialogHeader><DialogTitle>Pay Outstanding Utility Bills</DialogTitle></DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Bills Outstanding:</span>
                <span className="font-mono">{providers.filter(p => p.balance > 0).length} Providers</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Amount Due:</span>
                <span className="font-mono text-emerald-400 font-bold">${totalDue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
            <Separator className="bg-border/50" />
            <div className="text-sm text-muted-foreground italic">
              Payments will be queued in the next settlement batch. You can monitor progress in the Settlements tab.
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayAllDueOpen(false)}>Cancel</Button>
            <Button 
              className="bg-emerald-500 hover:bg-emerald-600 text-white" 
              onClick={() => handlePayBalance(totalDue)}
            >
              Pay ${totalDue.toLocaleString('en-US', { minimumFractionDigits: 2 })} Now
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Requisition Action Dialog */}
      <Dialog open={requisitionActionOpen} onOpenChange={setRequisitionActionOpen}>
        <DialogContent className="max-w-md bg-card/95 backdrop-blur-xl border-border/50">
          <DialogHeader>
            <DialogTitle>
              {requisitionActionType === 'approve' ? 'Approve' : requisitionActionType === 'reject' ? 'Reject' : 'Process'} Requisition
            </DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="flex gap-4 p-4 rounded-lg bg-secondary/20 border border-border/50">
              <FileText className="h-10 w-10 text-muted-foreground" />
              <div>
                <p className="font-bold text-lg">{selectedRequisition?.title}</p>
                <p className="text-sm text-muted-foreground">Requested by {selectedRequisition?.requestedBy} • {selectedRequisition?.department}</p>
                <p className="text-sm font-mono text-emerald-400 mt-1 font-bold">${selectedRequisition?.amount.toLocaleString()}</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Are you sure you want to {requisitionActionType} this requisition? This action will be logged in the audit trail.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRequisitionActionOpen(false)}>Cancel</Button>
            <Button 
              variant={requisitionActionType === 'reject' ? 'destructive' : 'default'}
              className={requisitionActionType === 'approve' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
              onClick={() => handleUpdateRequisitionStatus(selectedRequisition?.id || '', requisitionActionType === 'approve' ? 'approved' : requisitionActionType === 'reject' ? 'rejected' : 'processing')}
            >
              Confirm {requisitionActionType === 'approve' ? 'Approval' : requisitionActionType === 'reject' ? 'Rejection' : 'Processing'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {renderNewRequisitionDialog()}
      {renderNewAccountDialog()}
    </div>
  )
}
