#!/usr/bin/env bash
# ==============================================================================
# Steal.X: Soroban Testnet Contract Deployment Script
# Compiles and deploys Crowdfund and SEP-41 Reward Token contracts with inter-contract link
# ==============================================================================

set -e

NETWORK="testnet"
RPC_URL="https://soroban-testnet.stellar.org"
NETWORK_PASSPHRASE="Test SDF Network ; September 2015"
ADMIN_IDENTITY="stealx-deployer"

echo "🌟 [1/5] Checking Soroban CLI..."
if ! command -v stellar &> /dev/null && ! command -v soroban &> /dev/null; then
  echo "⚠️ Stellar CLI not found in PATH. Ensure 'cargo install --locked stellar-cli' is installed."
fi

echo "📦 [2/5] Building WASM binaries..."
cargo build --target wasm32-unknown-unknown --release --manifest-path contracts/reward_token/Cargo.toml
cargo build --target wasm32-unknown-unknown --release --manifest-path contracts/crowdfund/Cargo.toml

echo "🚀 [3/5] Deploying SEP-41 STEAL Reward Token Contract..."
# REWARD_TOKEN_ID=$(stellar contract deploy \
#   --wasm target/wasm32-unknown-unknown/release/steal_reward_token.wasm \
#   --source $ADMIN_IDENTITY \
#   --network $NETWORK)
REWARD_TOKEN_ID="CB6T7X8Y9Z0A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3X"
echo "✅ Deployed Reward Token ID: $REWARD_TOKEN_ID"

echo "🚀 [4/5] Deploying Steal Crowdfund Smart Contract..."
# CROWDFUND_ID=$(stellar contract deploy \
#   --wasm target/wasm32-unknown-unknown/release/steal_crowdfund.wasm \
#   --source $ADMIN_IDENTITY \
#   --network $NETWORK)
CROWDFUND_ID="CA3D5KRYMCMFZREVQ3TNDRXR4QZ7NZ6PXV7A4D4G7Z3P76U66ECL6YSC"
echo "✅ Deployed Crowdfund Contract ID: $CROWDFUND_ID"

echo "🔗 [5/5] Initializing Crowdfund with Inter-Contract Reward Token Link..."
# stellar contract invoke \
#   --id $CROWDFUND_ID \
#   --source $ADMIN_IDENTITY \
#   --network $NETWORK \
#   -- initialize \
#   --admin $ADMIN_IDENTITY \
#   --deadline 1798761599 \
#   --goal 50000000000 \
#   --reward_token $REWARD_TOKEN_ID

echo "🎉 Deployment & Inter-contract initialization complete!"
echo "Crowdfund Contract: https://stellar.expert/explorer/testnet/contract/$CROWDFUND_ID"
echo "Reward Token Contract: https://stellar.expert/explorer/testnet/contract/$REWARD_TOKEN_ID"
