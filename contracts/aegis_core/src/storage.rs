use soroban_sdk::{Address, Env, Vec};

use crate::errors::AegisError;
use crate::types::{
    DataKey, EscrowDeal, Groth16VerificationKey, ProtocolConfig, UserStats,
};

pub const INSTANCE_LIFETIME_THRESHOLD: u32 = 17_280; // ~1 day
pub const INSTANCE_BUMP_AMOUNT: u32 = 518_400; // ~30 days

pub const PERSISTENT_LIFETIME_THRESHOLD: u32 = 172_800; // ~10 days
pub const PERSISTENT_BUMP_AMOUNT: u32 = 1_555_200; // ~90 days

pub fn extend_instance(env: &Env) {
    env.storage()
        .instance()
        .extend_ttl(INSTANCE_LIFETIME_THRESHOLD, INSTANCE_BUMP_AMOUNT);
}

fn extend_persistent(env: &Env, key: &DataKey) {
    if env.storage().persistent().has(key) {
        env.storage().persistent().extend_ttl(
            key,
            PERSISTENT_LIFETIME_THRESHOLD,
            PERSISTENT_BUMP_AMOUNT,
        );
    }
}

pub fn has_config(env: &Env) -> bool {
    env.storage().instance().has(&DataKey::Config)
}

pub fn read_config(env: &Env) -> Result<ProtocolConfig, AegisError> {
    env.storage()
        .instance()
        .get(&DataKey::Config)
        .ok_or(AegisError::NotInitialized)
}

pub fn write_config(env: &Env, config: &ProtocolConfig) {
    env.storage().instance().set(&DataKey::Config, config);
    extend_instance(env);
}

pub fn read_fx_oracle(env: &Env) -> Result<Address, AegisError> {
    env.storage()
        .instance()
        .get(&DataKey::FxOracle)
        .ok_or(AegisError::OracleNotConfigured)
}

pub fn write_fx_oracle(env: &Env, oracle: &Address) {
    env.storage().instance().set(&DataKey::FxOracle, oracle);
    extend_instance(env);
}

pub fn read_zk_vk(env: &Env) -> Result<Groth16VerificationKey, AegisError> {
    env.storage()
        .instance()
        .get(&DataKey::ZkVk)
        .ok_or(AegisError::ZkKeyNotConfigured)
}

pub fn write_zk_vk(env: &Env, vk: &Groth16VerificationKey) {
    env.storage().instance().set(&DataKey::ZkVk, vk);
    extend_instance(env);
}

pub fn next_deal_id(env: &Env) -> u64 {
    let current: u64 = env
        .storage()
        .instance()
        .get(&DataKey::DealCount)
        .unwrap_or(0);
    let next = current + 1;
    env.storage().instance().set(&DataKey::DealCount, &next);
    extend_instance(env);
    next
}

pub fn read_deal_count(env: &Env) -> u64 {
    env.storage()
        .instance()
        .get(&DataKey::DealCount)
        .unwrap_or(0)
}

pub fn read_deal(env: &Env, deal_id: u64) -> Result<EscrowDeal, AegisError> {
    let key = DataKey::Deal(deal_id);
    let deal = env
        .storage()
        .persistent()
        .get(&key)
        .ok_or(AegisError::DealNotFound)?;
    extend_persistent(env, &key);
    Ok(deal)
}

pub fn write_deal(env: &Env, deal: &EscrowDeal) {
    let key = DataKey::Deal(deal.id);
    env.storage().persistent().set(&key, deal);
    extend_persistent(env, &key);
}

pub fn append_index(env: &Env, key: DataKey, deal_id: u64) {
    let mut ids: Vec<u64> = env
        .storage()
        .persistent()
        .get(&key)
        .unwrap_or_else(|| Vec::new(env));
    ids.push_back(deal_id);
    env.storage().persistent().set(&key, &ids);
    extend_persistent(env, &key);
}

pub fn read_index(env: &Env, key: DataKey) -> Vec<u64> {
    let ids: Vec<u64> = env
        .storage()
        .persistent()
        .get(&key)
        .unwrap_or_else(|| Vec::new(env));
    extend_persistent(env, &key);
    ids
}

pub fn read_user_stats(env: &Env, user: &Address) -> UserStats {
    let key = DataKey::UserStats(user.clone());
    let stats = env
        .storage()
        .persistent()
        .get(&key)
        .unwrap_or(UserStats {
            deals_completed: 0,
            volume_settled: 0,
            disputes_involved: 0,
        });
    extend_persistent(env, &key);
    stats
}

pub fn write_user_stats(env: &Env, user: &Address, stats: &UserStats) {
    let key = DataKey::UserStats(user.clone());
    env.storage().persistent().set(&key, stats);
    extend_persistent(env, &key);
}
