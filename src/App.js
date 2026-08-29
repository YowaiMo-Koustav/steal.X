import React, { useState, useEffect, useCallback } from "react";
import "./App.css";
import Header from "./components/Header";
import AccountOverview from "./components/AccountOverview";
import SendPayment from "./components/SendPayment";
import TransactionHistory from "./components/TransactionHistory";
import CrowdfundCampaign from "./components/CrowdfundCampaign";
import LiveActivityFeed from "./components/LiveActivityFeed";
import WalletModal from "./components/WalletModal";
import { walletKit, ERROR_CODES } from "./services/walletKit";
import { getBalance } from "./components/Freighter";

function App() {
  const [connected, setConnected] = useState(false);
  const [publicKey, setPublicKey] = useState("");
  const [walletName, setWalletName] = useState("");
  const [balance, setBalance] = useState("0.00");
  const [accountExists, setAccountExists] = useState(false);
  const [loadingBalance, setLoadingBalance] = useState(false);
  const network = "TESTNET";
  const [errorMessage, setErrorMessage] = useState("");
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [connectingWalletId, setConnectingWalletId] = useState(null);
  const [activeTab, setActiveTab] = useState("crowdfund"); // 'crowdfund' | 'events' | 'overview' | 'send' | 'history'
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchAccountBalance = useCallback(async (keyToFetch) => {
    const key = keyToFetch || publicKey;
    if (!key) return;
    setLoadingBalance(true);
    try {
      const { balance: bal, accountExists: exists } = await getBalance(key);
      setBalance(Number(bal).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 }));
      setAccountExists(exists);
    } catch (err) {
      console.error("Balance fetch error:", err);
    } finally {
      setLoadingBalance(false);
    }
  }, [publicKey]);

  const handleConnectWallet = async (walletId, customSecret) => {
    setConnectingWalletId(walletId);
    setErrorMessage("");
    try {
      const connResult = await walletKit.connect(walletId, customSecret);
      setPublicKey(connResult.publicKey);
      setWalletName(connResult.name);
      setConnected(true);
      setWalletModalOpen(false);
      await fetchAccountBalance(connResult.publicKey);
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      console.error("Wallet connection error:", err);
      if (err.code === ERROR_CODES.WALLET_NOT_FOUND) {
        setErrorMessage(`Wallet not found. Please install ${err.wallet || "the extension"} and reload.`);
      } else if (err.code === ERROR_CODES.USER_REJECTED) {
        setErrorMessage("Connection request was rejected by the user.");
      } else {
        setErrorMessage(err.message || "Failed to connect wallet.");
      }
    } finally {
      setConnectingWalletId(null);
    }
  };

  const handleDisconnect = () => {
    walletKit.disconnect();
    setConnected(false);
    setPublicKey("");
    setWalletName("");
    setBalance("0.00");
    setAccountExists(false);
    setErrorMessage("");
  };

  const handleRefreshAll = async () => {
    if (publicKey) {
      await fetchAccountBalance(publicKey);
      setRefreshTrigger((prev) => prev + 1);
    }
  };

  useEffect(() => {
    if (connected && publicKey) {
      fetchAccountBalance(publicKey);
    }
  }, [connected, publicKey, fetchAccountBalance]);

  return (
    <div className="App">
      {/* Aptos-inspired ambient grid matrix & glowing background lights */}
      <div className="grid-matrix-bg"></div>
      <div className="ambient-background">
        <div className="ambient-orb orb-1"></div>
        <div className="ambient-orb orb-2"></div>
        <div className="ambient-orb orb-3"></div>
      </div>

      <Header
        connected={connected}
        publicKey={publicKey}
        balance={balance}
        walletName={walletName}
        network={network}
        onOpenWalletModal={() => setWalletModalOpen(true)}
        onDisconnect={handleDisconnect}
        errorMessage={errorMessage}
        onClearError={() => setErrorMessage("")}
      />

      <WalletModal
        isOpen={walletModalOpen}
        onClose={() => setWalletModalOpen(false)}
        onSelectWallet={handleConnectWallet}
        connectingWalletId={connectingWalletId}
      />

      <main className="main-content">
        {/* Protocol Hero Section */}
        <section className="hero-section">
          <div className="protocol-status-badge">
            <span className="pulsing-beacon"></span>
            <span className="badge-text">Protocol Live on Stellar Testnet</span>
          </div>

          <h1 className="hero-heading">
            Decentralized Funding & <span className="gradient-text">Governance Vaults</span> on Soroban
          </h1>
          <p className="hero-subtext">
            Non-custodial multi-wallet liquidity protocol with automated cross-contract SEP-41 token distributions, real-time ledger settlement, and verifiable event streams.
          </p>

          {/* Protocol Metric Pills */}
          <div className="hero-stats-ticker">
            <div className="stat-pill">
              <span className="stat-dot"></span>
              <span className="stat-label">Smart Contracts</span>
              <strong>Soroban Rust</strong>
            </div>
            <div className="stat-pill">
              <span className="stat-dot cyan"></span>
              <span className="stat-label">Governance Token</span>
              <strong>SEP-41 STEAL</strong>
            </div>
            <div className="stat-pill">
              <span className="stat-dot green"></span>
              <span className="stat-label">Settlement</span>
              <strong>~5s Finality</strong>
            </div>
            <div className="stat-pill">
              <span className="stat-dot purple"></span>
              <span className="stat-label">Security</span>
              <strong>Non-Custodial</strong>
            </div>
          </div>
        </section>

        {/* Feature Highlights Banner */}
        <section className="protocol-features-bar glass-card">
          <div className="feature-item">
            <div className="feature-icon-wrap">
              <span className="feature-icon">🌐</span>
            </div>
            <div className="feature-text">
              <strong>StellarWalletsKit</strong>
              <span>{connected ? `${walletName} Active` : "Universal Multi-Wallet"}</span>
            </div>
          </div>

          <div className="feature-divider"></div>

          <div className="feature-item">
            <div className="feature-icon-wrap">
              <span className="feature-icon">⚡</span>
            </div>
            <div className="feature-text">
              <strong>Cross-Contract Calls</strong>
              <span>Crowdfund ➔ Token Mint</span>
            </div>
          </div>

          <div className="feature-divider"></div>

          <div className="feature-item">
            <div className="feature-icon-wrap">
              <span className="feature-icon">🏆</span>
            </div>
            <div className="feature-text">
              <strong>Tiered Governance</strong>
              <span>10x Reward Multiplier</span>
            </div>
          </div>

          <div className="feature-divider"></div>

          <div className="feature-item">
            <div className="feature-icon-wrap">
              <span className="feature-icon">📡</span>
            </div>
            <div className="feature-text">
              <strong>RPC Event Stream</strong>
              <span>Real-Time State Sync</span>
            </div>
          </div>
        </section>

        {/* Not Connected Prompt */}
        {!connected ? (
          <section className="connect-prompt glass-card">
            <div className="prompt-glow-halo"></div>
            <div className="prompt-content">
              <div className="prompt-icon">✦</div>
              <h2>Connect Your Web3 Wallet</h2>
              <p>
                Connect Freighter, xBull, Albedo, Hana, Lobstr, or an instant in-browser Dev Signer to interact with Soroban smart contracts and receive minted <strong>STEAL</strong> governance tokens.
              </p>
              <button
                className="btn btn-primary btn-large"
                onClick={() => setWalletModalOpen(true)}
              >
                <span className="btn-sparkle">✦</span> Connect Stellar Wallet
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Tab Navigation */}
            <div className="tab-navigation">
              <button
                className={`tab-btn ${activeTab === "crowdfund" ? "active" : ""}`}
                onClick={() => setActiveTab("crowdfund")}
              >
                🚀 Grant Vault & Rewards
              </button>
              <button
                className={`tab-btn ${activeTab === "events" ? "active" : ""}`}
                onClick={() => setActiveTab("events")}
              >
                📡 Live Activity Feed
              </button>
              <button
                className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
                onClick={() => setActiveTab("overview")}
              >
                📊 Vault Account & Faucet
              </button>
              <button
                className={`tab-btn ${activeTab === "send" ? "active" : ""}`}
                onClick={() => setActiveTab("send")}
              >
                💸 Payment Terminal
              </button>
              <button
                className={`tab-btn ${activeTab === "history" ? "active" : ""}`}
                onClick={() => setActiveTab("history")}
              >
                📜 Ledger Explorer
              </button>
            </div>

            {/* Tab Panels */}
            <div className="tab-panel-container">
              {activeTab === "crowdfund" && (
                <CrowdfundCampaign
                  publicKey={publicKey}
                  balance={balance}
                  onBalanceRefresh={handleRefreshAll}
                />
              )}

              {activeTab === "events" && (
                <LiveActivityFeed />
              )}

              {activeTab === "overview" && (
                <AccountOverview
                  publicKey={publicKey}
                  balance={balance}
                  accountExists={accountExists}
                  onRefresh={handleRefreshAll}
                  loadingBalance={loadingBalance}
                />
              )}

              {activeTab === "send" && (
                <SendPayment
                  senderPublicKey={publicKey}
                  balance={balance}
                  onPaymentSuccess={handleRefreshAll}
                />
              )}

              {activeTab === "history" && (
                <TransactionHistory
                  publicKey={publicKey}
                  refreshTrigger={refreshTrigger}
                />
              )}
            </div>
          </>
        )}
      </main>

      <footer className="footer">
        <div className="footer-content-wrap">
          <div className="footer-brand">
            <span className="logo-title">Steal<span className="logo-accent">.X</span></span>
            <p>Decentralized Community Grant Pool & Governance Protocol • Stellar Testnet</p>
          </div>
          <div className="footer-links">
            <a href="https://stellar.expert/explorer/testnet" target="_blank" rel="noreferrer">Stellar Expert ↗</a>
            <a href="https://soroban-testnet.stellar.org" target="_blank" rel="noreferrer">Soroban RPC ↗</a>
            <a href="https://github.com/YowaiMo-Koustav/steal.X" target="_blank" rel="noreferrer">GitHub ↗</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
