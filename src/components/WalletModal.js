import React, { useState } from "react";
import { SUPPORTED_WALLETS, WALLET_TYPES } from "../services/walletKit";

const WalletModal = ({
  isOpen,
  onClose,
  onSelectWallet,
  connectingWalletId
}) => {
  const [devSecret, setDevSecret] = useState("");
  const [showDevInput, setShowDevInput] = useState(false);

  if (!isOpen) return null;

  const handleWalletClick = (wallet) => {
    if (wallet.id === WALLET_TYPES.DEV_KEYPAIR) {
      if (!showDevInput) {
        setShowDevInput(true);
        return;
      }
      onSelectWallet(wallet.id, devSecret.trim());
    } else {
      onSelectWallet(wallet.id);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content glass-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="card-badge">StellarWalletsKit</span>
            <h3>Connect Stellar Wallet</h3>
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <p className="modal-subtext">
          Select your preferred Stellar & Soroban wallet to interact with testnet contracts.
        </p>

        <div className="wallet-grid">
          {SUPPORTED_WALLETS.map((w) => {
            const isConnecting = connectingWalletId === w.id;
            return (
              <div
                key={w.id}
                className={`wallet-option-card ${isConnecting ? "connecting" : ""}`}
                onClick={() => handleWalletClick(w)}
              >
                <div className="wallet-icon-col">
                  <span className="wallet-emoji-icon">{w.icon}</span>
                </div>
                <div className="wallet-info-col">
                  <div className="wallet-name-row">
                    <strong>{w.name}</strong>
                    <span className="wallet-type-badge">{w.type}</span>
                  </div>
                  <p className="wallet-desc">{w.description}</p>
                </div>
                <div className="wallet-action-col">
                  {isConnecting ? (
                    <span className="spinner"></span>
                  ) : (
                    <span className="arrow-icon">→</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {showDevInput && (
          <div className="dev-signer-box">
            <label className="dev-label">Custom Secret Key (Optional - leave empty for auto-generated test keypair):</label>
            <div className="dev-input-row">
              <input
                type="text"
                className="input-field mono-input"
                placeholder="S..."
                value={devSecret}
                onChange={(e) => setDevSecret(e.target.value)}
              />
              <button
                className="btn btn-primary"
                onClick={() => onSelectWallet(WALLET_TYPES.DEV_KEYPAIR, devSecret.trim())}
              >
                Connect Dev Key
              </button>
            </div>
          </div>
        )}

        <div className="modal-footer-note">
          <span>🔒 Non-custodial connection. Your private keys never leave your device.</span>
        </div>
      </div>
    </div>
  );
};

export default WalletModal;
