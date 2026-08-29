import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import Header from './components/Header';
import AccountOverview from './components/AccountOverview';
import SendPayment from './components/SendPayment';
import TransactionHistory from './components/TransactionHistory';
import {
  checkConnection,
  retrievePublicKey,
  getBalance,
  getNetworkInfo
} from './components/Freighter';

function App() {
  const [connected, setConnected] = useState(false);
  const [publicKey, setPublicKey] = useState('');
  const [balance, setBalance] = useState('0.00');
  const [accountExists, setAccountExists] = useState(false);
  const [network, setNetwork] = useState('TESTNET');
  const [loadingConnect, setLoadingConnect] = useState(false);
  const [loadingBalance, setLoadingBalance] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'send' | 'history'
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchAccountBalance = useCallback(async (keyToFetch) => {
    const key = keyToFetch || publicKey;
    if (!key) return;
    setLoadingBalance(true);
    try {
      const { balance: bal, accountExists: exists } = await getBalance(key);
      setBalance(Number(bal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }));
      setAccountExists(exists);
    } catch (err) {
      console.error('Balance fetch error:', err);
    } finally {
      setLoadingBalance(false);
    }
  }, [publicKey]);

  const handleConnect = async () => {
    setLoadingConnect(true);
    setErrorMessage('');
    try {
      const allowed = await checkConnection();
      if (!allowed) {
        setErrorMessage('Freighter wallet extension not found or permission was denied. Please ensure Freighter is installed and unlocked.');
        setLoadingConnect(false);
        return;
      }

      const key = await retrievePublicKey();
      if (!key) {
        setErrorMessage('Could not retrieve public key from Freighter.');
        setLoadingConnect(false);
        return;
      }

      const netInfo = await getNetworkInfo();
      if (netInfo?.network) {
        setNetwork(netInfo.network);
      }

      setPublicKey(key);
      setConnected(true);
      await fetchAccountBalance(key);
      setRefreshTrigger((prev) => prev + 1);
    } catch (err) {
      console.error('Connection error:', err);
      setErrorMessage(err.message || 'Failed to connect Freighter wallet.');
    } finally {
      setLoadingConnect(false);
    }
  };

  const handleDisconnect = () => {
    setConnected(false);
    setPublicKey('');
    setBalance('0.00');
    setAccountExists(false);
    setErrorMessage('');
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
        network={network}
        loading={loadingConnect}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
        errorMessage={errorMessage}
        onClearError={() => setErrorMessage('')}
      />

      <main className="main-content">
        <section className="hero-section">
          <div className="hero-badge">
            <span className="sparkle">🥋</span> Level 1 – White Belt Stellar dApp
          </div>
          <h1 className="hero-heading">
            Master Stellar Core: <span className="gradient-text">Wallets, Balances & Transactions</span>
          </h1>
          <p className="hero-subtext">
            Build and test non-custodial Stellar applications using the Freighter browser extension, Friendbot faucet, and live Horizon testnet payments.
          </p>
        </section>

        {/* Level 1 Milestones Tracker */}
        <section className="milestones-bar glass-card">
          <div className="milestone-item">
            <span className={`milestone-icon ${connected ? 'done' : 'pending'}`}>
              {connected ? '✓' : '1'}
            </span>
            <div className="milestone-text">
              <strong>Connect Wallet</strong>
              <span>{connected ? 'Freighter Connected' : 'Waiting for connection'}</span>
            </div>
          </div>

          <div className="milestone-divider"></div>

          <div className="milestone-item">
            <span className={`milestone-icon ${accountExists && parseFloat(balance) > 0 ? 'done' : 'pending'}`}>
              {accountExists && parseFloat(balance) > 0 ? '✓' : '2'}
            </span>
            <div className="milestone-text">
              <strong>Fund Account</strong>
              <span>{parseFloat(balance) > 0 ? `${balance} XLM Available` : 'Fund via Friendbot'}</span>
            </div>
          </div>

          <div className="milestone-divider"></div>

          <div className="milestone-item">
            <span className={`milestone-icon ${accountExists ? 'done' : 'pending'}`}>
              {accountExists ? '✓' : '3'}
            </span>
            <div className="milestone-text">
              <strong>Display Balance</strong>
              <span>Live Horizon Testnet Query</span>
            </div>
          </div>

          <div className="milestone-divider"></div>

          <div className="milestone-item">
            <span className="milestone-icon ready">4</span>
            <div className="milestone-text">
              <strong>Send Payment</strong>
              <span>Sign & Submit via Freighter</span>
            </div>
          </div>
        </section>

        {/* Not Connected State Banner */}
        {!connected ? (
          <section className="connect-prompt glass-card">
            <div className="prompt-content">
              <div className="prompt-icon">🚀</div>
              <h2>Get Started with Freighter</h2>
              <p>
                To complete Level 1 tasks, connect your Freighter browser wallet on Stellar Testnet. If you don't have Freighter installed, get it from{' '}
                <a href="https://www.freighter.app/" target="_blank" rel="noreferrer" className="inline-link">
                  freighter.app
                </a>.
              </p>
              <button
                className={`btn btn-primary btn-large ${loadingConnect ? 'loading' : ''}`}
                onClick={handleConnect}
                disabled={loadingConnect}
              >
                {loadingConnect ? (
                  <span className="spinner-wrap">
                    <span className="spinner"></span> Connecting...
                  </span>
                ) : (
                  'Connect Freighter Wallet'
                )}
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Tab Navigation */}
            <div className="tab-navigation">
              <button
                className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                📊 Account & Faucet
              </button>
              <button
                className={`tab-btn ${activeTab === 'send' ? 'active' : ''}`}
                onClick={() => setActiveTab('send')}
              >
                💸 Send XLM Payment
              </button>
              <button
                className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`}
                onClick={() => setActiveTab('history')}
              >
                📜 Ledger Activity
              </button>
            </div>

            {/* Tab Panels */}
            <div className="tab-panel-container">
              {activeTab === 'overview' && (
                <AccountOverview
                  publicKey={publicKey}
                  balance={balance}
                  accountExists={accountExists}
                  onRefresh={handleRefreshAll}
                  loadingBalance={loadingBalance}
                />
              )}

              {activeTab === 'send' && (
                <SendPayment
                  senderPublicKey={publicKey}
                  balance={balance}
                  onPaymentSuccess={handleRefreshAll}
                />
              )}

              {activeTab === 'history' && (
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
        <p>Steal.X • Level 1 – White Belt Stellar dApp • Testnet Edition</p>
      </footer>
    </div>
  );
}

export default App;
