import React from "react";

const Header = ({
  connected,
  publicKey,
  balance,
  walletName,
  network,
  onOpenWalletModal,
  onDisconnect,
  errorMessage,
  onClearError
}) => {
  return (
    <header className="header-container">
      <div className="header-nav-wrap">
        <div className="header-logo">
          <div className="logo-glow-orb"></div>
          <span className="logo-icon">✦</span>
          <div className="logo-text-group">
            <span className="logo-title">Steal<span className="logo-accent">.X</span></span>
            <span className="protocol-sub">Soroban Protocol</span>
          </div>
          <div className="network-indicator-pill">
            <span className="status-dot online"></span>
            <span className="network-name">{network || "TESTNET"}</span>
          </div>
        </div>

        <div className="header-actions">
          {connected && publicKey ? (
            <div className="wallet-details">
              <div className="wallet-brand-badge">
                <span className="wallet-icon-tiny">⚡</span>
                <span className="wallet-name">{walletName || "Wallet"}</span>
              </div>
              <div className="detail-item balance-chip">
                <span className="chip-label">Balance</span>
                <span className="chip-value">{balance} <span className="currency-unit">XLM</span></span>
              </div>
              <div className="detail-item key-chip" title={publicKey}>
                <span className="chip-value mono">
                  {`${publicKey.slice(0, 4)}...${publicKey.slice(-4)}`}
                </span>
              </div>
              <button
                className="btn btn-disconnect"
                onClick={onDisconnect}
                title="Disconnect wallet"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button
              className="btn btn-primary connect-btn"
              onClick={onOpenWalletModal}
            >
              <span className="btn-sparkle">✦</span> Connect Wallet
            </button>
          )}
        </div>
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