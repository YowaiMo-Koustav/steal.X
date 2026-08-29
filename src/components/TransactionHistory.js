import React, { useState, useEffect, useCallback } from "react";
import { getAccountTransactions } from "./Freighter";

const TransactionHistory = ({ publicKey, refreshTrigger }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = useCallback(async () => {
    if (!publicKey) {
      setTransactions([]);
      return;
    }
    setLoading(true);
    try {
      const records = await getAccountTransactions(publicKey, 8);
      setTransactions(records);
    } catch (err) {
      console.error("Error loading transactions:", err);
    } finally {
      setLoading(false);
    }
  }, [publicKey]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory, refreshTrigger]);

  const formatDate = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + " " + date.toLocaleDateString();
  };

  return (
    <div className="tx-history-container glass-card">
      <div className="card-header-flex">
        <div className="card-title-group">
          <span className="card-badge">Ledger Activity</span>
          <h2>Recent Testnet Transactions</h2>
        </div>
        <button
          className={`icon-button ${loading ? "rotating" : ""}`}
          onClick={fetchHistory}
          disabled={loading || !publicKey}
          title="Refresh transaction history"
        >
          🔄 {loading ? "Fetching..." : "Refresh"}
        </button>
      </div>

      {!publicKey ? (
        <div className="empty-history-state">
          <p>Connect your wallet to view ledger activity.</p>
        </div>
      ) : loading && transactions.length === 0 ? (
        <div className="loading-history-state">
          <span className="spinner"></span>
          <p>Querying Stellar Horizon Testnet...</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="empty-history-state">
          <p>No recent transactions found on testnet for this account.</p>
          <span className="sub-hint">Send a transaction or fund with Friendbot to see activity here.</span>
        </div>
      ) : (
        <div className="tx-table-wrapper">
          <table className="tx-table">
            <thead>
              <tr>
                <th>Tx Hash</th>
                <th>Ledger</th>
                <th>Time</th>
                <th>Ops</th>
                <th>Memo</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td className="mono tx-hash-cell" title={tx.hash}>
                    {tx.hash.slice(0, 8)}...{tx.hash.slice(-6)}
                  </td>
                  <td className="mono">#{tx.ledger_attr || tx.ledger}</td>
                  <td className="time-cell">{formatDate(tx.created_at)}</td>
                  <td>{tx.operation_count}</td>
                  <td className="memo-cell">{tx.memo || "—"}</td>
                  <td>
                    <a
                      href={`https://stellar.expert/explorer/testnet/tx/${tx.hash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="table-link"
                    >
                      Stellar Expert ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
