import React from "react";

const Header = ({
  connected,
  publicKey,
  balance,
  network,
  loading,
  onConnect,
  onDisconnect,
  errorMessage,
  onClearError
}) => {
  return (
    <header className="header-container">
      <div className="header-logo">
        <span className="logo-icon">✦</span>
        <div className="logo-text-group">
          <span className="logo-title">Steal<span className="logo-accent">.X</span></span>
          <span className="level-tag">Level 1 • White Belt</span>
        </div>
        <span className="badge-network">{network || "TESTNET"}</span>
      </div>

      <div className="header-actions">
        {connected && publicKey ? (
          <div className="wallet-details">
            <div className="detail-item balance-chip">
              <span className="chip-label">Balance</span>
              <span className="chip-value">{balance} XLM</span>
            </div>
            <div className="detail-item key-chip" title={publicKey}>
              <span className="status-dot online"></span>
              <span className="chip-value">
                {`${publicKey.slice(0, 4)}...${publicKey.slice(-4)}`}
              </span>
            </div>
            <button
              className="btn btn-secondary disconnect-btn"
              onClick={onDisconnect}
              title="Disconnect wallet"
            >
              Disconnect
            </button>
          </div>
        ) : (
          <button
            className={`btn btn-primary connect-btn ${loading ? "loading" : ""}`}
            onClick={onConnect}
            disabled={loading}
          >
            {loading ? (
              <span className="spinner-wrap">
                <span className="spinner"></span> Connecting Freighter...
              </span>
            ) : (
              "Connect Freighter Wallet"
            )}
          </button>
        )}
      </div>

      {errorMessage && (
        <div className="error-banner">
          <span>⚠️ {errorMessage}</span>
          <button onClick={onClearError} className="close-err">×</button>
        </div>
      )}
    </header>
  );
};

export default Header;