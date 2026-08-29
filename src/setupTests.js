import '@testing-library/jest-dom';

// Suppress expected console.error outputs from error handling tests
const originalConsoleError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Wallet connection error') ||
        args[0].includes('Pledge failed') ||
        args[0].includes('Error: User declined') ||
        args[0].includes('Error: Freighter extension is not installed'))
    ) {
      return;
    }
    originalConsoleError(...args);
  };
});

afterAll(() => {
  console.error = originalConsoleError;
});

jest.mock('@stellar/freighter-api', () => ({
  isConnected: jest.fn().mockResolvedValue({ isConnected: true }),
  isAllowed: jest.fn().mockResolvedValue({ isAllowed: true }),
  setAllowed: jest.fn().mockResolvedValue({ isAllowed: true }),
  requestAccess: jest.fn().mockResolvedValue({ address: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5' }),
  getAddress: jest.fn().mockResolvedValue({ address: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5' }),
  getNetworkDetails: jest.fn().mockResolvedValue({ network: 'TESTNET', networkUrl: 'https://horizon-testnet.stellar.org' }),
  signTransaction: jest.fn().mockResolvedValue({
    signedTxXdr: 'AAAAAgAAAA...',
    signerAddress: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5'
  })
}));

jest.mock('@stellar/stellar-sdk', () => {
  return {
    Horizon: {
      Server: jest.fn().mockImplementation(() => ({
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
                memo: 'Test Memo'
              }
            ]
          })
        })
      }))
    },
    Networks: { TESTNET: 'Test SDF Network ; September 2015' },
    BASE_FEE: '100',
    Asset: { native: jest.fn().mockReturnValue({ isNative: () => true }) },
    Operation: {
      payment: jest.fn().mockReturnValue({}),
      createAccount: jest.fn().mockReturnValue({})
    },
    Memo: { text: jest.fn().mockReturnValue({}) },
    StrKey: {
      isValidEd25519PublicKey: jest.fn((k) => Boolean(k && k.length === 56 && k.startsWith('G')))
    },
    TransactionBuilder: Object.assign(
      jest.fn().mockImplementation(() => ({
        addOperation: jest.fn().mockReturnThis(),
        setTimeout: jest.fn().mockReturnThis(),
        addMemo: jest.fn().mockReturnThis(),
        build: jest.fn().mockReturnValue({ toXDR: () => 'AAAAAgAAAA...' })
      })),
      {
        fromXDR: jest.fn().mockReturnValue({})
      }
    )
  };
});
