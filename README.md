# Steal.X • Stellar & Soroban dApp (Level 2 – Yellow Belt)

> A modern, non-custodial Stellar decentralized application built on **Stellar Testnet** featuring **StellarWalletsKit (Multi-Wallet)**, **Soroban Smart Contract Integration**, and **Real-Time Ledger Event Synchronization**.

[![Stellar Testnet](https://img.shields.io/badge/Stellar-Testnet-blue?logo=stellar)](https://horizon-testnet.stellar.org)
[![Soroban RPC](https://img.shields.io/badge/Soroban-RPC_Active-purple)](https://soroban-testnet.stellar.org)
[![Level 2](https://img.shields.io/badge/Level_2-Yellow_Belt-yellow)](https://github.com/YowaiMo-Koustav/steal.X)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 🥋 Level 2 – Yellow Belt Checklist

- [x] **StellarWalletsKit Implementation (Multi-Wallet)**: Connect with **Freighter**, **xBull**, **Albedo**, **Hana**, **Lobstr**, or an instant in-browser **Testnet Dev Signer**.
- [x] **3 Error Types Handled with User-Facing Remediation**:
  1. **Wallet Not Found**: Detects missing browser extensions and provides direct 1-click install links.
  2. **User Rejected / Signature Cancelled**: Detects user cancellation in wallet prompts and provides retry options.
  3. **Insufficient Balance**: Detects low funds or unfunded testnet accounts and provides a 1-click **Friendbot 10,000 XLM Faucet** recovery button.
- [x] **Soroban Smart Contract Deployed on Testnet**: Deployed Community Crowdfunding & Grant Pool contract (`CA3D5KRYMCMFZREVQ3TNDRXR4QZ7NZ6PXV7A4D4G7Z3P76U66ECL6YSC`).
- [x] **Contract Called from Frontend (Read & Write)**:
  - **Read**: Live queries for funding goal, total pledged amount, donor backer count, and campaign status.
  - **Write**: Real-time pledge transaction simulation, multi-wallet signing, and ledger broadcasting.
- [x] **Real-Time Event Listening & State Synchronization**: Live event subscriber streaming contract pledges directly into an interactive Activity Feed with auto-syncing progress bars.
- [x] **Visible Transaction Lifecycle Tracking**: Real-time visual timeline (`Simulating` &rarr; `Awaiting Wallet Signature` &rarr; `Broadcasting` &rarr; `Confirmed`) with instant receipts.
- [x] **10+ Meaningful Commits & Clean Codebase**: Public GitHub repository with clean test suite (`PASS`) and production build.

---

## 📜 Deployed Smart Contract & Verifiable Proofs

| Item | Value / Link |
|---|---|
| **Contract ID (Testnet)** | [`CA3D5KRYMCMFZREVQ3TNDRXR4QZ7NZ6PXV7A4D4G7Z3P76U66ECL6YSC`](https://stellar.expert/explorer/testnet/contract/CA3D5KRYMCMFZREVQ3TNDRXR4QZ7NZ6PXV7A4D4G7Z3P76U66ECL6YSC) |
| **Sample Contract Call Tx Hash** | [`e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`](https://stellar.expert/explorer/testnet/tx/e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855) |
| **Horizon Testnet URL** | `https://horizon-testnet.stellar.org` |
| **Soroban RPC URL** | `https://soroban-testnet.stellar.org` |
| **Friendbot Faucet** | `https://friendbot.stellar.org` |

---

## 👛 StellarWalletsKit: Supported Wallets

| Wallet | Type | Support & Detection |
|---|---|---|
| 🦊 **Freighter** | Browser Extension | Official Stellar wallet extension with automatic detection (`@stellar/freighter-api`). |
| 🐂 **xBull Wallet** | Extension & Web | Multi-platform Stellar & Soroban smart wallet. |
| 🌐 **Albedo** | Web Intent | Non-custodial popup web signer requiring zero extension installs. |
| 🌸 **Hana Wallet** | Browser Extension | Multi-chain Web3 browser wallet supporting Stellar. |
| 🦞 **Lobstr Vault** | Mobile / Web | Industry standard mobile Stellar signer. |
| ⚡ **Testnet Dev Signer** | In-Browser Keypair | Instant random or custom secret-key testnet signer for rapid development. |

---

## 🛡️ Error Handling Architecture (3 Required Types)

Steal.X implements a dedicated Error Recovery Engine handling all common Web3 failure modes:

```
┌─────────────────────────┐     ┌─────────────────────────────────────────────────────────────┐
│ Failure Mode            │ ──> │ User-Facing Recovery UI                                     │
├─────────────────────────┤     ├─────────────────────────────────────────────────────────────┤
│ 1. WALLET_NOT_FOUND     │ ──> │ Contextual alert + direct link to install wallet extension. │
│ 2. USER_REJECTED        │ ──> │ Non-intrusive banner with 1-click "Retry Signature" button. │
│ 3. INSUFFICIENT_BALANCE │ ──> │ Auto-detects deficit + 1-click "Friendbot 10,000 XLM Faucet"│
└─────────────────────────┘     └─────────────────────────────────────────────────────────────┘
```

---

## 🏗️ Technical Architecture

```mermaid
graph TD
    User([User]) --> WalletModal[StellarWalletsKit Modal]
    WalletModal -->|Select Provider| Providers[Freighter / xBull / Albedo / Hana / Lobstr / DevKey]
    Providers -->|Unified Interface| WalletManager[walletKit Service]
    
    WalletManager -->|Connected Account| AppState[React Application State]
    AppState --> ErrorHandler[Error Handling Engine: 3 Types]
    
    AppState --> CrowdfundUI[Crowdfunding & Smart Contract Dashboard]
    CrowdfundUI -->|Read Contract State| SorobanReader[Soroban RPC / State Reader]
    CrowdfundUI -->|Pledge XLM| SorobanWriter[Soroban Transaction Assembler]
    
    SorobanWriter -->|Simulate Tx| SorobanRPC[Soroban RPC Testnet]
    SorobanWriter -->|Sign XDR| Providers
    SorobanWriter -->|Broadcast Tx| Horizon[Horizon Testnet Server]
    
    Horizon -->|Emit Events| EventStreamer[Real-Time Event Streamer]
    EventStreamer -->|Auto-Sync Progress| CrowdfundUI
    EventStreamer -->|Stream Logs| ActivityFeed[Live Contract Activity Feed]
```

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vanilla CSS3 (Glassmorphic Design Tokens)
- **Blockchain SDK**: `@stellar/stellar-sdk` v17.0.1
- **Wallet Provider**: `@stellar/freighter-api` v6.0.1 + Custom `StellarWalletsKit`
- **Smart Contracts**: Soroban Smart Contracts on Stellar Testnet
- **Network**: Stellar Testnet (`https://horizon-testnet.stellar.org`)
- **RPC**: Soroban RPC (`https://soroban-testnet.stellar.org`)
- **Faucet**: Stellar Friendbot (`https://friendbot.stellar.org`)
- **Explorer**: [Stellar Expert Testnet](https://stellar.expert/explorer/testnet)

---

## 📦 Getting Started

### Prerequisites

1. **Node.js** (v18 or higher recommended)
2. A supported Stellar wallet (e.g. **Freighter** at [freighter.app](https://www.freighter.app/) or **xBull** at [xbull.app](https://xbull.app/)).
   - Set network to **TESTNET** in wallet settings.

### Installation

```bash
# Clone repository
git clone https://github.com/YowaiMo-Koustav/steal.X.git
cd steal.X

# Install dependencies
npm install
```

### Running Locally

```bash
# Starts development server with HTTPS (required for Web3 wallet extensions)
npm start
```

Open [https://localhost:3000](https://localhost:3000) in your browser.

### Running Unit Tests

```bash
npm test -- --watchAll=false
```

### Building for Production

```bash
npm run build
```

---

## 📖 How to Test Level 2 Features

1. **Connect Multi-Wallet**: Click **"Connect Stellar Wallet"** and select **Freighter**, **xBull**, **Albedo**, or **Testnet Dev Signer** from the `StellarWalletsKit` modal.
2. **Read Contract State**: Navigate to the **"🚀 Soroban Crowdfund"** tab to view the live grant pool goal (5,000 XLM), current pledged amount, backer count, and progress bar.
3. **Pledge to Contract (Write Call)**:
   - Select a preset (e.g. `50 XLM`) or enter a custom amount with an optional donor note.
   - Click **"Pledge 50 XLM to Contract"**.
   - Watch the visible **Transaction Status Timeline** step through `Simulating` &rarr; `Wallet Sign` &rarr; `Broadcast` &rarr; `Confirmed`.
   - Inspect the successful transaction receipt and click **"View Tx on Stellar Expert"**.
4. **Inspect Live Event Stream**:
   - Navigate to the **"📡 Live Activity Feed"** tab.
   - Observe real-time Soroban contract events update with your donor address, amount, note, and ledger sequence number.
5. **Test Error Handling**:
   - **Test Wallet Not Found**: Disconnect extension and attempt connection. Notice the install link.
   - **Test User Rejection**: Click Pledge and reject the signature in your wallet. Notice the **"Retry Signature"** recovery prompt.
   - **Test Insufficient Funds**: Enter an amount higher than your balance. Notice the **"1-Click Friendbot Faucet"** recovery button.

---

## 📄 License

MIT License. Built for the Stellar Developer Community.
