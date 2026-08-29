#![no_std]
use soroban_sdk::{
    contract, contracterror, contractimpl, contracttype, symbol_short,
    token, Address, Env, String, Symbol
};

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    NotInitialized = 1,
    AlreadyInitialized = 2,
    DeadlinePassed = 3,
    GoalNotReached = 4,
    InvalidAmount = 5,
    Unauthorized = 6,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum DataKey {
    Admin,
    Deadline,
    Goal,
    TotalPledged,
    BackerCount,
    RewardToken,
    Pledges(Address),
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CampaignState {
    pub admin: Address,
    pub deadline: u64,
    pub goal: i128,
    pub total_pledged: i128,
    pub backer_count: u32,
    pub reward_token: Address,
}

const REWARD_MULTIPLIER: i128 = 10; // 1 XLM pledge = 10 STEAL Governance Reward Tokens

#[contract]
pub struct CrowdfundContract;

#[contractimpl]
impl CrowdfundContract {
    /// Initializes the Crowdfunding Campaign
    pub fn initialize(
        env: Env,
        admin: Address,
        deadline: u64,
        goal: i128,
        reward_token: Address,
    ) -> Result<(), Error> {
        if env.storage().instance().has(&DataKey::Admin) {
            return Err(Error::AlreadyInitialized);
        }

        env.storage().instance().set(&DataKey::Admin, &admin);
        env.storage().instance().set(&DataKey::Deadline, &deadline);
        env.storage().instance().set(&DataKey::Goal, &goal);
        env.storage().instance().set(&DataKey::TotalPledged, &0i128);
        env.storage().instance().set(&DataKey::BackerCount, &0u32);
        env.storage().instance().set(&DataKey::RewardToken, &reward_token);

        Ok(())
    }

    /// Pledges XLM to the campaign and triggers Inter-Contract call to mint STEAL reward tokens
    pub fn pledge(
        env: Env,
        donor: Address,
        amount: i128,
        note: String,
    ) -> Result<(), Error> {
        donor.require_auth();

        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }

        let deadline: u64 = env.storage().instance().get(&DataKey::Deadline).ok_or(Error::NotInitialized)?;
        if env.ledger().timestamp() > deadline {
            return Err(Error::DeadlinePassed);
        }

        // Update campaign pledged total and backer metrics
        let mut total: i128 = env.storage().instance().get(&DataKey::TotalPledged).unwrap_or(0);
        let mut backers: u32 = env.storage().instance().get(&DataKey::BackerCount).unwrap_or(0);

        let previous_pledge: i128 = env.storage().persistent().get(&DataKey::Pledges(donor.clone())).unwrap_or(0);
        if previous_pledge == 0 {
            backers += 1;
            env.storage().instance().set(&DataKey::BackerCount, &backers);
        }

        let new_pledge = previous_pledge + amount;
        total += amount;

        env.storage().persistent().set(&DataKey::Pledges(donor.clone()), &new_pledge);
        env.storage().instance().set(&DataKey::TotalPledged, &total);

        // --- INTER-CONTRACT COMMUNICATION ---
        // Call the SEP-41 Reward Token Contract to mint governance tokens directly to the donor
        let reward_token_id: Address = env.storage().instance().get(&DataKey::RewardToken).ok_or(Error::NotInitialized)?;
        let reward_client = token::Client::new(&env, &reward_token_id);
        let reward_tokens_to_mint = amount * REWARD_MULTIPLIER;
        reward_client.mint(&donor, &reward_tokens_to_mint);

        // Emit Soroban Contract Event
        env.events().publish(
            (symbol_short!("pledge"), donor),
            (amount, reward_tokens_to_mint, note),
        );

        Ok(())
    }

    /// Reads campaign state
    pub fn get_state(env: Env) -> Result<CampaignState, Error> {
        let admin: Address = env.storage().instance().get(&DataKey::Admin).ok_or(Error::NotInitialized)?;
        let deadline: u64 = env.storage().instance().get(&DataKey::Deadline).unwrap();
        let goal: i128 = env.storage().instance().get(&DataKey::Goal).unwrap();
        let total_pledged: i128 = env.storage().instance().get(&DataKey::TotalPledged).unwrap();
        let backer_count: u32 = env.storage().instance().get(&DataKey::BackerCount).unwrap();
        let reward_token: Address = env.storage().instance().get(&DataKey::RewardToken).unwrap();

        Ok(CampaignState {
            admin,
            deadline,
            goal,
            total_pledged,
            backer_count,
            reward_token,
        })
    }

    /// Admin claims milestone funds once goal is reached
    pub fn claim_milestone_funds(env: Env, admin: Address) -> Result<(), Error> {
        admin.require_auth();

        let stored_admin: Address = env.storage().instance().get(&DataKey::Admin).ok_or(Error::NotInitialized)?;
        if admin != stored_admin {
            return Err(Error::Unauthorized);
        }

        let total: i128 = env.storage().instance().get(&DataKey::TotalPledged).unwrap_or(0);
        let goal: i128 = env.storage().instance().get(&DataKey::Goal).unwrap_or(0);

        if total < goal {
            return Err(Error::GoalNotReached);
        }

        env.events().publish(
            (symbol_short!("claim"), admin),
            total,
        );

        Ok(())
    }
}
