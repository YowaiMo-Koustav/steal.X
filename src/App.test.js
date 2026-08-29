import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import App from "./App";
import * as freighterApi from "@stellar/freighter-api";
import * as stellarSdk from "@stellar/stellar-sdk";

jest.mock("@stellar/freighter-api");
jest.mock("@stellar/stellar-sdk");

describe("Steal.X • Production Soroban Protocol", () => {
  beforeEach(() => {
    freighterApi.isConnected.mockResolvedValue({ isConnected: true });
    freighterApi.isAllowed.mockResolvedValue({ isAllowed: true });
    freighterApi.setAllowed.mockResolvedValue({ isAllowed: true });
    freighterApi.requestAccess.mockResolvedValue({ address: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5" });
    freighterApi.getAddress.mockResolvedValue({ address: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5" });
    freighterApi.getNetworkDetails.mockResolvedValue({
      network: "TESTNET",
      networkUrl: "https://horizon-testnet.stellar.org",
      networkPassphrase: "Test SDF Network ; September 2015"
    });
    freighterApi.signTransaction.mockResolvedValue({
      signedTxXdr: "AAAAAgAAAA...",
      signerAddress: "GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5"
    });

    stellarSdk.Horizon.Server.mockImplementation(() => ({
      loadAccount: jest.fn().mockResolvedValue({
        balances: [{ asset_type: "native", balance: "10000.00" }]
      }),
      submitTransaction: jest.fn().mockResolvedValue({
        hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
        ledger: 1234567,
        successful: true
      }),
      transactions: jest.fn().mockReturnValue({
        forAccount: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        call: jest.fn().mockResolvedValue({
          records: [
            {
              id: "tx1",
              hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
              ledger_attr: 1234567,
              created_at: "2026-08-29T12:00:00Z",
              operation_count: 1,
              memo: "Protocol Grant Pledge"
            }
          ]
        })
      })
    }));

    stellarSdk.Asset.native = jest.fn(() => ({ isNative: () => true }));
    stellarSdk.Operation.payment = jest.fn(() => ({}));
    stellarSdk.Operation.createAccount = jest.fn(() => ({}));
    stellarSdk.Memo.text = jest.fn(() => ({}));
    stellarSdk.Networks = { TESTNET: "Test SDF Network ; September 2015" };
    stellarSdk.BASE_FEE = "100";

    stellarSdk.TransactionBuilder.mockImplementation(function() {
      return {
        addOperation: jest.fn().mockReturnThis(),
        setTimeout: jest.fn().mockReturnThis(),
        addMemo: jest.fn().mockReturnThis(),
        build: jest.fn().mockReturnValue({ toXDR: () => "AAAAAgAAAA..." })
      };
    });
    stellarSdk.TransactionBuilder.fromXDR = jest.fn().mockReturnValue({
      sign: jest.fn(),
      toXDR: () => "AAAAAgAAAA..."
    });

    stellarSdk.StrKey.isValidEd25519PublicKey.mockImplementation((k) =>
      Boolean(k && k.length === 56 && k.startsWith("G"))
    );
  });

  test("renders initial protocol state with connection prompt", () => {
    render(<App />);
    const protocolHeading = screen.getByText(/Decentralized Funding & /i);
    expect(protocolHeading).toBeInTheDocument();

    const connectButtons = screen.getAllByRole("button", { name: /Connect (Stellar )?Wallet/i });
    expect(connectButtons.length).toBeGreaterThan(0);
  });

  test("connects multi-wallet and loads Inter-Contract Crowdfund dashboard", async () => {
    render(<App />);
    const connectButtons = screen.getAllByRole("button", { name: /Connect (Stellar )?Wallet/i });

    await act(async () => {
      fireEvent.click(connectButtons[0]);
    });

    expect(screen.getAllByText(/StellarWalletsKit/i).length).toBeGreaterThan(0);
    const freighterOption = screen.getByText("Freighter", { selector: "strong" }).closest(".wallet-option-card");
    await act(async () => {
      fireEvent.click(freighterOption);
    });

    await waitFor(() => {
      expect(screen.getByText(/Grant Vault & Rewards/i)).toBeInTheDocument();
    });

    // Check dual contract cards & tiers
    await waitFor(() => {
      expect(screen.getByText(/Cross-Contract Linked/i)).toBeInTheDocument();
      expect(screen.getByText(/Backer Tiers & Cross-Contract Token Rewards/i)).toBeInTheDocument();
    });
  });

  test("interacts with pledge flow and triggers Inter-Contract STEAL token minting", async () => {
    render(<App />);
    const connectButtons = screen.getAllByRole("button", { name: /Connect (Stellar )?Wallet/i });

    await act(async () => {
      fireEvent.click(connectButtons[0]);
    });

    const freighterOption = screen.getByText("Freighter", { selector: "strong" }).closest(".wallet-option-card");
    await act(async () => {
      fireEvent.click(freighterOption);
    });

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Pledge 50 XLM/i })).toBeInTheDocument();
    });

    const pledgeBtn = screen.getByRole("button", { name: /Pledge 50 XLM/i });
    await act(async () => {
      fireEvent.click(pledgeBtn);
    });

    await waitFor(() => {
      expect(screen.getByText(/Contract Invocation & Token Mint Successful/i)).toBeInTheDocument();
      expect(screen.getByText(/STEAL Governance Tokens/i)).toBeInTheDocument();
    });
  });

  test("handles Error Type 1: Wallet Not Found gracefully", async () => {
    freighterApi.isConnected.mockResolvedValueOnce({ isConnected: false });

    render(<App />);
    const connectButtons = screen.getAllByRole("button", { name: /Connect (Stellar )?Wallet/i });

    await act(async () => {
      fireEvent.click(connectButtons[0]);
    });

    const freighterOption = screen.getByText("Freighter", { selector: "strong" }).closest(".wallet-option-card");
    await act(async () => {
      fireEvent.click(freighterOption);
    });

    await waitFor(() => {
      expect(screen.getByText(/Wallet not found/i)).toBeInTheDocument();
    });
  });

  test("handles Error Type 2: User Signature Cancelled gracefully", async () => {
    freighterApi.signTransaction.mockRejectedValueOnce(new Error("User declined transaction"));

    render(<App />);
    const connectButtons = screen.getAllByRole("button", { name: /Connect (Stellar )?Wallet/i });

    await act(async () => {
      fireEvent.click(connectButtons[0]);
    });

    const freighterOption = screen.getByText("Freighter", { selector: "strong" }).closest(".wallet-option-card");
    await act(async () => {
      fireEvent.click(freighterOption);
    });

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Pledge 50 XLM/i })).toBeInTheDocument();
    });

    const pledgeBtn = screen.getByRole("button", { name: /Pledge 50 XLM/i });
    await act(async () => {
      fireEvent.click(pledgeBtn);
    });

    await waitFor(() => {
      expect(screen.getByText(/Transaction Signature Rejected/i)).toBeInTheDocument();
    });
  });

  test("navigates tabs to Live Activity Feed and Ledger Activity", async () => {
    render(<App />);
    const connectButtons = screen.getAllByRole("button", { name: /Connect (Stellar )?Wallet/i });

    await act(async () => {
      fireEvent.click(connectButtons[0]);
    });

    const freighterOption = screen.getByText("Freighter", { selector: "strong" }).closest(".wallet-option-card");
    await act(async () => {
      fireEvent.click(freighterOption);
    });

    await waitFor(() => {
      expect(screen.getByText(/Live Activity Feed/i)).toBeInTheDocument();
    });

    const feedTab = screen.getByText(/Live Activity Feed/i);
    await act(async () => {
      fireEvent.click(feedTab);
    });

    expect(screen.getByText(/Soroban RPC Streaming/i)).toBeInTheDocument();
  });
});
