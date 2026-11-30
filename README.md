
<div align="center">


# Payseal.Fi


### Non-Custodial Web3 Milestone Escrow, Invoicing & Multi-Chain Stablecoin Wallet

[![Network](https://img.shields.io/badge/Network-Base_Sepolia-0052FF?style=for-the-badge&logo=coinbase&logoColor=white)](https://sepolia.basescan.org/)
[![Solidity](https://img.shields.io/badge/Solidity-^0.8.24-363636?style=for-the-badge&logo=solidity&logoColor=white)](./contracts)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](./web)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](./web)
[![Hono](https://img.shields.io/badge/API-Hono_+_Drizzle-E36002?style=for-the-badge&logo=hono&logoColor=white)](./api)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)](./LICENSE)

<br />

_Trustless milestone-based escrow vaults, verifiable Web3 invoices, and EIP-191 identity verification — engineered as a full-stack TypeScript & Solidity monorepo._

[Quick Start](#-quick-start) • [Architecture](#-system-architecture) • [Core Features](#-core-features) • [Smart Contracts](#-smart-contracts) • [Deploy](#-deployment)

</div>

---


## Overview


**Payseal.Fi** solves trust and payment friction between clients, freelancers, and teams in Web3. Instead of upfront trust or off-chain spreadsheets, funds are locked into on-chain **Milestone Escrow Vaults** on Base Sepolia, paired with verifiable Web3 invoices, EIP-191 off-chain signature verification, and dispute arbitration.

> Designed to work seamlessly in two modes:

- **Live On-Chain Mode**: Real wallet signatures via RainbowKit + Wagmi v2 + Viem on Base Sepolia, backed by PostgreSQL (Drizzle ORM) and Hono API.
- **Interactive Preview Mode**: Zero-config local sandbox with simulated mUSDC faucet, milestone funding, invoice generation, and multi-chain wallet state.

---

## Core Features

| Module                          | Capabilities                                                                                                                                                                                                 |
| :------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Milestone Escrow Projects**   | Multi-step project creation (`/project/create`), sticky General Details panel, multi-milestone tracking, participant roles (Owner / Payee / Approver), and on-chain vault locks.                             |
| **Verifiable Web3 Invoices**    | 4-step interactive Invoice Creator (`/invoices/new`) with live document preview, custom signature (draw/type), and dedicated Invoice Detail page (`/invoices/$id`) with 3-step payment tracker & PDF export. |
| **Multi-Chain Wallet**          | Animated rolling balance & synchronized sparkline chart, multi-network asset holdings (`USDC` / `USDT` across Base, Ethereum, Arbitrum, Optimism, Polygon, BNB, etc.), Deposit & Withdraw quote modals.      |
| **EIP-191 Identity & Security** | Cryptographic wallet ownership verification using canonical EIP-191 message signing (`verifyMessage` via Viem) and non-custodial escrow execution.                                                           |
| **Transactions & Disputes**     | Filterable on-chain activity ledger, dispute resolution workflow, and notification center with skeleton loading states.                                                                                      |

---

## System Architecture

```mermaid
flowchart LR
    U[User Wallet / RainbowKit] -->|EIP-191 Sign & Tx| FE[React 19 + Vite + Wagmi v2]
    FE -->|REST + Zod DTO| API[Hono API - Node / Cloudflare Workers]
    FE -->|RPC Calls| SC[Base Sepolia: MilestoneEscrow & MockUSDC]
    API -->|EIP-191 Verify| VIEM[Viem verifyMessage]
    API -->|Drizzle ORM| DB[(PostgreSQL / PGlite)]
    SH[packages/shared] -.->|Schemas & ABIs| FE
    SH -.->|Schemas & ABIs| API
```

### Monorepo Structure

```text
.
├── web/                # React 19 + Vite + TanStack Router + Tailwind CSS v4 + RainbowKit
├── api/                # Hono backend + Drizzle ORM (PostgreSQL / local PGlite fallback)
├── packages/shared/    # Shared Zod schemas, EIP-191 builders, DTOs & exported ABIs
└── contracts/          # Solidity ^0.8.24 (MilestoneEscrow.sol, MockUSDC.sol) + Foundry
```

---

## Tech Stack

<details>
<summary><b>Click to expand full stack breakdown</b></summary>

- **Frontend (`web/`)**: React 19, TypeScript 5.7, Vite 6, TanStack Router, TanStack Query, Tailwind CSS v4, Radix UI, Framer Motion, Lucide Icons, `@web3icons/react`, Wagmi v2, Viem, RainbowKit.
- **Backend (`api/`)**: Hono, Zod, Drizzle ORM, PostgreSQL (Neon/Supabase) with automatic local PGlite fallback, Viem `verifyMessage`.
- **Smart Contracts (`contracts/`)**: Solidity `^0.8.24`, OpenZeppelin, Foundry (`forge`), custom ABI exporter & Viem deployment scripts.
- **Shared (`packages/shared/`)**: End-to-end type safety with shared Zod schemas and contract ABIs.

</details>

---

## Quick Start

> **Windows PowerShell Note:** Use `npm.cmd` if script execution policy restricts `npm`.

### 1. Install Dependencies & Compile Contracts

```bash
npm.cmd install
npm.cmd run contracts:compile
```

### 2. Run Locally (Zero-Config Preview Mode)

Open two terminals:

```bash
# Terminal 1 — Backend API (Hono + local PGlite)
npm.cmd run dev:api
```

```bash
# Terminal 2 — Frontend (Vite)
npm.cmd run dev:web
```

Visit **`http://localhost:5173`** to explore the full dApp immediately.

---

## Smart Contracts

<details>
<summary><b>Deploy MockUSDC & MilestoneEscrow to Base Sepolia</b></summary>

1. Create `contracts/.env` from `.env.example`:

   ```env
   BASE_SEPOLIA_RPC_URL=https://sepolia.base.org
   DEPLOYER_PRIVATE_KEY=0xYOUR_TESTNET_PRIVATE_KEY
   BASESCAN_API_KEY=YOUR_BASESCAN_API_KEY
   ```

1. Compile & deploy using Node + Viem:

   ```bash
   cd contracts
   npm run compile
   npm run deploy
   ```

1. Or using Foundry (`forge`):
   ```bash
   cd contracts
   forge test -vvv
   forge script script/Deploy.s.sol:DeployScript --rpc-url base_sepolia --broadcast --verify
   ```

</details>

<details>
<summary><b>Enable Live On-Chain Mode (PostgreSQL + WalletConnect)</b></summary>

3. Configure `api/.env`:
   ```env
   PORT=8787
   CORS_ORIGIN=http://localhost:5173
   DATABASE_URL=postgresql://user:pass@host/dbname?sslmode=require
   ```
   Push Drizzle schema:
   ```bash
   npm.cmd --workspace=api run db:push
   ```

3. Configure `web/.env` with your Reown/WalletConnect `PROJECT_ID` and deployed contract addresses:
   ```env
   VITE_WALLETCONNECT_PROJECT_ID=your_project_id
   VITE_BASE_SEPOLIA_RPC_URL=https://sepolia.base.org
   VITE_MOCK_USDC_ADDRESS=0x...
   VITE_ESCROW_ADDRESS=0x...
   VITE_DEFAULT_ARBITER=0x...
   VITE_API_BASE_URL=http://localhost:8787
   VITE_ENABLE_DEMO_FALLBACK=false
   ```

</details>

---

## Deployment

- **Frontend (`web/`)**: Ready for **Cloudflare Pages** or **Vercel** (`npm run build:web`).
- **Backend (`api/`)**: Ready for **Cloudflare Workers** (`cd api && npx wrangler secret put DATABASE_URL && npx wrangler deploy`).

---

## Verification & Type Safety

```bash
npm.cmd run typecheck
npm.cmd run contracts:test
npm.cmd run test:api
```

---

## License

Distributed under the **MIT License**. See [LICENSE](./LICENSE) for more information.
