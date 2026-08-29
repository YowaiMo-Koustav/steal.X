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
        <section className="hero-section">
          <div className="hero-badge black-badge">
            <span className="sparkle">🥋</span> Level 3 – Black Belt Production Stellar dApp
          </div>
          <h1 className="hero-heading">
            Advanced Soroban Smart Contracts, <span className="gradient-text">Inter-Contract Calls & CI/CD</span>
          </h1>
          <p className="hero-subtext">
            Production-grade non-custodial Stellar dApp featuring multi-wallet adapters, inter-contract SEP-41 token reward minting, live Soroban event synchronization, and automated CI/CD pipelines.
          </p>
        </section>

        {/* Level 3 Milestones Tracker */}
        <section className="milestones-bar glass-card">
          <div className="milestone-item">
            <span className={`milestone-icon ${connected ? "done" : "pending"}`}>
              {connected ? "✓" : "1"}
            </span>
            <div className="milestone-text">
              <strong>StellarWalletsKit</strong>
              <span>{connected ? `${walletName} Connected` : "Multi-Wallet Ready"}</span>
            </div>
          </div>

          <div className="milestone-divider"></div>

          <div className="milestone-item">
            <span className="milestone-icon done">✓</span>
            <div className="milestone-text">
              <strong>Inter-Contract Calls</strong>
              <span>Crowdfund ➔ STEAL Token</span>
            </div>
          </div>

          <div className="milestone-divider"></div>

          <div className="milestone-item">
            <span className={`milestone-icon ${connected ? "ready" : "pending"}`}>3</span>
            <div className="milestone-text">
              <strong>Tiered Rewards</strong>
              <span>10x STEAL Governance Mint</span>
            </div>
          </div>

          <div className="milestone-divider"></div>

          <div className="milestone-item">
            <span className="milestone-icon done">✓</span>
            <div className="milestone-text">
              <strong>CI/CD & Live Demo</strong>
              <span>GitHub Actions & Vercel</span>
            </div>
          </div>
        </section>

        {/* Not Connected Prompt */}
        {!connected ? (
          <section className="connect-prompt glass-card">
            <div className="prompt-content">
              <div className="prompt-icon">🌐</div>
              <h2>Connect with StellarWalletsKit</h2>
              <p>
                Connect Freighter, xBull, Albedo, Hana, Lobstr, or an instant Dev Signer to trigger Soroban smart contracts and receive minted <strong>STEAL</strong> governance tokens.
              </p>
              <button
                className="btn btn-primary btn-large"
                onClick={() => setWalletModalOpen(true)}
              >
                Choose & Connect Wallet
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
                🚀 Soroban Crowdfund & Rewards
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
                📊 Account & Faucet
              </button>
              <button
                className={`tab-btn ${activeTab === "send" ? "active" : ""}`}
                onClick={() => setActiveTab("send")}
              >
                💸 Send XLM Payment
              </button>
              <button
                className={`tab-btn ${activeTab === "history" ? "active" : ""}`}
                onClick={() => setActiveTab("history")}
              >
                📜 Ledger Activity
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
        <p>Steal.X • Level 3 – Black Belt Production Stellar & Soroban dApp • Stellar Testnet</p>
      </footer>
    </div>
  );
}

export default App;
