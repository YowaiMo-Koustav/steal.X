import {
  isConnected,
  isAllowed,
  setAllowed,
  requestAccess,
  getAddress,
  getNetworkDetails,
  signTransaction
} from "@stellar/freighter-api";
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

export const HORIZON_TESTNET_URL = "https://horizon-testnet.stellar.org";
export const STELLAR_TESTNET_PASSPHRASE = Networks.TESTNET;

/**
 * Validates whether a string is a valid Stellar Ed25519 public key (starts with G, 56 chars)
 * @param {string} key
 * @returns {boolean}
 */
export const validatePublicKey = (key) => {
  if (!key || typeof key !== "string") return false;
  try {
    return StrKey.isValidEd25519PublicKey(key.trim());
  } catch {
    return false;
  }
};

/**
 * Checks if Freighter extension is installed and user allows connection
 * @returns {Promise<boolean>}
 */
export const checkConnection = async () => {
  try {
    const conn = await isConnected();
    const isConn = typeof conn === "boolean" ? conn : Boolean(conn?.isConnected && !conn?.error);
    if (!isConn) {
      return false;
    }

    const allowed = await isAllowed();
    const isAllow = typeof allowed === "boolean" ? allowed : Boolean(allowed?.isAllowed && !allowed?.error);
    if (isAllow) {
      return true;
    }

    const access = await setAllowed();
    return typeof access === "boolean" ? access : Boolean(access?.isAllowed && !access?.error);
  } catch (error) {
    console.error("Error checking Freighter connection:", error);
    return false;
  }
};

/**
 * Retrieves the user's Stellar public key / account address
 * @returns {Promise<string>}
 */
export const retrievePublicKey = async () => {
  try {
    const access = await requestAccess();
    if (typeof access === "string" && access) {
      return access;
    }
    if (access?.address) {
      return access.address;
    }
    const addrObj = await getAddress();
    if (typeof addrObj === "string" && addrObj) {
      return addrObj;
    }
    if (addrObj?.address) {
      return addrObj.address;
    }
    if (access?.error || addrObj?.error) {
      throw new Error(access?.error || addrObj?.error);
    }
    return "";
  } catch (error) {
    console.error("Error retrieving public key:", error);
    throw error;
  }
};

export const retrievePublickey = retrievePublicKey;

/**
 * Fetches current network info from Freighter
 * @returns {Promise<{network: string, networkUrl: string, networkPassphrase?: string} | null>}
 */
export const getNetworkInfo = async () => {
  try {
    const details = await getNetworkDetails();
    return details || null;
  } catch (error) {
    console.error("Error fetching network details:", error);
    return null;
  }
};

/**
 * Fetches XLM balance for a given public key or the active wallet account
 * @param {string} [publicKey]
 * @returns {Promise<{ balance: string, rawBalances: Array<any>, accountExists: boolean }>}
 */
export const getBalance = async (publicKey) => {
  try {
    let key = publicKey;
    if (!key) {
      key = await retrievePublicKey();
    }
    if (!key) return { balance: "0", rawBalances: [], accountExists: false };

    let horizonUrl = HORIZON_TESTNET_URL;
    try {
      const netDetails = await getNetworkDetails();
      if (netDetails?.networkUrl) {
        horizonUrl = netDetails.networkUrl;
      }
    } catch (e) {
      console.warn("Could not retrieve network details, defaulting to testnet:", e);
    }

    const server = new Horizon.Server(horizonUrl);
    const account = await server.loadAccount(key);
    const nativeBalance = account.balances.find((b) => b.asset_type === "native");
    return {
      balance: nativeBalance ? nativeBalance.balance : "0",
      rawBalances: account.balances || [],
      accountExists: true
    };
  } catch (error) {
    if (error?.response?.status === 404) {
      return { balance: "0", rawBalances: [], accountExists: false };
    }
    console.error("Error fetching balance:", error);
    return { balance: "0", rawBalances: [], accountExists: false };
  }
};

/**
 * Funds an account using Stellar Testnet Friendbot faucet (10,000 XLM)
 * @param {string} publicKey
 * @returns {Promise<any>}
 */
