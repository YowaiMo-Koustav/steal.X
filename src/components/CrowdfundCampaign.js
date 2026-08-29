import React, { useState, useEffect, useCallback } from "react";
import {
  getCampaignDetails,
  pledgeToCampaign,
  SOROBAN_CONTRACT_ID,
  subscribeContractEvents
} from "../services/sorobanContract";
import { ERROR_CODES, walletKit } from "../services/walletKit";
import { fundWithFriendbot } from "./Freighter";

const PRESET_AMOUNTS = [10, 50, 100, 250];

const CrowdfundCampaign = ({
  publicKey,
  balance,
  onBalanceRefresh
}) => {
  const [campaign, setCampaign] = useState(null);
  const [loadingCampaign, setLoadingCampaign] = useState(true);
  const [amount, setAmount] = useState("50");
  const [note, setNote] = useState("");
  const [txStep, setTxStep] = useState(null); // 'simulating' | 'signing' | 'submitting' | 'confirmed' | null
  const [stepMessage, setStepMessage] = useState("");
  const [errorDetails, setErrorDetails] = useState(null);
  const [lastTxReceipt, setLastTxReceipt] = useState(null);
  const [fundingFaucet, setFundingFaucet] = useState(false);

  const fetchCampaign = useCallback(async () => {
    try {
      const data = await getCampaignDetails();
      setCampaign(data);
    } catch (e) {
      console.error("Error loading campaign:", e);
    } finally {
      setLoadingCampaign(false);
    }
  }, []);

  useEffect(() => {
    fetchCampaign();
    // Subscribe to real-time events to auto-sync campaign progress
    const unsubscribe = subscribeContractEvents(() => {
      fetchCampaign();
    });
    return () => unsubscribe();
  }, [fetchCampaign]);

  const handlePledge = async (e) => {
    if (e) e.preventDefault();
    if (!publicKey) return;

    setErrorDetails(null);
    setLastTxReceipt(null);

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setErrorDetails({
        code: ERROR_CODES.UNKNOWN_ERROR,
        message: "Please enter a valid amount greater than 0 XLM."
      });
      return;
    }

    try {
      const result = await pledgeToCampaign({
        donorPublicKey: publicKey,
        amount: numAmount,
        note: note.trim(),
        walletKit,
        onStatusChange: (step, msg) => {
          setTxStep(step);
          setStepMessage(msg);
        }
      });

      setLastTxReceipt({
        hash: result.hash,
        ledger: result.ledger,
        amount: numAmount,
        contractId: SOROBAN_CONTRACT_ID,
        note: note.trim()
      });

      setTxStep(null);
      setNote("");
      if (onBalanceRefresh) onBalanceRefresh();
      fetchCampaign();
    } catch (err) {
      console.error("Pledge failed:", err);
      setTxStep(null);
      setErrorDetails({
        code: err.code || ERROR_CODES.UNKNOWN_ERROR,
        message: err.message || "An unexpected error occurred during contract call.",
        wallet: err.wallet,
        installUrl: err.installUrl
      });
    }
  };

  const handleFriendbotRecover = async () => {
    if (!publicKey) return;
    setFundingFaucet(true);
    try {
      await fundWithFriendbot(publicKey);
      if (onBalanceRefresh) await onBalanceRefresh();
      setErrorDetails(null);
    } catch (e) {
      console.error("Friendbot recovery error:", e);
    } finally {
      setFundingFaucet(false);
    }
  };

  if (loadingCampaign || !campaign) {
    return (
      <div className="glass-card loading-state">
        <span className="spinner"></span>
        <p>Loading Soroban Smart Contract State...</p>
      </div>
    );
  }

  const percentRaised = Math.min(100, (campaign.pledgedXlm / campaign.goalXlm) * 100);

  return (
    <div className="crowdfund-container glass-card">
      <div className="card-header-flex">
        <div className="card-title-group">
          <span className="card-badge">Level 2 • Soroban Smart Contract</span>
          <h2>{campaign.title}</h2>
        </div>
        <div className="contract-status-badge">
          <span className="badge badge-success">● {campaign.status}</span>
        </div>
      </div>

      <p className="campaign-description">{campaign.description}</p>

      {/* Contract Details Chip */}
      <div className="contract-address-bar">
        <span className="contract-label">Contract ID (Testnet):</span>
        <a
          href={`https://stellar.expert/explorer/testnet/contract/${SOROBAN_CONTRACT_ID}`}
          target="_blank"
          rel="noreferrer"
          className="contract-link mono"
          title="View Contract on Stellar Expert"
        >
          {SOROBAN_CONTRACT_ID.slice(0, 16)}...{SOROBAN_CONTRACT_ID.slice(-10)} ↗
        </a>
      </div>

      {/* Progress & Metrics */}
      <div className="campaign-metrics-card">
        <div className="metrics-header-row">
          <div className="metric-item">
            <span className="metric-sub">Total Pledged</span>
            <span className="metric-main highlight-val">
              {campaign.pledgedXlm.toLocaleString()} <span className="metric-unit">XLM</span>
            </span>
          </div>
          <div className="metric-item">
            <span className="metric-sub">Funding Goal</span>
            <span className="metric-main">{campaign.goalXlm.toLocaleString()} XLM</span>
          </div>
          <div className="metric-item">
            <span className="metric-sub">Total Backers</span>
            <span className="metric-main">{campaign.backerCount} Donors</span>
          </div>
          <div className="metric-item">
            <span className="metric-sub">Progress</span>
            <span className="metric-main accent-val">{percentRaised.toFixed(1)}%</span>
          </div>
        </div>

        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${percentRaised}%` }}
          ></div>
        </div>
      </div>

      {/* Transaction Status Timeline Tracker */}
      {txStep && (
        <div className="tx-status-timeline glass-card">
          <div className="timeline-header">
            <h4>Live Transaction Lifecycle</h4>
            <span className="step-indicator">{stepMessage}</span>
          </div>
          <div className="timeline-steps-row">
            <div className={`step-node ${txStep === "simulating" ? "active" : "done"}`}>
              <div className="node-circle">1</div>
              <span>Simulate</span>
            </div>
            <div className="step-connector"></div>
            <div className={`step-node ${txStep === "signing" ? "active" : txStep === "submitting" || txStep === "confirmed" ? "done" : "pending"}`}>
              <div className="node-circle">2</div>
              <span>Wallet Sign</span>
            </div>
            <div className="step-connector"></div>
            <div className={`step-node ${txStep === "submitting" ? "active" : txStep === "confirmed" ? "done" : "pending"}`}>
              <div className="node-circle">3</div>
              <span>Broadcast</span>
            </div>
            <div className="step-connector"></div>
            <div className={`step-node ${txStep === "confirmed" ? "done" : "pending"}`}>
              <div className="node-circle">✓</div>
              <span>Confirmed</span>
            </div>
          </div>
        </div>
      )}

      {/* Success Receipt */}
      {lastTxReceipt && !txStep && (
        <div className="tx-receipt-card alert-success">
          <div className="receipt-header">
            <span className="receipt-icon">🎉</span>
            <h3>Contract Invocation Successful!</h3>
            <p>Your pledge of {lastTxReceipt.amount} XLM was recorded by the Soroban contract.</p>
          </div>
          <div className="receipt-details">
            <div className="receipt-row">
              <span className="receipt-label">Ledger Sequence:</span>
              <span className="receipt-value mono">#{lastTxReceipt.ledger}</span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Transaction Hash:</span>
              <span className="receipt-value mono">{lastTxReceipt.hash.slice(0, 16)}...</span>
            </div>
          </div>
          <div className="receipt-actions">
            <a
              href={`https://stellar.expert/explorer/testnet/tx/${lastTxReceipt.hash}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
            >
              🔍 View Tx on Stellar Expert
            </a>
            <button
              className="btn btn-secondary"
              onClick={() => setLastTxReceipt(null)}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Error Recovery Card for 3 Error Types */}
      {errorDetails && (
        <div className="error-recovery-card glass-card">
          <div className="error-icon-col">
            {errorDetails.code === ERROR_CODES.WALLET_NOT_FOUND && "🔌"}
            {errorDetails.code === ERROR_CODES.USER_REJECTED && "🛑"}
            {errorDetails.code === ERROR_CODES.INSUFFICIENT_BALANCE && "💸"}
            {errorDetails.code === ERROR_CODES.CONTRACT_ERROR && "⚠️"}
            {errorDetails.code === ERROR_CODES.UNKNOWN_ERROR && "⚠️"}
          </div>
          <div className="error-content-col">
            <h4>
              {errorDetails.code === ERROR_CODES.WALLET_NOT_FOUND && "Wallet Not Found"}
              {errorDetails.code === ERROR_CODES.USER_REJECTED && "Transaction Signature Rejected"}
              {errorDetails.code === ERROR_CODES.INSUFFICIENT_BALANCE && "Insufficient XLM Balance"}
              {errorDetails.code === ERROR_CODES.CONTRACT_ERROR && "Contract Invocation Error"}
              {errorDetails.code === ERROR_CODES.UNKNOWN_ERROR && "Transaction Error"}
            </h4>
            <p>{errorDetails.message}</p>

            <div className="error-actions-row">
              {errorDetails.code === ERROR_CODES.WALLET_NOT_FOUND && errorDetails.installUrl && (
                <a
                  href={errorDetails.installUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary btn-sm"
                >
                  Install {errorDetails.wallet || "Wallet Extension"} ↗
                </a>
              )}

              {errorDetails.code === ERROR_CODES.USER_REJECTED && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handlePledge}
                >
                  Retry Signature
                </button>
              )}

              {errorDetails.code === ERROR_CODES.INSUFFICIENT_BALANCE && (
                <button
                  type="button"
                  className={`btn btn-faucet btn-sm ${fundingFaucet ? "loading" : ""}`}
                  onClick={handleFriendbotRecover}
                  disabled={fundingFaucet}
                >
                  {fundingFaucet ? "Funding 10,000 XLM..." : "🚰 1-Click Friendbot Faucet"}
                </button>
              )}

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setErrorDetails(null)}
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Write Contract Invocations Form */}
      <form onSubmit={handlePledge} className="pledge-form">
        <h3>Support This Soroban Grant Pool</h3>

        <div className="preset-amounts-row">
          <span className="preset-label">Choose Preset:</span>
          {PRESET_AMOUNTS.map((val) => (
            <button
              key={val}
              type="button"
              className={`chip-btn preset-chip ${amount === val.toString() ? "active" : ""}`}
              onClick={() => setAmount(val.toString())}
              disabled={!!txStep}
            >
              {val} XLM
            </button>
          ))}
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="pledge-amount-input">Custom Amount (XLM)</label>
            <div className="input-with-adornment">
              <input
                id="pledge-amount-input"
                type="number"
                step="any"
                min="1"
                className="input-field"
                placeholder="Amount to pledge"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={!!txStep}
                required
              />
              <span className="adornment">XLM</span>
            </div>
            <span className="field-hint">Your current balance: {balance} XLM</span>
          </div>

          <div className="form-group">
            <label htmlFor="pledge-note-input">Donor Note / Tag (Optional)</label>
            <input
              id="pledge-note-input"
              type="text"
              maxLength={28}
              className="input-field"
              placeholder="e.g. For open-source tooling"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={!!txStep}
            />
            <span className="field-hint">Stored with Soroban contract events</span>
          </div>
        </div>

        <button
          type="submit"
          className={`btn btn-primary submit-tx-btn ${txStep ? "loading" : ""}`}
          disabled={!publicKey || !!txStep}
        >
          {txStep ? (
            <span className="spinner-wrap">
              <span className="spinner"></span> {stepMessage}
            </span>
          ) : (
            `Pledge ${amount || "0"} XLM to Contract`
          )}
        </button>
      </form>
    </div>
  );
};

export default CrowdfundCampaign;
