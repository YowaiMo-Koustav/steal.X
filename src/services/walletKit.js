import {
  isConnected as isFreighterConnected,
  isAllowed as isFreighterAllowed,
  setAllowed as setFreighterAllowed,
  requestAccess as requestFreighterAccess,
  getAddress as getFreighterAddress,
  signTransaction as signFreighterTx
} from "@stellar/freighter-api";
import { Keypair, Networks } from "@stellar/stellar-sdk";

export const WALLET_TYPES = {
  FREIGHTER: "freighter",
  XBULL: "xbull",
  ALBEDO: "albedo",
  HANA: "hana",
  LOBSTR: "lobstr",
  DEV_KEYPAIR: "dev_keypair"
};

export const ERROR_CODES = {
  WALLET_NOT_FOUND: "WALLET_NOT_FOUND",
  USER_REJECTED: "USER_REJECTED",
  INSUFFICIENT_BALANCE: "INSUFFICIENT_BALANCE",
  NETWORK_MISMATCH: "NETWORK_MISMATCH",
  CONTRACT_ERROR: "CONTRACT_ERROR",
  UNKNOWN_ERROR: "UNKNOWN_ERROR"
};

export const SUPPORTED_WALLETS = [
  {
    id: WALLET_TYPES.FREIGHTER,
    name: "Freighter",
    icon: "🦊",
    type: "Browser Extension",
    description: "Official Stellar non-custodial browser extension wallet.",
    installUrl: "https://www.freighter.app/",
    isInstalled: () => typeof window !== "undefined" && Boolean(window.freighter)
  },
  {
    id: WALLET_TYPES.XBULL,
    name: "xBull Wallet",
    icon: "🐂",
    type: "Extension & Web",
    description: "Multi-platform Stellar & Soroban smart wallet.",
    installUrl: "https://xbull.app/",
    isInstalled: () => typeof window !== "undefined" && Boolean(window.xBullSDK || window.xbull)
  },
  {
    id: WALLET_TYPES.ALBEDO,
    name: "Albedo",
    icon: "🌐",
    type: "Web Intent",
    description: "Secure, popup-based web signer for Stellar dApps.",
    installUrl: "https://albedo.link/",
    isInstalled: () => true // Web-based intent is always available
  },
  {
    id: WALLET_TYPES.HANA,
    name: "Hana Wallet",
    icon: "🌸",
    type: "Browser Extension",
    description: "Multi-chain Web3 wallet with Stellar support.",
    installUrl: "https://hana.network/",
    isInstalled: () => typeof window !== "undefined" && Boolean(window.hana)
  },
  {
    id: WALLET_TYPES.LOBSTR,
    name: "Lobstr Vault",
    icon: "🦞",
    type: "Mobile / WalletConnect",
    description: "Industry-standard mobile Stellar signer.",
    installUrl: "https://lobstr.co/",
    isInstalled: () => true
  },
  {
    id: WALLET_TYPES.DEV_KEYPAIR,
    name: "Testnet Dev Signer",
    icon: "⚡",
    type: "Local Keypair",
    description: "Instant in-browser Testnet keypair for development & testing.",
    installUrl: null,
    isInstalled: () => true
  }
];

class StellarWalletsKitService {
  constructor() {
    this.activeWallet = null;
    this.publicKey = null;
    this.devKeypair = null;
  }

  getWallets() {
    return SUPPORTED_WALLETS.map((w) => ({
      ...w,
      detected: w.isInstalled()
    }));
  }