export const fundWithFriendbot = async (publicKey) => {
  if (!validatePublicKey(publicKey)) {
    throw new Error("Invalid Stellar public key for Friendbot funding.");
  }
  const response = await fetch(
    `https://friendbot.stellar.org?addr=${encodeURIComponent(publicKey.trim())}`
  );
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Friendbot error (${response.status}): ${errText || response.statusText}`);
  }
  return await response.json();
};

/**
 * Sends an XLM payment transaction on Stellar Testnet via Freighter
 * @param {object} params
 * @param {string} params.senderPublicKey
 * @param {string} params.destinationPublicKey
 * @param {string} params.amount
 * @param {string} [params.memo]
 * @returns {Promise<{ hash: string, ledger: number, successful: boolean }>}
 */
export const sendPayment = async ({ senderPublicKey, destinationPublicKey, amount, memo }) => {
  if (!validatePublicKey(senderPublicKey)) {
    throw new Error("Invalid sender public key.");
  }
  if (!validatePublicKey(destinationPublicKey)) {
    throw new Error("Invalid recipient public key. Must be a 56-character Stellar address starting with 'G'.");
  }
  const numAmount = parseFloat(amount);
  if (isNaN(numAmount) || numAmount <= 0) {
    throw new Error("Please enter a valid amount greater than 0.");
  }

  let horizonUrl = HORIZON_TESTNET_URL;
  let networkPassphrase = STELLAR_TESTNET_PASSPHRASE;

  try {
    const netDetails = await getNetworkDetails();
    if (netDetails?.networkUrl) horizonUrl = netDetails.networkUrl;
    if (netDetails?.networkPassphrase) networkPassphrase = netDetails.networkPassphrase;
  } catch (e) {
    console.warn("Could not get network details, defaulting to testnet:", e);
  }

  const server = new Horizon.Server(horizonUrl);

  // 1. Load source account
  const sourceAccount = await server.loadAccount(senderPublicKey);

  // 2. Check if destination account exists
  let destExists = true;
  try {
    await server.loadAccount(destinationPublicKey);
  } catch (err) {
    if (err?.response?.status === 404) {
      destExists = false;
    }
  }

  // 3. Build Operation (createAccount if new account, payment if existing)
  const operation = destExists
    ? Operation.payment({
        destination: destinationPublicKey.trim(),
        asset: Asset.native(),
        amount: amount.toString()
      })
    : Operation.createAccount({
        destination: destinationPublicKey.trim(),
        startingBalance: amount.toString()
      });

  // 4. Build Transaction
  const builder = new TransactionBuilder(sourceAccount, {
    fee: BASE_FEE,
    networkPassphrase
  })
    .addOperation(operation)
    .setTimeout(60);

  if (memo && memo.trim()) {
    builder.addMemo(Memo.text(memo.trim().slice(0, 28)));
  }

  const transaction = builder.build();

  // 5. Sign with Freighter
  const signResult = await signTransaction(transaction.toXDR(), {
    networkPassphrase,
    address: senderPublicKey
  });

  if (signResult?.error) {
    throw new Error(signResult.error);
  }
  if (!signResult?.signedTxXdr) {
    throw new Error("Freighter did not return a signed transaction.");
  }

  // 6. Submit signed transaction to Horizon
  const signedTx = TransactionBuilder.fromXDR(signResult.signedTxXdr, networkPassphrase);
  const submitResult = await server.submitTransaction(signedTx);

  return {
    hash: submitResult.hash,
    ledger: submitResult.ledger,
    successful: submitResult.successful
  };
};

/**
 * Fetches recent transactions for the connected account
 * @param {string} publicKey
 * @param {number} [limit=5]
 * @returns {Promise<Array<any>>}
 */
export const getAccountTransactions = async (publicKey, limit = 5) => {
  if (!validatePublicKey(publicKey)) return [];
  try {
    let horizonUrl = HORIZON_TESTNET_URL;
    try {
      const netDetails = await getNetworkDetails();
      if (netDetails?.networkUrl) horizonUrl = netDetails.networkUrl;
    } catch {
      // default to testnet
    }
    const server = new Horizon.Server(horizonUrl);
    const txRecords = await server
      .transactions()
      .forAccount(publicKey)
      .order("desc")
      .limit(limit)
      .call();
    return txRecords.records || [];
  } catch (error) {
    console.error("Error fetching account transactions:", error);
    return [];
  }
};
