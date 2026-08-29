import React, { useState } from "react";
import { sendPayment, validatePublicKey } from "./Freighter";

// Sample verified testnet addresses for testing
const SAMPLE_TESTNET_DESTINATIONS = [
  { label: "SDF Testnet Lumens Faucet", address: "GAIH3ULLFQ4DGSECF2AR555KZ4KNDGEKN4AFI4SU2M7B4GKDBCUALASA" },
  { label: "Stellar Community Fund Test", address: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5" }
];

const SendPayment = ({
  senderPublicKey,
  balance,
  onPaymentSuccess
}) => {
  const [destination, setDestination] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [statusStep, setStatusStep] = useState(null); // 'signing' | 'submitting' | null
  const [error, setError] = useState(null);
  const [txReceipt, setTxReceipt] = useState(null);

  const isDestValid = validatePublicKey(destination);
  const numericBalance = parseFloat(balance) || 0;
  const numericAmount = parseFloat(amount) || 0;

  const handleMax = () => {
    // Leave at least 1 XLM base reserve + fee
    const maxAvailable = Math.max(0, numericBalance - 1.5);
    setAmount(maxAvailable > 0 ? maxAvailable.toFixed(2) : "0");
  };

  const handleQuickFill = (addr) => {
    setDestination(addr);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setTxReceipt(null);

    if (!isDestValid) {
      setError("Please enter a valid 56-character Stellar public key starting with 'G'.");
      return;
    }
    if (destination.trim() === senderPublicKey.trim()) {
      setError("Destination address cannot be the same as your sending address.");
      return;
    }
    if (numericAmount <= 0) {
      setError("Please enter an amount greater than 0.");
      return;
    }
    if (numericAmount > numericBalance) {
      setError(`Insufficient balance. You currently have ${balance} XLM.`);
      return;
    }

    try {
      setStatusStep("signing");
      // The sendPayment method requests signature via Freighter and submits to Horizon
      const result = await sendPayment({
        senderPublicKey,
        destinationPublicKey: destination.trim(),
        amount: amount.toString(),
        memo: memo.trim()
      });

      setStatusStep(null);
      setTxReceipt({
        hash: result.hash,
        ledger: result.ledger,
        amount,
        destination: destination.trim(),
        memo: memo.trim()
      });

      // Clear form
      setDestination("");
      setAmount("");
      setMemo("");

      // Trigger balance and history reload in parent
      if (onPaymentSuccess) {
        onPaymentSuccess();
      }
    } catch (err) {
      console.error("Payment submission failed:", err);
      setStatusStep(null);
      setError(err.message || "Transaction failed or was rejected in Freighter.");
    }
  };

  return (
    <div className="send-payment-container glass-card">
      <div className="card-header-flex">
        <div className="card-title-group">
          <span className="card-badge">Level 1 • Payments</span>
          <h2>Send XLM Transaction</h2>
        </div>
        <span className="badge badge-network-tag">Testnet</span>
      </div>

      {txReceipt ? (
        <div className="tx-receipt-card">
          <div className="receipt-header">
            <div className="receipt-icon">🎉</div>
            <h3>Transaction Successful!</h3>
            <p>Your payment was verified and committed to the Stellar Testnet ledger.</p>
          </div>

          <div className="receipt-details">
            <div className="receipt-row">
              <span className="receipt-label">Amount Sent:</span>
              <span className="receipt-value highlight-val">{txReceipt.amount} XLM</span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Recipient:</span>
              <span className="receipt-value mono">{txReceipt.destination.slice(0, 12)}...{txReceipt.destination.slice(-8)}</span>
            </div>
            {txReceipt.memo && (
              <div className="receipt-row">
                <span className="receipt-label">Memo:</span>
                <span className="receipt-value">{txReceipt.memo}</span>
              </div>
            )}
            <div className="receipt-row">
              <span className="receipt-label">Ledger Sequence:</span>
              <span className="receipt-value mono">#{txReceipt.ledger}</span>
            </div>
            <div className="receipt-row">
              <span className="receipt-label">Transaction Hash:</span>
              <span className="receipt-value mono hash-val">{txReceipt.hash.slice(0, 16)}...</span>
            </div>
          </div>

          <div className="receipt-actions">
            <a
              href={`https://stellar.expert/explorer/testnet/tx/${txReceipt.hash}`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
            >
              🔍 View on Stellar Expert
            </a>
            <button
              className="btn btn-secondary"
              onClick={() => setTxReceipt(null)}
            >
              Send Another Payment
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="payment-form">
          <div className="form-group">
            <div className="form-label-row">
              <label htmlFor="destination-input">Recipient Public Key</label>
              <div className="quick-fill-dropdown">
                <span className="quick-label">Quick test recipient:</span>
                {SAMPLE_TESTNET_DESTINATIONS.map((sample, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="chip-btn"
                    onClick={() => handleQuickFill(sample.address)}
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
            <input
              id="destination-input"
              type="text"
              className={`input-field mono-input ${destination && !isDestValid ? "input-invalid" : ""}`}
              placeholder="e.g. GAIH3ULLFQ4DGSECF2AR555KZ4KNDGEKN4AFI4SU2M7B4GKDBCUALASA"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              disabled={!!statusStep}
              required
            />
            {destination && !isDestValid && (
              <span className="field-hint text-error">Must be a valid 56-character Stellar public key (starts with G).</span>
            )}
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <div className="form-label-row">
                <label htmlFor="amount-input">Amount (XLM)</label>
                <button
                  type="button"
                  className="max-btn"
                  onClick={handleMax}
                  disabled={numericBalance <= 0 || !!statusStep}
                >
                  Max Available
                </button>
              </div>
              <div className="input-with-adornment">
                <input
                  id="amount-input"
                  type="number"
                  step="any"
                  min="0.0000001"
                  className="input-field"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={!!statusStep}
                  required
                />
                <span className="adornment">XLM</span>
              </div>
              <span className="field-hint">Available: {balance} XLM</span>
            </div>

            <div className="form-group">
              <div className="form-label-row">
                <label htmlFor="memo-input">Memo (Optional)</label>
                <span className="char-count">{memo.length}/28</span>
              </div>
              <input
                id="memo-input"
                type="text"
                maxLength={28}
                className="input-field"
                placeholder="Payment reference / note"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                disabled={!!statusStep}
              />
              <span className="field-hint">Text memo included in the transaction</span>
            </div>
          </div>

          <div className="tx-fee-breakdown">
            <div className="fee-row">
              <span>Network:</span>
              <span className="fee-value">Stellar Testnet</span>
            </div>
            <div className="fee-row">
              <span>Estimated Base Fee:</span>
              <span className="fee-value">0.00001 XLM (100 stroops)</span>
            </div>
          </div>

          {error && (
            <div className="alert-banner alert-error">
              <span>⚠️ {error}</span>
              <button type="button" onClick={() => setError(null)} className="close-alert">×</button>
            </div>
          )}

          <button
            type="submit"
            className={`btn btn-primary submit-tx-btn ${statusStep ? "loading" : ""}`}
            disabled={!senderPublicKey || !isDestValid || numericAmount <= 0 || !!statusStep}
          >
            {statusStep === "signing" ? (
              <span className="spinner-wrap">
                <span className="spinner"></span> Confirm transaction in Freighter...
              </span>
            ) : statusStep === "submitting" ? (
              <span className="spinner-wrap">
                <span className="spinner"></span> Submitting to Stellar Horizon...
              </span>
            ) : (
              "Sign & Send with Freighter"
            )}
          </button>
        </form>
      )}
    </div>
  );
};

export default SendPayment;
