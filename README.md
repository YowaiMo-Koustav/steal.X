# Steal.X • Stellar dApp (Level 1 – White Belt)

> A modern, non-custodial Stellar decentralized application (dApp) built on **Stellar Testnet** using React 19, `@stellar/freighter-api`, and `@stellar/stellar-sdk` v17.

---

## 🥋 Level 1 – White Belt Checklist

- [x] **Connect a Stellar Wallet**: Non-custodial connection to Freighter browser wallet with automatic address detection and connection state management.
- [x] **Fund Your Wallet**: 1-click **Testnet Friendbot Faucet** integration directly inside the dApp to fund connected accounts with **10,000 Testnet XLM**.
- [x] **Display Balances Correctly**: Real-time balance queries via Stellar Horizon Testnet (`https://horizon-testnet.stellar.org`) with manual and automatic balance refresh.
- [x] **Send an XLM Transaction on Testnet**: Full payment flow with destination address validation, amount formatting, optional memo text (up to 28 characters), base fee calculation (100 stroops), Freighter transaction signing, Horizon submission, and direct **Stellar Expert Testnet Explorer** transaction receipt links.
- [x] **Ship a Real, Deployed Application**: Clean production build, automated unit tests, and GitHub repository readiness.

---

## 🚀 Key Features

1. **Freighter Wallet Integration (`@stellar/freighter-api`)**:
   - Seamless authorization detection (`checkConnection`).
   - Public key extraction (`retrievePublicKey`).
   - Non-custodial transaction signing (`signTransaction`) preserving private key security on the user's device.

2. **Stellar Horizon & SDK (`@stellar/stellar-sdk`)**:
   - Horizon Testnet server communication.
   - Account existence checks & native balance parsing.
   - Dynamic operation selection: `Operation.payment` for existing accounts and `Operation.createAccount` for new testnet destinations.
   - Transaction fee configuration (`BASE_FEE`) and memo attachment (`Memo.text`).

3. **User Experience & Design**:
   - Modern dark-theme glassmorphism with ambient glowing gradients.
   - Live Level 1 Milestone Progress Tracker (1 &rarr; 2 &rarr; 3 &rarr; 4).
   - Real-time destination validation for 56-character Ed25519 addresses.
   - Quick-fill testnet destination addresses for instant testing.
   - Real-time testnet ledger activity history with direct links to [Stellar Expert](https://stellar.expert/explorer/testnet).

---

## 🛠️ Tech Stack

- **Frontend**: React 19, Vanilla CSS3 (Glassmorphic Design Tokens)
- **Blockchain SDK**: `@stellar/stellar-sdk` v17.0.1
- **Wallet Provider**: `@stellar/freighter-api` v6.0.1
- **Network**: Stellar Testnet (`https://horizon-testnet.stellar.org`)
- **Faucet**: Stellar Friendbot (`https://friendbot.stellar.org`)
- **Explorer**: Stellar Expert Testnet

---

## 📦 Getting Started

### Prerequisites

1. **Node.js** (v18 or higher recommended)
2. **Freighter Wallet Extension** installed on your browser ([freighter.app](https://www.freighter.app/)).
   - In Freighter settings, switch network to **TESTNET**.

### Installation

```bash
# Clone repository
git clone https://github.com/<your-username>/steal.x.git
cd steal.x

# Install dependencies
npm install
```

### Running Locally

```bash
# Starts development server with HTTPS (required for Web3 wallet extensions)
npm start
```

Open [https://localhost:3000](https://localhost:3000) in your browser.

### Running Tests

```bash
# Run unit test suite
npm test -- --watchAll=false
```

### Building for Production

```bash
# Generate optimized production bundle
npm run build
```

---

## 📖 How to Test Level 1 Flows

1. **Connect**: Click **"Connect Freighter Wallet"** in the top navigation or hero section. Approve the permission prompt in Freighter.
2. **Fund**: If your account has 0 XLM, click **"Fund 10,000 XLM"** in the **Account & Faucet** tab to receive testnet funds via Friendbot.
3. **Verify Balance**: Notice your live XLM balance update on screen. Click **"Refresh"** at any time to query Horizon.
4. **Send Payment**:
   - Navigate to the **"Send XLM Payment"** tab.
   - Enter a destination Stellar testnet address (or click a **"Quick test recipient"** chip).
   - Enter an amount (e.g. `10`) and optional memo (e.g. `Hello Stellar`).
   - Click **"Sign & Send with Freighter"**.
   - Approve the transaction popup in your Freighter extension.
5. **View on Explorer**: Once submitted, click the **"View on Stellar Expert"** button on the receipt to inspect the transaction on the public ledger.

---

## 📄 License

MIT License. Built for the Stellar Developer Community.
