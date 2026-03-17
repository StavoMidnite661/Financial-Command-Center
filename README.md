# SOLVR Financial Command Center

<div align="center">

![SOLVR Logo](public/solvr-logo.png)

### Enterprise-Grade Treasury & Payment Operations Platform

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)

*A comprehensive financial operations dashboard featuring internal ledger management, payment processing, and settlement workflows.*

</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [API Reference](#api-reference)
- [Message Processing Service](#message-processing-service)
- [Internal Ledger System](#internal-ledger-system)
- [Security Features](#security-features)
- [Production Readiness](#production-readiness)
- [Configuration](#configuration)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

SOLVR Financial Command Center is a sophisticated financial operations platform designed for enterprise treasury management. It provides a unified interface for managing payment messages, settlement batches, utility payments, purchase requisitions, and an internal stored-value ledger system.

### Key Capabilities

- **Real-time Payment Processing** - Monitor and process payment messages across multiple protocols
- **Internal Ledger System** - Manage internal stored-value currency (SCreds) backed by master reserves
- **Settlement Management** - Batch processing and settlement workflow orchestration
- **Utility Payment Tracking** - Centralized utility bill management and payment scheduling
- **Requisition Workflow** - Purchase requisition submission and approval workflows
- **Message Generation** - ISO20022 XML and SWIFT MT103 message format generation

---

## Features

### 1. Command Center Dashboard

The main dashboard provides a comprehensive overview of all financial operations:

- **Master Reserve Banner** - Displays current reserve balance and backing ratio
- **KPI Cards** - 24h volume, pending settlements, active requisitions, utility payments due
- **Live Payment Activity Feed** - Real-time payment message stream with status indicators
- **Settlement Queue** - Processing status and batch information

### 2. Payment Messages Management

Complete payment message lifecycle management:

| Message Type | Description | Use Case |
|-------------|-------------|----------|
| ISO20022 | XML-based financial messaging | International wire transfers |
| SWIFT MT103 | Standard wire transfer format | Cross-border payments |
| SEPA | Single Euro Payments Area | European bank transfers |
| ACH | Automated Clearing House | US bank transfers |
| RTGS | Real-Time Gross Settlement | High-value same-day transfers |
| RTP | Real-Time Payments | Instant payment rails |

### 3. Settlement Processing

Batch settlement workflow with:

- Queue management
- Priority scheduling
- Processing status tracking
- Settlement confirmation

### 4. Utility Payments

Comprehensive utility bill management:

- Provider management (Electric, Gas, Water, Internet, Phone)
- Balance tracking
- Due date monitoring
- Payment scheduling

### 5. Requisitions

Purchase requisition workflow:

- Request submission
- Approval workflow
- Budget allocation
- Status tracking

### 6. Internal Ledger (SCreds System)

A complete internal stored-value system:

- **Master Reserve Account** - $10,000,000 USD backing pool
- **Internal Accounts** - Departments, vendors, employees, projects
- **Distributed Log** - Hash-chained immutable transaction ledger
- **SCreds Currency** - 1:1 USD-backed internal credits

---

## Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                    SOLVR Command Center                          │
│                      (Next.js - Port 3000)                       │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │ Overview │ │ Payments │ │Settlement│ │  Ledger  │           │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
├─────────────────────────────────────────────────────────────────┤
│                      API Layer                                   │
│  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐       │
│  │ /api/ledger/* │  │/api/messages/*│  │ /api/trans/*  │       │
│  └───────────────┘  └───────────────┘  └───────────────┘       │
├─────────────────────────────────────────────────────────────────┤
│                   Prisma ORM + SQLite                            │
│              (internal-ledger.db)                                │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ WebSocket
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                  Message Processing Service                      │
│                     (Port 3030)                                  │
│  ┌─────────────────┐  ┌─────────────────┐                      │
│  │  HTTP REST API  │  │   Socket.IO     │                      │
│  │  GET /stats     │  │  message:create │                      │
│  │  GET /messages  │  │  queue:stats    │                      │
│  │  POST /messages │  │  messages:all   │                      │
│  └─────────────────┘  └─────────────────┘                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.1.3 | React framework with App Router |
| TypeScript | 5.x | Type-safe development |
| Tailwind CSS | 4.x | Utility-first styling |
| shadcn/ui | Latest | Component library |
| Framer Motion | 11.x | Animations |
| Lucide React | Latest | Icon library |
| Socket.IO Client | 4.x | Real-time communication |

### Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Prisma | 6.x | ORM for database operations |
| SQLite | 3.x | Embedded database |
| Socket.IO | 4.x | WebSocket server |
| Bun | Latest | JavaScript runtime |

### Security

- SHA-256 hashing for ledger entries
- HMAC-SHA256 message signing
- Hash-chained transaction integrity
- Immutable audit trail

---

## Getting Started

### Prerequisites

- Node.js 18+ or Bun runtime
- npm, yarn, pnpm, or bun package manager

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd solvr-financial-command-center

# Install dependencies
bun install

# Set up the database
bun run db:push

# Start development server
bun run dev
```

### Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="file:../db/internal-ledger.db"

# Message Service
MESSAGE_SERVICE_PORT=3030

# Security (for production)
HMAC_SECRET="your-hmac-secret-key"
ENCRYPTION_KEY="your-encryption-key"
```

### Running the Application

```bash
# Development mode (with hot reload)
bun run dev

# Production build
bun run build

# Production server
bun start

# Lint code
bun run lint
```

---

## Project Structure

```
solvr-financial-command-center/
├── src/
│   ├── app/
│   │   ├── page.tsx              # Main dashboard component
│   │   ├── layout.tsx            # Root layout
│   │   ├── globals.css           # Global styles
│   │   └── api/
│   │       ├── ledger/
│   │       │   ├── master/route.ts    # Master account API
│   │       │   ├── accounts/route.ts  # Internal accounts API
│   │       │   ├── transactions/route.ts
│   │       │   └── settlements/route.ts
│   │       └── messages/
│   │           ├── route.ts           # Messages CRUD
│   │           └── stats/route.ts     # Queue statistics
│   ├── components/
│   │   └── ui/                   # shadcn/ui components
│   ├── hooks/
│   │   ├── use-toast.ts          # Toast notifications
│   │   ├── useMessageSocket.ts   # WebSocket hook
│   │   └── use-mobile.ts         # Mobile detection
│   └── lib/
│       ├── db.ts                 # Prisma client
│       └── utils.ts              # Utility functions
├── prisma/
│   └── schema.prisma             # Database schema
├── db/
│   └── internal-ledger.db        # SQLite database file
├── mini-services/
│   └── message-service/
│       ├── index.ts              # Message processing service
│       └── package.json
├── public/
│   ├── solvr-logo.png            # Logo asset
│   └── logo.svg                  # SVG logo
├── Caddyfile                     # Gateway configuration
├── tailwind.config.ts            # Tailwind configuration
├── next.config.ts                # Next.js configuration
└── package.json                  # Dependencies
```

---

## Database Schema

### Core Models

#### MasterAccount
The reserve pool backing all internal credits.

```prisma
model MasterAccount {
  id              String   @id @default("MASTER-001")
  name            String   @default("SOLVR Master Reserve")
  totalReserve    Float    @default(0)
  creditsIssued   Float    @default(0)
  creditsReserved Float    @default(0)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

#### InternalAccount
Internal accounts for departments, vendors, employees, etc.

```prisma
model InternalAccount {
  id            String   @id @default(cuid())
  accountNumber String   @unique
  name          String
  type          AccountType      // DEPARTMENT, VENDOR, EMPLOYEE, etc.
  balance       Float    @default(0)
  creditLimit   Float    @default(0)
  status        AccountStatus    // ACTIVE, FROZEN, CLOSED, PENDING
  metadata      String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

#### LedgerEntry
Immutable, hash-chained transaction entries.

```prisma
model LedgerEntry {
  id              String   @id @default(cuid())
  sequenceNumber  Int
  transactionId   String
  accountId       String
  entryType       EntryType    // CREDIT, DEBIT, TRANSFER_IN, etc.
  amount          Float
  balanceAfter    Float
  description     String?
  reference       String?
  timestamp       DateTime @default(now())
  hash            String   @unique
  previousHash    String?
  createdAt       DateTime @default(now())
}
```

#### Transaction
Groups related ledger entries.

```prisma
model Transaction {
  id              String   @id @default(cuid())
  transactionType TransactionType
  fromAccountId   String?
  toAccountId     String?
  amount          Float
  currency        String   @default("SCRED")
  status          TransactionStatus
  priority        Priority
  purpose         String?
  reference       String?  @unique
  externalRef     String?
  metadata        String?
  createdBy       String?
  approvedBy      String?
  approvedAt      DateTime?
  processedAt     DateTime?
  settledAt       DateTime?
}
```

---

## API Reference

### Ledger Endpoints

#### GET /api/ledger/master
Returns master account information with recent ledger entries.

**Response:**
```json
{
  "success": true,
  "masterAccount": {
    "id": "MASTER-001",
    "name": "SOLVR Master Reserve",
    "totalReserve": 10000000,
    "creditsIssued": 7500000,
    "backingRatio": 133.33
  },
  "recentEntries": [...],
  "stats": {
    "activeAccounts": 12,
    "totalCredits": 7500000,
    "pendingTransactions": 5
  }
}
```

#### GET /api/ledger/accounts
Returns all internal accounts.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "clx...",
      "accountNumber": "INT-001",
      "name": "Operations Department",
      "type": "DEPARTMENT",
      "balance": 125000.00,
      "status": "ACTIVE"
    }
  ]
}
```

#### POST /api/ledger/transactions
Creates a new internal transaction.

**Request:**
```json
{
  "fromAccountId": "MASTER-001",
  "toAccountId": "clx...",
  "amount": 10000,
  "purpose": "Monthly budget allocation",
  "transactionType": "ALLOCATION"
}
```

### Message Endpoints

#### GET /api/messages
Returns all payment messages.

#### POST /api/messages
Creates a new payment message.

**Request:**
```json
{
  "type": "outgoing",
  "messageType": "ISO20022",
  "amount": 50000,
  "currency": "USD",
  "receiver": "DEUTDEFFXXX",
  "purpose": "Invoice payment",
  "priority": "normal"
}
```

#### GET /api/messages/stats
Returns queue statistics.

**Response:**
```json
{
  "queued": 12,
  "processing": 3,
  "settled": 156,
  "failed": 2,
  "totalValue": 1250000
}
```

---

## Message Processing Service

The Message Processing Service runs on port 3030 and handles real-time message queue processing.

### Features

- **Socket.IO Integration** - Real-time updates to connected clients
- **Auto-Processing** - Automatic queue processing every 5 seconds
- **Message Signing** - HMAC-SHA256 signature generation
- **ISO20022 Generation** - XML message format generation
- **SWIFT MT103 Generation** - Standard wire format generation

### WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `message:create` | Client → Server | Create new message |
| `message:queued` | Server → Client | Message added to queue |
| `message:settled` | Server → Client | Message settlement confirmation |
| `queue:stats` | Server → Client | Queue statistics update |
| `messages:all` | Server → Client | All messages snapshot |

### HTTP Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/stats` | GET | Queue statistics |
| `/messages` | GET | All messages |
| `/messages` | POST | Create message |

---

## Internal Ledger System

### SCreds Currency

SCreds (SOLVR Credits) are an internal stored-value currency backed 1:1 by USD reserves in the Master Account.

**Key Features:**
- Immutable transaction log
- Hash-chained entries for integrity
- Real-time balance tracking
- Multiple account types support

### Account Types

| Type | Description |
|------|-------------|
| MASTER | Central reserve account |
| DEPARTMENT | Departmental budgets |
| VENDOR | Vendor/supplier accounts |
| EMPLOYEE | Employee expense accounts |
| PROJECT | Project-specific budgets |
| SERVICE | Service cost centers |
| ESCROW | Escrow holdings |
| TREASURY | Treasury operations |
| UTILITY | Utility payment accounts |

### Transaction Types

| Type | Description |
|------|-------------|
| ISSUANCE | New SCreds issued from reserve |
| REDEMPTION | SCreds converted back to USD |
| TRANSFER | Account-to-account transfer |
| PAYMENT | External payment |
| SETTLEMENT | Batch settlement |
| UTILITY_PAYMENT | Utility bill payment |
| REQUISITION | Purchase requisition |
| VENDOR_PAYMENT | Vendor payment |
| ALLOCATION | Budget allocation |
| ADJUSTMENT | Manual adjustment |

### Hash Chain Integrity

Each ledger entry includes:

```typescript
{
  sequenceNumber: 156,          // Sequential number
  hash: "sha256...",            // SHA-256 hash of entry
  previousHash: "sha256..."     // Hash of previous entry
}
```

This creates an immutable chain where any tampering would break the hash chain.

---

## Security Features

### Implemented

- ✅ SHA-256 hash-chained ledger entries
- ✅ HMAC-SHA256 message signing
- ✅ Immutable transaction log
- ✅ Audit trail for all operations
- ✅ Input validation with TypeScript

### Required for Production

- ⬜ Hardware Security Module (HSM) integration
- ⬜ PKI infrastructure for digital signatures
- ⬜ Multi-factor authentication
- ⬜ Role-based access control
- ⬜ IP whitelisting
- ⬜ Rate limiting
- ⬜ Encryption at rest

---

## Production Readiness

### Current Status

| Component | Status | Notes |
|-----------|--------|-------|
| Internal Ledger | ✅ Production Ready | Full CRUD operations |
| SCreds System | ✅ Production Ready | Hash-chained entries |
| Message Generation | ✅ Production Ready | ISO20022/SWIFT formats |
| WebSocket Service | ✅ Production Ready | Real-time updates |
| Payment Integration | ⬜ Needs Integration | Bank partnership required |
| SWIFT Network | ⬜ Needs Membership | SWIFT BIC registration |
| Compliance | ⬜ Needs Setup | Regulatory requirements |

### Integration Requirements

To go live with real message pushing/pulling:

1. **Bank Partnership**
   - Correspondent banking relationship
   - Nostro/Vostro accounts
   - Settlement accounts

2. **SWIFT Membership**
   - BIC registration
   - SWIFTNet connectivity
   - MT/MX message certification

3. **Security Infrastructure**
   - HSM for key management
   - Digital certificate infrastructure
   - Secure key storage

4. **Compliance**
   - AML/KYC integration
   - Transaction monitoring
   - Regulatory reporting

---

## Configuration

### Gateway (Caddyfile)

The application uses Caddy as a reverse gateway:

```
:3000 {
  route /api/* {
    reverse_proxy localhost:3000
  }
  
  route /socket.io/* {
    reverse_proxy localhost:3030
  }
}
```

### Port Configuration

| Service | Port | Purpose |
|---------|------|---------|
| Next.js | 3000 | Main application |
| Message Service | 3030 | WebSocket + REST API |
| Caddy Gateway | 80/443 | Reverse proxy |

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- TypeScript strict mode
- ESLint configuration
- Prettier formatting
- Conventional commits

---

## License

This project is proprietary software. All rights reserved.

---

<div align="center">

**SOLVR Financial Command Center**

*Enterprise Treasury Management Platform*

Built with ❤️ using Next.js, Prisma, and modern web technologies.

</div>
