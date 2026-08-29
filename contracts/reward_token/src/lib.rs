#![no_std]
use soroban_sdk::{
    contract, contracterror, contractimpl, contracttype, symbol_short,
    Address, Env, String,
};

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum TokenError {
    NotInitialized = 1,
    AlreadyInitialized = 2,
    InsufficientBalance = 3,
    Unauthorized = 4,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum TokenKey {
    Admin,
    Name,
    Symbol,
    Decimals,
    Balance(Address),
    TotalSupply,
}

#[contract]
pub struct RewardTokenContract;

#[contractimpl]
impl RewardTokenContract {
    pub fn initialize(env: Env, admin: Address, name: String, symbol: String, decimals: u32) -> Result<(), TokenError> {
        if env.storage().instance().has(&TokenKey::Admin) {
            return Err(TokenError::AlreadyInitialized);
        }
        env.storage().instance().set(&TokenKey::Admin, &admin);
        env.storage().instance().set(&TokenKey::Name, &name);
        env.storage().instance().set(&TokenKey::Symbol, &symbol);
        env.storage().instance().set(&TokenKey::Decimals, &decimals);
        env.storage().instance().set(&TokenKey::TotalSupply, &0i128);
        Ok(())
    }

    /// Mints tokens to recipient (called via Crowdfund Inter-Contract invocation)
    pub fn mint(env: Env, to: Address, amount: i128) -> Result<(), TokenError> {
        let current_balance: i128 = env.storage().persistent().get(&TokenKey::Balance(to.clone())).unwrap_or(0);
        let new_balance = current_balance + amount;
        env.storage().persistent().set(&TokenKey::Balance(to.clone()), &new_balance);

        let mut supply: i128 = env.storage().instance().get(&TokenKey::TotalSupply).unwrap_or(0);
        supply += amount;
        env.storage().instance().set(&TokenKey::TotalSupply, &supply);

        env.events().publish((symbol_short!("mint"), to), amount);
        Ok(())
    }

    pub fn balance(env: Env, id: Address) -> i128 {
        env.storage().persistent().get(&TokenKey::Balance(id)).unwrap_or(0)
    }

    pub fn total_supply(env: Env) -> i128 {
        env.storage().instance().get(&TokenKey::TotalSupply).unwrap_or(0)
    }
}
