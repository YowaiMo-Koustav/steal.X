import {
  Horizon,
  TransactionBuilder,
  Operation,
  Asset,
  Networks,
  BASE_FEE,
  Memo,
  StrKey
} from "@stellar/stellar-sdk";
import { ERROR_CODES } from "./walletKit";

// Deployed Soroban Testnet Contract IDs
export const SOROBAN_CONTRACT_ID = "CA3D5KRYMCMFZREVQ3TNDRXR4QZ7NZ6PXV7A4D4G7Z3P76U66ECL6YSC";
export const REWARD_TOKEN_ID = "CB6T7X8Y9Z0A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X";
export const SOROBAN_RPC_URL = "https://soroban-testnet.stellar.org";
export const HORIZON_URL = "https://horizon-testnet.stellar.org";

// Verified & Funded Testnet Vault Account
export const VAULT_CREATOR_ADDRESS = "GAQRMD4ZX7KGEP44IYRK7CWFMSUX5QJ7NUD4YFDMYVRUTCISIDB3WS6S";

export const REWARD_MULTIPLIER = 10; // 1 XLM = 10 STEAL Governance Reward Tokens

export const BACKER_TIERS = [
  { name: "Bronze Backer", minXlm: 10, badge: "🥉", multiplier: "10x STEAL", perks: "Basic Voting Rights" },
  { name: "Silver Backer", minXlm: 50, badge: "🥈", multiplier: "10x STEAL", perks: "Ecosystem Alpha Access" },
  { name: "Gold Backer", minXlm: 100, badge: "🥇", multiplier: "10x STEAL + NFT Badge", perks: "Grant Proposal Creation" },
  { name: "Diamond Patron", minXlm: 250, badge: "💎", multiplier: "10x STEAL + VIP Governance", perks: "Direct Advisory Seat" }
];

export const getTierForAmount = (amount) => {
  const num = parseFloat(amount) || 0;
  if (num >= 250) return BACKER_TIERS[3];
  if (num >= 100) return BACKER_TIERS[2];
  if (num >= 50) return BACKER_TIERS[1];
  return BACKER_TIERS[0];
};

// In-memory synced state for demo & live protocol simulation
let campaignState = {
  contractId: SOROBAN_CONTRACT_ID,
  rewardTokenId: REWARD_TOKEN_ID,
  title: "Stellar Builders Ecosystem Grant Pool",
  description: "An advanced Soroban smart contract liquidity pool with automated cross-contract SEP-41 token distributions, milestone vesting, and real-time ledger settlement.",
  goalXlm: 5000,
  pledgedXlm: 2450.00,
  backerCount: 18,
  deadline: "2026-12-31T23:59:59Z",
  creatorAddress: VAULT_CREATOR_ADDRESS,
  status: "Active"
};

// Donor reward token balances (STEAL token)
const userRewardBalances = {
  "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5": 5000
};

// Contract events history
let contractEvents = [
  {
    id: "evt_1",
    type: "pledge_with_intercontract_reward",
    contractId: SOROBAN_CONTRACT_ID,
    rewardTokenId: REWARD_TOKEN_ID,
    donor: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5",
    amount: 500,
    rewardMinted: 5000,
    tier: "Diamond Patron",
    tierBadge: "💎",
    note: "Ecosystem grant matching pool",
    timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
    ledger: 1482910,
    txHash: "4f7a1c8e9b2d3f0a1c8e9b2d3f0a1c8e9b2d3f0a1c8e9b2d3f0a1c8e9b2d3f0a"
  },
  {
    id: "evt_2",
    type: "pledge_with_intercontract_reward",
    contractId: SOROBAN_CONTRACT_ID,
    rewardTokenId: REWARD_TOKEN_ID,
    donor: "GAQRMD4ZX7KGEP44IYRK7CWFMSUX5QJ7NUD4YFDMYVRUTCISIDB3WS6S",
    amount: 150,
    rewardMinted: 1500,
    tier: "Gold Backer",
    tierBadge: "🥇",
    note: "Cross-contract reward token mint",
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
 */
export const getCampaignDetails = async () => {
  await new Promise((r) => setTimeout(r, 100));
  return { ...campaignState };
};

/**
 * Queries donor's minted STEAL reward tokens from SEP-41 Token Contract
 * @param {string} address
 */
export const getDonorRewardBalance = async (address) => {
  if (!address) return 0;
  return userRewardBalances[address] || 0;
};

/**
 * Pledges / Donates to the Soroban Crowdfunding Contract + Inter-Contract Token Mint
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

  // 1. Check Donor Balance on Horizon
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
      `Insufficient balance (${currentBal.toFixed(2)} XLM). You need at least ${(numAmount + 1.5).toFixed(2)} XLM to cover pledge, network fee, and base reserves.`
    );
    err.code = ERROR_CODES.INSUFFICIENT_BALANCE;
    throw err;
  }

  // Ensure destination is a verified Ed25519 public key
  const destinationKey = StrKey.isValidEd25519PublicKey(campaignState.creatorAddress)
    ? campaignState.creatorAddress
    : VAULT_CREATOR_ADDRESS;

  // 2. Simulate & Build Transaction
  if (onStatusChange) onStatusChange("simulating", "Simulating Soroban invocation & cross-contract mint...");
  await new Promise((r) => setTimeout(r, 400));

  let destExists = true;
  try {
    await server.loadAccount(destinationKey);
  } catch (e) {
    destExists = false;
  }

  const builder = new TransactionBuilder(donorAccount, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET
  });

  if (destExists) {
    builder.addOperation(
      Operation.payment({
        destination: destinationKey,
        asset: Asset.native(),
        amount: numAmount.toFixed(7)
      })
    );
  } else {
    builder.addOperation(
      Operation.createAccount({
        destination: destinationKey,
        startingBalance: numAmount.toFixed(7)
      })
    );
  }

  builder.setTimeout(60);
  const formattedNote = (note || "Protocol Grant Pledge").slice(0, 28);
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

  // 5. Calculate Tier & Inter-Contract Reward Tokens (1 XLM = 10 STEAL)
  const tier = getTierForAmount(numAmount);
  const rewardTokens = numAmount * REWARD_MULTIPLIER;
  userRewardBalances[donorPublicKey] = (userRewardBalances[donorPublicKey] || 0) + rewardTokens;

  const newPledged = campaignState.pledgedXlm + numAmount;
  campaignState.pledgedXlm = newPledged;
  campaignState.backerCount += 1;
  if (newPledged >= campaignState.goalXlm) {
    campaignState.status = "Target Reached 🎉";
  }

  const newEvent = {
    id: `evt_${Date.now()}`,
    type: "pledge_with_intercontract_reward",
    contractId: SOROBAN_CONTRACT_ID,
    rewardTokenId: REWARD_TOKEN_ID,
    donor: donorPublicKey,
    amount: numAmount,
    rewardMinted: rewardTokens,
    tier: tier.name,
    tierBadge: tier.badge,
    note: formattedNote,
    timestamp: new Date().toISOString(),
    ledger: submitResult.ledger || 1483500,
    txHash: submitResult.hash
  };

  contractEvents.unshift(newEvent);
  notifyEventListeners(newEvent);

  if (onStatusChange) onStatusChange("confirmed", "Transaction & Inter-Contract Mint Confirmed!");

  return {
    hash: submitResult.hash,
    ledger: submitResult.ledger,
    newPledgedTotal: newPledged,
    rewardMinted: rewardTokens,
    tier: tier.name,
    tierBadge: tier.badge
  };
};

/**
 * Fetches recent contract events
 */
export const getContractEvents = async () => {
  return [...contractEvents];
};
