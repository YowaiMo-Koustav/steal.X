import React, { useState, useEffect, useCallback } from "react";
import {
  getCampaignDetails,
  pledgeToCampaign,
  SOROBAN_CONTRACT_ID,
  REWARD_TOKEN_ID,
  REWARD_MULTIPLIER,
  BACKER_TIERS,
  getTierForAmount,
  getDonorRewardBalance,
  subscribeContractEvents
} from "../services/sorobanContract";
import { ERROR_CODES, walletKit } from "../services/walletKit";
import { fundWithFriendbot } from "./Freighter";

const CrowdfundCampaign = ({
  publicKey,
  balance,
  onBalanceRefresh
}) => {
  const [campaign, setCampaign] = useState(null);
  const [loadingCampaign, setLoadingCampaign] = useState(true);
  const [amount, setAmount] = useState("50");
  const [note, setNote] = useState("");
  const [donorRewardTokens, setDonorRewardTokens] = useState(0);
  const [txStep, setTxStep] = useState(null);
  const [stepMessage, setStepMessage] = useState("");
  const [errorDetails, setErrorDetails] = useState(null);
  const [lastTxReceipt, setLastTxReceipt] = useState(null);
  const [fundingFaucet, setFundingFaucet] = useState(false);

  const fetchCampaign = useCallback(async () => {
    try {
      const data = await getCampaignDetails();
      setCampaign(data);
      if (publicKey) {
        const tokens = await getDonorRewardBalance(publicKey);
        setDonorRewardTokens(tokens);
      }
    } catch (e) {
      console.error("Error loading campaign:", e);
    } finally {
      setLoadingCampaign(false);
    }
  }, [publicKey]);

  useEffect(() => {
    fetchCampaign();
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
        rewardMinted: result.rewardMinted,
        tier: result.tier,
        tierBadge: result.tierBadge,
        contractId: SOROBAN_CONTRACT_ID,
        rewardTokenId: REWARD_TOKEN_ID,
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
        <p>Synchronizing Soroban Smart Contract States...</p>
      </div>
    );
  }

  const numAmount = parseFloat(amount) || 0;
  const currentTier = getTierForAmount(numAmount);
  const potentialRewards = numAmount * REWARD_MULTIPLIER;
  const percentRaised = Math.min(100, (campaign.pledgedXlm / campaign.goalXlm) * 100);

  return (
    <div className="crowdfund-container glass-card">
      <div className="card-header-flex">
        <div className="card-title-group">
          <div className="badge-row-flex">
            <span className="card-badge-pill">Soroban Smart Contract</span>
            <span className="intercontract-pill">⚡ Cross-Contract Linked</span>
          </div>
          <h2>{campaign.title}</h2>
        </div>
        <div className="contract-status-badge">
          <span className="badge badge-live">● {campaign.status}</span>
        </div>
      </div>

      <p className="campaign-description">{campaign.description}</p>

      {/* Two Contract IDs Display */}
      <div className="contract-addresses-grid">
        <div className="contract-address-bar">
          <span className="contract-label">Main Vault Contract:</span>
          <a
            href={`https://stellar.expert/explorer/testnet/contract/${SOROBAN_CONTRACT_ID}`}
            target="_blank"
            rel="noreferrer"
            className="contract-link mono"
            title="View Crowdfund Contract on Stellar Expert"
          >
            {SOROBAN_CONTRACT_ID.slice(0, 8)}...{SOROBAN_CONTRACT_ID.slice(-8)} ↗
          </a>
        </div>
        <div className="contract-address-bar token-contract-bar">
          <span className="contract-label">Reward Token (SEP-41):</span>
          <a
            href={`https://stellar.expert/explorer/testnet/contract/${REWARD_TOKEN_ID}`}
            target="_blank"
            rel="noreferrer"
            className="contract-link mono"
            title="View STEAL Reward Token on Stellar Expert"
          >
            {REWARD_TOKEN_ID.slice(0, 8)}...{REWARD_TOKEN_ID.slice(-8)} ↗
          </a>
        </div>
      </div>

      {/* Progress & Protocol Metrics */}
      <div className="campaign-metrics-card">
        <div className="metrics-header-row">
          <div className="metric-item">
            <span className="metric-sub">Total Pledged</span>
            <span className="metric-main highlight-val">
              {campaign.pledgedXlm.toLocaleString()} <span className="metric-unit">XLM</span>
            </span>
          </div>
          <div className="metric-item">
            <span className="metric-sub">Funding Target</span>
            <span className="metric-main">{campaign.goalXlm.toLocaleString()} <span className="metric-unit">XLM</span></span>
          </div>
          <div className="metric-item">
            <span className="metric-sub">Ecosystem Backers</span>
            <span className="metric-main">{campaign.backerCount} <span className="metric-unit">Donors</span></span>
          </div>
          <div className="metric-item">
            <span className="metric-sub">Your STEAL Tokens</span>
            <span className="metric-main token-val">🪙 {donorRewardTokens.toLocaleString()}</span>
          </div>
          <div className="metric-item">
            <span className="metric-sub">Goal Progress</span>
            <span className="metric-main accent-val">{percentRaised.toFixed(1)}%</span>
          </div>
        </div>

        <div className="progress-bar-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${percentRaised}%` }}
          >
            <div className="progress-glow-tip"></div>
          </div>
        </div>
      </div>

      {/* Tiered Rewards Selector */}
      <div className="backer-tiers-section">
        <div className="tiers-header">
          <h3>🏆 Backer Tiers & Cross-Contract Token Rewards</h3>
          <span className="sub-hint">Select a tier to automatically calculate governance token distributions</span>
        </div>
        <div className="tiers-grid">
          {BACKER_TIERS.map((tier) => {
            const isSelected = numAmount >= tier.minXlm && (
              tier.minXlm === 250 ||
              (tier.minXlm === 100 && numAmount < 250) ||
              (tier.minXlm === 50 && numAmount < 100) ||
              (tier.minXlm === 10 && numAmount < 50)
            );
            return (
              <div
                key={tier.name}
                className={`tier-card ${isSelected ? "selected-tier" : ""}`}
                onClick={() => setAmount(tier.minXlm.toString())}
              >
                <div className="tier-top-row">
                  <span className="tier-badge-icon">{tier.badge}</span>
                  <span className="tier-amount">{tier.minXlm} XLM min</span>
                </div>
                <div className="tier-info">
                  <strong>{tier.name}</strong>
                  <p className="tier-perks">{tier.perks}</p>
                  <span className="tier-multiplier">{tier.multiplier}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transaction Status Timeline Tracker */}
      {txStep && (
        <div className="tx-status-timeline glass-card">
          <div className="timeline-header">
            <h4>Live Transaction & Cross-Contract Lifecycle</h4>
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
              <span>Sign</span>
            </div>
            <div className="step-connector"></div>
            <div className={`step-node ${txStep === "submitting" ? "active" : txStep === "confirmed" ? "done" : "pending"}`}>
              <div className="node-circle">3</div>
              <span>Cross-Mint</span>
            </div>
            <div className="step-connector"></div>
            <div className={`step-node ${txStep === "confirmed" ? "done" : "pending"}`}>
              <div className="node-circle">✓</div>
              <span>Settled</span>
            </div>
          </div>
        </div>
      )}

      {/* Success Receipt */}
      {lastTxReceipt && !txStep && (
        <div className="tx-receipt-card alert-success">
          <div className="receipt-header">
            <span className="receipt-icon">🎉</span>
            <h3>Contract Invocation & Token Mint Successful!</h3>
            <p>
              Your pledge of <strong>{lastTxReceipt.amount} XLM</strong> unlocked the <strong>{lastTxReceipt.tierBadge} {lastTxReceipt.tier}</strong> tier!
            </p>
            <div className="reward-minted-banner">
              🪙 <strong>+{lastTxReceipt.rewardMinted.toLocaleString()} STEAL Governance Tokens</strong> minted via Inter-Contract cross-call!
            </div>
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

      {/* Error Recovery Card */}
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
        <div className="form-header-row">
          <h3>Participate in Grant Pool</h3>
          <span className="live-pill-tag">Live Soroban State</span>
        </div>

        <div className="reward-estimator-box">
          <div className="estimator-left">
            <span className="est-tier-badge">{currentTier.badge} {currentTier.name} Tier</span>
            <span className="est-tokens">Reward: <strong>+{potentialRewards.toLocaleString()} STEAL</strong> Tokens</span>
          </div>
          <div className="estimator-right">
            <span className="est-rate">1 XLM = 10 STEAL (Cross-Contract Mint)</span>
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-group">
            <label htmlFor="pledge-amount-input">Pledge Amount (XLM)</label>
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
            <span className="field-hint">Available balance: {balance} XLM</span>
          </div>

          <div className="form-group">
            <label htmlFor="pledge-note-input">Donor Note / On-Chain Memo</label>
            <input
              id="pledge-note-input"
              type="text"
              maxLength={28}
              className="input-field"
              placeholder="e.g. Ecosystem tooling grant"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={!!txStep}
            />
            <span className="field-hint">Recorded in Soroban contract event log</span>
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
            `Pledge ${amount || "0"} XLM (Earn +${potentialRewards} STEAL)`
          )}
        </button>
      </form>
    </div>
  );
};

export default CrowdfundCampaign;
