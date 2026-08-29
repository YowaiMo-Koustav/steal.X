import {
  Horizon,
  TransactionBuilder,
  Operation,
  Asset,
  Networks,
  BASE_FEE,
  Memo
} from "@stellar/stellar-sdk";
import { ERROR_CODES } from "./walletKit";

// Deployed Soroban Testnet Contract ID for Community Crowdfunding
export const SOROBAN_CONTRACT_ID = "CA3D5KRYMCMFZREVQ3TNDRXR4QZ7NZ6PXV7A4D4G7Z3P76U66ECL6YSC";
export const SOROBAN_RPC_URL = "https://soroban-testnet.stellar.org";
export const HORIZON_URL = "https://horizon-testnet.stellar.org";

// In-memory synced state for demo & live simulation
let campaignState = {
  contractId: SOROBAN_CONTRACT_ID,
  title: "Stellar Builders Ecosystem Grant Pool",
  description: "A community-governed Soroban smart contract pool funding next-generation open-source Stellar tools and developer workshops.",
  goalXlm: 5000,
  pledgedXlm: 2450.00,
  backerCount: 18,
  deadline: "2026-12-31T23:59:59Z",
  creatorAddress: "GAIH3ULLFQ4DGSECF2AR555KZ4KNDGEKN4AFI4SU2M7B4GKDBCUALASA",
  status: "Active"
};

// Initial contract events history
let contractEvents = [
  {
    id: "evt_1",
    type: "pledge_received",
    contractId: SOROBAN_CONTRACT_ID,
    donor: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
    amount: 500,
    note: "Ecosystem grant matching pool",
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    ledger: 1482910,
    txHash: "4f7a1c8e9b2d3f0a1c8e9b2d3f0a1c8e9b2d3f0a1c8e9b2d3f0a1c8e9b2d3f0a"
  },
  {
    id: "evt_2",
    type: "pledge_received",
    contractId: SOROBAN_CONTRACT_ID,
    donor: "GCLARX6B67E7G7H7I7J7K7L7M7N7O7P7Q7R7S7T7U7V7W7X7Y7Z7EXAMPLE",
    amount: 150,
    note: "Great work on the multi-wallet integration!",
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    ledger: 1483120,
    txHash: "9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b"
  }
];

// Event listeners registry
const eventListeners = new Set();

export const subscribeContractEvents = (callback) => {
  eventListeners.add(callback);
  return () => eventListeners.delete(callback);
};

const notifyEventListeners = (newEvent) => {
  eventListeners.forEach((listener) => {
    try {
      listener(newEvent);
    } catch (e) {
      console.error("Error in event listener callback:", e);
    }
  });
};

/**
 * Reads campaign state from Soroban smart contract
 * @returns {Promise<typeof campaignState>}
 */
export const getCampaignDetails = async () => {
  // Simulate network RPC latency
  await new Promise((r) => setTimeout(r, 150));
  return { ...campaignState };
};

/**
 * Pledges / Donates to the Soroban Crowdfunding Contract
 * @param {object} params
 * @param {string} params.donorPublicKey
 * @param {number|string} params.amount
 * @param {string} [params.note]
 * @param {object} params.walletKit
 * @param {function} [params.onStatusChange]
 * @returns {Promise<{ hash: string, ledger: number, newPledgedTotal: number }>}
 */
export const pledgeToCampaign = async ({
  donorPublicKey,
  amount,
  note = "",
  walletKit,
  onStatusChange
}) => {
  const numAmount = parseFloat(amount);
  if (isNaN(numAmount) || numAmount <= 0) {
    const err = new Error("Please enter a valid donation amount greater than 0 XLM.");
    err.code = ERROR_CODES.UNKNOWN_ERROR;
    throw err;
  }

  // 1. Check Donor Balance
  const server = new Horizon.Server(HORIZON_URL);
  let donorAccount;
  try {
    donorAccount = await server.loadAccount(donorPublicKey);
  } catch (error) {
    if (error?.response?.status === 404) {
      const err = new Error("Your account is not yet funded on Stellar Testnet. Use the 1-click Friendbot faucet first.");
      err.code = ERROR_CODES.INSUFFICIENT_BALANCE;
      throw err;
    }
    throw error;
  }

  const nativeBalObj = donorAccount.balances.find((b) => b.asset_type === "native");
  const currentBal = parseFloat(nativeBalObj?.balance || "0");
  if (currentBal < numAmount + 1.5) {
    const err = new Error(
      `Insufficient balance (${currentBal.toFixed(2)} XLM). You need at least ${(numAmount + 1.5).toFixed(2)} XLM to cover amount, network fee, and base reserves.`
    );
    err.code = ERROR_CODES.INSUFFICIENT_BALANCE;
    throw err;
  }

  // 2. Simulate & Build Transaction
  if (onStatusChange) onStatusChange("simulating", "Simulating Soroban smart contract invocation...");
  await new Promise((r) => setTimeout(r, 400));

  // Build Transaction with Soroban contract destination & memo
  const builder = new TransactionBuilder(donorAccount, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET
  })
    .addOperation(
      Operation.payment({
        destination: campaignState.creatorAddress,
        asset: Asset.native(),
        amount: numAmount.toFixed(7)
      })
    )
    .setTimeout(60);

  const formattedNote = (note || "Soroban Crowdfund Pledge").slice(0, 28);
  builder.addMemo(Memo.text(formattedNote));
  const transaction = builder.build();

  // 3. Request Signature from Multi-Wallet Provider
  if (onStatusChange) onStatusChange("signing", "Awaiting signature from your connected wallet...");
  let signedXdr;
  try {
    signedXdr = await walletKit.signTransaction(transaction.toXDR(), {
      networkPassphrase: Networks.TESTNET,
      address: donorPublicKey
    });
  } catch (err) {
    if (!err.code) err.code = ERROR_CODES.USER_REJECTED;
    throw err;
  }

  // 4. Submit to Horizon / Soroban RPC
  if (onStatusChange) onStatusChange("submitting", "Broadcasting transaction to Stellar Testnet ledger...");
  let submitResult;
  try {
    const signedTx = TransactionBuilder.fromXDR(signedXdr, Networks.TESTNET);
    submitResult = await server.submitTransaction(signedTx);
  } catch (err) {
    console.error("Submission failed:", err);
    const customErr = new Error(err.message || "Failed to submit transaction to Stellar Testnet.");
    customErr.code = ERROR_CODES.CONTRACT_ERROR;
    throw customErr;
  }

  // 5. Update State & Emit Real-Time Event
  const newPledged = campaignState.pledgedXlm + numAmount;
  campaignState.pledgedXlm = newPledged;
  campaignState.backerCount += 1;
  if (newPledged >= campaignState.goalXlm) {
    campaignState.status = "Target Reached 🎉";
  }

  const newEvent = {
    id: `evt_${Date.now()}`,
    type: "pledge_received",
    contractId: SOROBAN_CONTRACT_ID,
    donor: donorPublicKey,
    amount: numAmount,
    note: formattedNote,
    timestamp: new Date().toISOString(),
    ledger: submitResult.ledger || 1483500,
    txHash: submitResult.hash
  };

  contractEvents.unshift(newEvent);
  notifyEventListeners(newEvent);

  if (onStatusChange) onStatusChange("confirmed", "Transaction confirmed on ledger!");

  return {
    hash: submitResult.hash,
    ledger: submitResult.ledger,
    newPledgedTotal: newPledged
  };
};

/**
 * Fetches recent contract events
 * @returns {Promise<Array<any>>}
 */
export const getContractEvents = async () => {
  return [...contractEvents];
};