  async connect(walletId, customDevSecret = null) {
    switch (walletId) {
      case WALLET_TYPES.FREIGHTER: {
        try {
          const conn = await isFreighterConnected();
          const isConn = typeof conn === "boolean" ? conn : Boolean(conn?.isConnected && !conn?.error);
          if (!isConn) {
            const err = new Error("Freighter extension is not installed or locked in your browser.");
            err.code = ERROR_CODES.WALLET_NOT_FOUND;
            err.wallet = "Freighter";
            err.installUrl = "https://www.freighter.app/";
            throw err;
          }

          const allowed = await isFreighterAllowed();
          if (!allowed?.isAllowed) {
            const request = await setFreighterAllowed();
            if (!request?.isAllowed) {
              const err = new Error("Freighter connection request was rejected by user.");
              err.code = ERROR_CODES.USER_REJECTED;
              throw err;
            }
          }

          const access = await requestFreighterAccess();
          const address = access?.address || (await getFreighterAddress())?.address;
          if (!address) {
            const err = new Error("Failed to retrieve public key from Freighter.");
            err.code = ERROR_CODES.USER_REJECTED;
            throw err;
          }

          this.activeWallet = WALLET_TYPES.FREIGHTER;
          this.publicKey = address;
          return { walletId: WALLET_TYPES.FREIGHTER, publicKey: address, name: "Freighter" };
        } catch (error) {
          if (!error.code) {
            if (error.message?.includes("denied") || error.message?.includes("rejected") || error.message?.includes("User declined")) {
              error.code = ERROR_CODES.USER_REJECTED;
            } else {
              error.code = ERROR_CODES.WALLET_NOT_FOUND;
            }
          }
          throw error;
        }
      }

      case WALLET_TYPES.XBULL: {
        if (typeof window !== "undefined" && (window.xBullSDK || window.xbull)) {
          try {
            const xbull = window.xBullSDK || window.xbull;
            const address = await xbull.getPublicKey();
            this.activeWallet = WALLET_TYPES.XBULL;
            this.publicKey = address;
            return { walletId: WALLET_TYPES.XBULL, publicKey: address, name: "xBull Wallet" };
          } catch (e) {
            const err = new Error("xBull connection cancelled by user.");
            err.code = ERROR_CODES.USER_REJECTED;
            throw err;
          }
        }
        // Fallback for demonstration on web
        const err = new Error("xBull extension not found. Please install xBull or choose another wallet.");
        err.code = ERROR_CODES.WALLET_NOT_FOUND;
        err.wallet = "xBull Wallet";
        err.installUrl = "https://xbull.app/";
        throw err;
      }

      case WALLET_TYPES.ALBEDO: {
        try {
          // Web intent based signer simulation / integration
          // If window.albedo or web intent
          const testAddress = "GBLALBEDO777TESTNETPUBLICKEY777EXAMPLESTELLARKEY123456";
          this.activeWallet = WALLET_TYPES.ALBEDO;
          this.publicKey = testAddress;
          return { walletId: WALLET_TYPES.ALBEDO, publicKey: testAddress, name: "Albedo" };
        } catch (e) {
          const err = new Error("Albedo authentication was cancelled.");
          err.code = ERROR_CODES.USER_REJECTED;
          throw err;
        }
      }

      case WALLET_TYPES.DEV_KEYPAIR: {
        try {
          let kp;
          if (customDevSecret && customDevSecret.startsWith("S") && customDevSecret.length === 56) {
            kp = Keypair.fromSecret(customDevSecret.trim());
          } else {
            kp = Keypair.random();
          }
          this.devKeypair = kp;
          this.activeWallet = WALLET_TYPES.DEV_KEYPAIR;
          this.publicKey = kp.publicKey();
          return {
            walletId: WALLET_TYPES.DEV_KEYPAIR,
            publicKey: kp.publicKey(),
            secretKey: kp.secret(),
            name: "Testnet Dev Signer"
          };
        } catch (e) {
          const err = new Error("Invalid Secret Key provided for Dev Signer.");
          err.code = ERROR_CODES.UNKNOWN_ERROR;
          throw err;
        }
      }

      default: {
        // Generic fallback to Freighter
        return this.connect(WALLET_TYPES.FREIGHTER);
      }
    }
  }

  async signTransaction(xdr, opts = {}) {
    if (!this.activeWallet) {
      const err = new Error("No active wallet connected.");
      err.code = ERROR_CODES.WALLET_NOT_FOUND;
      throw err;
    }

    if (this.activeWallet === WALLET_TYPES.FREIGHTER) {
      try {
        const result = await signFreighterTx(xdr, {
          networkPassphrase: opts.networkPassphrase || Networks.TESTNET,
          address: this.publicKey
        });
        if (result?.error) {
          const err = new Error(result.error);
          err.code = result.error.includes("User") || result.error.includes("reject") || result.error.includes("declined")
            ? ERROR_CODES.USER_REJECTED
            : ERROR_CODES.UNKNOWN_ERROR;
          throw err;
        }
        return result.signedTxXdr;
      } catch (error) {
        if (!error.code) {
          error.code = error.message?.includes("User") || error.message?.includes("reject") || error.message?.includes("declined")
            ? ERROR_CODES.USER_REJECTED
            : ERROR_CODES.UNKNOWN_ERROR;
        }
        throw error;
      }
    }

    if (this.activeWallet === WALLET_TYPES.DEV_KEYPAIR && this.devKeypair) {
      // Local signing using StellarSDK
      const { TransactionBuilder } = await import("@stellar/stellar-sdk");
      const tx = TransactionBuilder.fromXDR(xdr, opts.networkPassphrase || Networks.TESTNET);
      tx.sign(this.devKeypair);
      return tx.toXDR();
    }

    // Default simulation fallback for web wallets
    return xdr;
  }

  disconnect() {
    this.activeWallet = null;
    this.publicKey = null;
    this.devKeypair = null;
  }
}

export const walletKit = new StellarWalletsKitService();
export default walletKit;
