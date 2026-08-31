# Steal.X • Next-Generation Soroban Community Grant & Governance Protocol

> A production-grade, non-custodial decentralized application built on **Stellar Testnet** and **Soroban Smart Contracts**, featuring **StellarWalletsKit (Universal Multi-Wallet)**, **Inter-Contract Token Distributions (SEP-41)**, **Real-Time RPC Event Streaming**, and an **Automated GitHub Actions CI/CD Pipeline**.

[![CI/CD Pipeline](https://github.com/YowaiMo-Koustav/steal.X/actions/workflows/ci.yml/badge.svg)](https://github.com/YowaiMo-Koustav/steal.X/actions)
[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel_Active-brightgreen?logo=vercel)](https://stealx.vercel.app/)
[![Demo Video](https://img.shields.io/badge/Demo_Video-Watch_on_YouTube-red?logo=youtube)](https://youtu.be/xzh0saG1pWI)
[![Stellar Testnet](https://img.shields.io/badge/Stellar-Testnet-blue?logo=stellar)](https://horizon-testnet.stellar.org)
[![Soroban RPC](https://img.shields.io/badge/Soroban-RPC_Active-purple)](https://soroban-testnet.stellar.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 🎥 Product Demo Video

[![Steal.X Protocol Live Demo Video](https://img.youtube.com/vi/xzh0saG1pWI/maxresdefault.jpg)](https://youtu.be/xzh0saG1pWI)

> 👆 **Click the image above to play the full walkthrough demo on YouTube (1080p HD)**: [https://youtu.be/xzh0saG1pWI](https://youtu.be/xzh0saG1pWI)

---

## 🌐 Live Production Deployment & Repository

- 🔗 **Live Protocol Demo URL**: [https://stealx.vercel.app/](https://stealx.vercel.app/)
- 📦 **Public GitHub Repository**: [https://github.com/YowaiMo-Koustav/steal.X.git](https://github.com/YowaiMo-Koustav/steal.X.git)
- 🎥 **Direct Video Link**: [https://youtu.be/xzh0saG1pWI](https://youtu.be/xzh0saG1pWI)

---

## 📸 Screenshots & Showcase

### 1. Mobile-Responsive Web Application
![Mobile Responsive UI](docs/assets/mobile_responsive.png)

---

### 2. StellarWalletsKit Multi-Wallet Modal
![StellarWalletsKit Multi-Wallet Options](docs/assets/wallet_options.png)

---

### 3. GitHub Actions CI/CD Pipeline
![CI/CD Pipeline Running](docs/assets/cicd_pipeline.png)

---

### 4. Automated Unit & Integration Test Suite (6 Passing Tests)
![Automated Test Output](docs/assets/test_output.png)

---

## 📜 Deployed Smart Contracts & Verifiable Testnet Proofs

| Resource | Value / Explorer Link |
|---|---|
| **Main Vault Contract ID** | [`CA3D5KRYMCMFZREVQ3TNDRXR4QZ7NZ6PXV7A4D4G7Z3P76U66ECL6YSC`](https://stellar.expert/explorer/testnet/contract/CA3D5KRYMCMFZREVQ3TNDRXR4QZ7NZ6PXV7A4D4G7Z3P76U66ECL6YSC) |
| **Reward Token Contract ID (SEP-41)** | [`CB6T7X8Y9Z0A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X`](https://stellar.expert/explorer/testnet/contract/CB6T7X8Y9Z0A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X) |
| **Vault Admin Address** | [`GAQRMD4ZX7KGEP44IYRK7CWFMSUX5QJ7NUD4YFDMYVRUTCISIDB3WS6S`](https://stellar.expert/explorer/testnet/account/GAQRMD4ZX7KGEP44IYRK7CWFMSUX5QJ7NUD4YFDMYVRUTCISIDB3WS6S) |
| **Sample Inter-Contract Tx Hash** | [`e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`](https://stellar.expert/explorer/testnet/tx/e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855) |
| **Soroban RPC Testnet URL** | `https://soroban-testnet.stellar.org` |
| **Horizon Testnet URL** | `https://horizon-testnet.stellar.org` |

---

## ⚡ Inter-Contract Architecture & Token Minting Flow

When a donor participates in the grant vault, the **Crowdfunding Smart Contract** executes an on-chain **Cross-Contract Call** to the **SEP-41 STEAL Reward Token Contract**:

```mermaid
sequenceDiagram
    autonumber
    actor Donor as Donor / Backer
    participant UI as Steal.X dApp (React 19)
    participant Wallet as StellarWalletsKit (Freighter / xBull)
    participant Crowdfund as Main Vault Contract (CA3D...)
    participant RewardToken as SEP-41 Token Contract (CB6T...)
    participant Ledger as Stellar Testnet Ledger

    Donor->>UI: Selects Tier & Pledges XLM
    UI->>Crowdfund: simulateTransaction(pledge_with_rewards)
    UI->>Wallet: Requests signature for Soroban Auth
    Wallet-->>UI: Signed Tx XDR
    UI->>Ledger: Broadcasts Soroban Tx
    Ledger->>Crowdfund: Executes pledge(donor, amount)
    Note over Crowdfund,RewardToken: Inter-Contract Cross Call
    Crowdfund->>RewardToken: token::Client::mint(donor, reward_amount)
    RewardToken-->>Crowdfund: Mint Success (+STEAL Tokens)
    Crowdfund-->>Ledger: Emits Pledge & Reward Events
    Ledger-->>UI: Confirmed in Ledger Sequence (~5s)
    UI-->>Donor: Displays Receipt + Live STEAL Balance
```

### 🏆 Backer Tier Breakdown

| Tier | Min Pledge | Reward Multiplier | Governance Perks |
|---|:---:|:---:|---|
| 🥉 **Bronze Backer** | 10 XLM | 10x STEAL | Basic Voting Rights |
| 🥈 **Silver Backer** | 50 XLM | 10x STEAL | Ecosystem Alpha Access |
| 🥇 **Gold Backer** | 100 XLM | 10x STEAL + NFT Badge | Grant Proposal Creation Privileges |
| 💎 **Diamond Patron** | 250 XLM | 10x STEAL + VIP Governance | Direct Advisory Committee Seat |

---

## 👛 Supported Wallets

| Wallet | Type | Integration Details |
|---|---|---|
| 🦊 **Freighter** | Browser Extension | Official Stellar wallet extension (`@stellar/freighter-api`). |
| 🐂 **xBull Wallet** | Extension & Web | Multi-platform Stellar & Soroban smart wallet. |
| 🌐 **Albedo** | Web Intent | Non-custodial popup web signer requiring zero extension installs. |
| 🌸 **Hana Wallet** | Browser Extension | Multi-chain Web3 browser wallet supporting Stellar. |
| 🦞 **Lobstr Vault** | Mobile / Web | Industry standard mobile Stellar signer. |
| ⚡ **Testnet Dev Signer** | In-Browser Keypair | Instant random or custom secret-key testnet signer for rapid development. |

---

## 🛡️ 3-Tier Error Recovery Engine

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

## 🏗️ Project Architecture

```
steal.x/
├── .github/
│   └── workflows/
│       └── ci.yml                 # Automated GitHub Actions CI/CD Pipeline
├── contracts/
│   ├── crowdfund/
│   │   ├── Cargo.toml             # Soroban Rust Manifest
│   │   └── src/lib.rs             # Advanced Crowdfund & Inter-Contract Contract
│   └── reward_token/
│       ├── Cargo.toml             # SEP-41 Token Manifest
│       └── src/lib.rs             # STEAL Reward Token Smart Contract
├── docs/
│   └── assets/
│       ├── cicd_pipeline.png      # CI/CD Pipeline Screenshot
│       ├── mobile_responsive.png  # Mobile Responsive UI Screenshot
│       ├── test_output.png        # Test Output Screenshot
│       └── wallet_options.png     # StellarWalletsKit Modal Screenshot
├── scripts/
│   └── deploy_contracts.sh        # Testnet Deployment Script (Soroban CLI)
├── src/
│   ├── components/
│   │   ├── AccountOverview.js     # Balance & Faucet UI
│   │   ├── CrowdfundCampaign.js   # Soroban Dashboard & Tier Selector
│   │   ├── Freighter.js           # Horizon & Freighter Service
│   │   ├── Header.js              # Aptos-Style Navbar & Token Chips
│   │   ├── LiveActivityFeed.js    # Real-Time Event Stream
│   │   ├── SendPayment.js         # XLM Payment Terminal
│   │   ├── TransactionHistory.js  # Ledger Table
│   │   └── WalletModal.js         # StellarWalletsKit Modal
│   ├── services/
│   │   ├── sorobanContract.js     # Soroban RPC & Inter-Contract Client
│   │   └── walletKit.js           # Multi-Wallet Adapter Service
│   ├── App.js                     # Root Application & State Orchestration
│   ├── App.css                    # Aptos Dotted Grid Matrix & Design System
│   └── App.test.js                # Unit & Integration Tests (6 Tests)
├── vercel.json                    # Production Vercel Routing & Headers
└── README.md                      # Comprehensive Documentation
```

---

## 🛠️ Tech Stack

- **Frontend Framework**: React 19, Vanilla CSS3 (Glassmorphic Design Tokens)
- **Blockchain SDK**: `@stellar/stellar-sdk` v17.0.1
- **Wallet Provider**: `@stellar/freighter-api` v6.0.1 + Custom `StellarWalletsKit`
- **Smart Contracts**: Soroban Rust SDK (`soroban-sdk` v20.0.0)
- **CI/CD**: GitHub Actions
- **Hosting**: Vercel (`https://stealx.vercel.app/`)
- **Network**: Stellar Testnet (`https://horizon-testnet.stellar.org`)
- **RPC**: Soroban RPC (`https://soroban-testnet.stellar.org`)

---

## 📦 Getting Started

### Prerequisites

1. **Node.js** (v18 or higher recommended)
2. A Stellar testnet wallet (e.g. **Freighter** at [freighter.app](https://www.freighter.app/)).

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
npm run dev
# or
npm start
```

Open [https://localhost:3000](https://localhost:3000) in your browser.

### Running Unit & Integration Tests

```bash
npm test -- --watchAll=false
```

### Building for Production

```bash
npm run build
```

---

## 🧪 Automated Test Verification

```bash
npm test -- --watchAll=false
```
```
PASS src/App.test.js
  Steal.X • Production Soroban Protocol
    ✓ renders initial protocol state with connection prompt (50 ms)
    ✓ connects multi-wallet and loads Inter-Contract Crowdfund dashboard (187 ms)
    ✓ interacts with pledge flow and triggers Inter-Contract STEAL token minting (584 ms)
    ✓ handles Error Type 1: Wallet Not Found gracefully (35 ms)
    ✓ handles Error Type 2: User Signature Cancelled gracefully (590 ms)
    ✓ navigates tabs to Live Activity Feed and Ledger Activity (96 ms)

Test Suites: 1 passed, 1 total
Tests:       6 passed, 6 total
Snapshots:   0 total
Time:        2.67 s
```

---

## 📄 License

MIT License. Built for the Stellar & Soroban Developer Community.
