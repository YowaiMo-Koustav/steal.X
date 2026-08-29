import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import App from './App';
import * as freighterApi from '@stellar/freighter-api';
import * as stellarSdk from '@stellar/stellar-sdk';

jest.mock('@stellar/freighter-api');
jest.mock('@stellar/stellar-sdk');

describe('Level 1 - White Belt Stellar dApp', () => {
  beforeEach(() => {
    // Setup Freighter mock responses
    freighterApi.isConnected.mockResolvedValue({ isConnected: true });
    freighterApi.isAllowed.mockResolvedValue({ isAllowed: true });
    freighterApi.setAllowed.mockResolvedValue({ isAllowed: true });
    freighterApi.requestAccess.mockResolvedValue({ address: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5' });
    freighterApi.getAddress.mockResolvedValue({ address: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5' });
    freighterApi.getNetworkDetails.mockResolvedValue({
      network: 'TESTNET',
      networkUrl: 'https://horizon-testnet.stellar.org',
      networkPassphrase: 'Test SDF Network ; September 2015'
    });
    freighterApi.signTransaction.mockResolvedValue({
      signedTxXdr: 'AAAAAgAAAA...',
      signerAddress: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5'
    });

    // Setup Stellar SDK Horizon Server mock
    stellarSdk.Horizon.Server.mockImplementation(() => ({
      loadAccount: jest.fn().mockResolvedValue({
        balances: [{ asset_type: 'native', balance: '10000.00' }]
      }),
      submitTransaction: jest.fn().mockResolvedValue({
        hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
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
              id: 'tx1',
              hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
              ledger_attr: 1234567,
              created_at: '2026-08-29T12:00:00Z',
              operation_count: 1,
              memo: 'Level 1 Payment'
            }
          ]
        })
      })
    }));

    stellarSdk.StrKey.isValidEd25519PublicKey.mockImplementation((k) =>
      Boolean(k && k.length === 56 && k.startsWith('G'))
    );
  });

  test('renders initial unconnected state with Level 1 milestones', () => {
    render(<App />);
    const levelTags = screen.getAllByText(/Level 1/i);
    expect(levelTags.length).toBeGreaterThan(0);

    const connectButtons = screen.getAllByRole('button', { name: /Connect Freighter Wallet/i });
    expect(connectButtons.length).toBeGreaterThan(0);
  });

  test('connects wallet, displays balance, tabs and interacts with Send Payment', async () => {
    render(<App />);
    const connectButtons = screen.getAllByRole('button', { name: /Connect Freighter Wallet/i });

    await act(async () => {
      fireEvent.click(connectButtons[0]);
    });

    await waitFor(() => {
      expect(screen.getByText(/Account & Faucet/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/Send XLM Payment/i)).toBeInTheDocument();
    expect(screen.getByText(/Ledger Activity/i)).toBeInTheDocument();

    // Check balance display (10,000.00 XLM)
    expect(screen.getAllByText(/10,000.00/i).length).toBeGreaterThan(0);

    // Switch to Send XLM Payment tab
    const sendTab = screen.getByText(/Send XLM Payment/i);
    await act(async () => {
      fireEvent.click(sendTab);
    });

    expect(screen.getByLabelText(/Recipient Public Key/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Amount \(XLM\)/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign & Send with Freighter/i })).toBeInTheDocument();
  });
});
