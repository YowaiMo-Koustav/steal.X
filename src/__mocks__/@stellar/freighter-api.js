module.exports = {
  __esModule: true,
  isConnected: jest.fn(() => Promise.resolve({ isConnected: true })),
  isAllowed: jest.fn(() => Promise.resolve({ isAllowed: true })),
  setAllowed: jest.fn(() => Promise.resolve({ isAllowed: true })),
  requestAccess: jest.fn(() => Promise.resolve({ address: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5' })),
  getAddress: jest.fn(() => Promise.resolve({ address: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5' })),
  getNetworkDetails: jest.fn(() => Promise.resolve({ network: 'TESTNET', networkUrl: 'https://horizon-testnet.stellar.org', networkPassphrase: 'Test SDF Network ; September 2015' })),
  signTransaction: jest.fn(() => Promise.resolve({
    signedTxXdr: 'AAAAAgAAAA...',
    signerAddress: 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5'
  }))
};
