import React, { useState } from "react";
import { fundWithFriendbot } from "./Freighter";

const AccountOverview = ({
  publicKey,
  balance,
  accountExists,
  onRefresh,
  loadingBalance
}) => {
  const [funding, setFunding] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fundMessage, setFundMessage] = useState(null);

  const copyToClipboard = () => {
    if (!publicKey) return;
    navigator.clipboard.writeText(publicKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFund = async () => {
    if (!publicKey) return;
    setFunding(true);
    setFundMessage(null);
    try {
      await fundWithFriendbot(publicKey);
      setFundMessage({ type: "success", text: "Successfully funded 10,000 Testnet XLM via Friendbot!" });
      await onRefresh();
    } catch (err) {
      console.error("Friendbot funding error:", err);
      setFundMessage({
        type: "error",
        text: err.message || "Failed to fund wallet with Friendbot."
      });
    } finally {
      setFunding(false);
    }
  };

  return (
    <div className="account-overview-container glass-card">
      <div className="card-header-flex">
        <div className="card-title-group">
          <span className="card-badge">Level 1 • Wallet & Balances</span>
          <h2>Account Details</h2>
        </div>
        <div className="status-indicators">
          {accountExists ? (
            <span className="badge badge-success">● Active On Testnet</span>
          ) : (
            <span className="badge badge-warning">⚠ Not Funded Yet</span>
          )}
        </div>
      </div>

      <div className="account-details-grid">
        <div className="detail-box">
          <span className="detail-label">Public Key (Address)</span>
          <div className="address-copy-row">
            <span className="full-address" title={publicKey}>
              {publicKey ? `${publicKey.slice(0, 10)}...${publicKey.slice(-10)}` : "Not connected"}
            </span>
            {publicKey && (
              <div className="address-actions">
                <button
                  className="icon-button"
                  onClick={copyToClipboard}
                  title="Copy address"
                >
                  {copied ? "✓ Copied" : "📋 Copy"}
                </button>
                <a
                  href={`https://stellar.expert/explorer/testnet/account/${publicKey}`}
                  target="_blank"
                  rel="noreferrer"
                  className="icon-button external-link"
                  title="View on Stellar Expert Explorer"
                >
                  ↗ Explorer
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="detail-box balance-box">
          <div className="balance-header-row">
            <span className="detail-label">Native XLM Balance</span>
            <button
              className={`refresh-button ${loadingBalance ? "rotating" : ""}`}
              onClick={onRefresh}
              disabled={loadingBalance}
              title="Refresh Balance"
            >
              🔄 {loadingBalance ? "Refreshing..." : "Refresh"}
            </button>
          </div>
          <div className="balance-display">
            <span className="balance-amount">{balance}</span>
            <span className="balance-unit">XLM</span>
          </div>
          <span className="network-note">Stellar Horizon Testnet</span>
        </div>
      </div>

      <div className="friendbot-banner">
        <div className="friendbot-info">
          <div className="faucet-icon">🚰</div>
          <div>
            <h4>Testnet Friendbot Faucet</h4>
            <p>Need test funds? Instantly receive 10,000 testnet XLM directly into your connected wallet.</p>
          </div>
        </div>
        <button
          className={`btn btn-faucet ${funding ? "loading" : ""}`}
          onClick={handleFund}
          disabled={funding || !publicKey}
        >
          {funding ? (
            <span className="spinner-wrap">
              <span className="spinner"></span> Funding 10,000 XLM...
            </span>
          ) : (
            "Fund 10,000 XLM"
          )}
        </button>
      </div>

      {fundMessage && (
        <div className={`alert-banner ${fundMessage.type === "success" ? "alert-success" : "alert-error"}`}>
          <span>{fundMessage.type === "success" ? "✨" : "⚠️"} {fundMessage.text}</span>
          <button onClick={() => setFundMessage(null)} className="close-alert">×</button>
        </div>
      )}
    </div>
  );
};

export default AccountOverview;
