import React, { useState, useEffect } from "react";
import {
  getContractEvents,
  subscribeContractEvents,
  SOROBAN_CONTRACT_ID
} from "../services/sorobanContract";

const LiveActivityFeed = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial fetch
    getContractEvents().then((initialEvents) => {
      setEvents(initialEvents);
      setLoading(false);
    });

    // Real-time event subscriber
    const unsubscribe = subscribeContractEvents((newEvent) => {
      setEvents((prev) => [newEvent, ...prev]);
    });

    return () => unsubscribe();
  }, []);

  const formatTimestamp = (iso) => {
    if (!iso) return "";
    const date = new Date(iso);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  return (
    <div className="activity-feed-container glass-card">
      <div className="card-header-flex">
        <div className="card-title-group">
          <span className="card-badge">Real-Time Event Stream</span>
          <h2>Live Contract Activity Feed</h2>
        </div>
        <div className="feed-status-badge">
          <span className="pulsing-dot"></span>
          <span className="feed-status-text">Soroban RPC Streaming</span>
        </div>
      </div>

      <p className="feed-subtext">
        Live event stream from Soroban Smart Contract (<code>{SOROBAN_CONTRACT_ID.slice(0, 8)}...{SOROBAN_CONTRACT_ID.slice(-6)}</code>). Any donation updates in real time.
      </p>

      {loading ? (
        <div className="loading-state">
          <span className="spinner"></span>
          <p>Connecting to Soroban event stream...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="empty-state">
          <p>No contract events recorded yet.</p>
        </div>
      ) : (
        <div className="events-timeline-list">
          {events.map((evt) => (
            <div key={evt.id} className="event-item-card glass-card">
              <div className="event-badge-icon">🎁</div>
              <div className="event-main-content">
                <div className="event-top-line">
                  <span className="donor-tag mono" title={evt.donor}>
                    {evt.donor.slice(0, 6)}...{evt.donor.slice(-6)}
                  </span>
                  <span className="event-amount-badge">+{evt.amount} XLM</span>
                </div>
                {evt.note && <p className="event-note">"{evt.note}"</p>}
                <div className="event-footer-line">
                  <span className="event-time">{formatTimestamp(evt.timestamp)}</span>
                  <span className="event-ledger mono">Ledger #{evt.ledger}</span>
                  {evt.txHash && (
                    <a
                      href={`https://stellar.expert/explorer/testnet/tx/${evt.txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="event-explorer-link"
                    >
                      Stellar Expert ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LiveActivityFeed;
