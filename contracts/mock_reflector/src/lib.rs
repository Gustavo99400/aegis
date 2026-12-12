#![no_std]

use soroban_sdk::{contract, contractimpl, contracttype, Address, Env, Symbol};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum ReflectorAsset {
    Stellar(Address),
    Other(Symbol),
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ReflectorPriceData {
    pub price: i128,
    pub timestamp: u64,
}

#[contracttype]
pub enum OracleKey {
    Rate(Symbol),
}

/// SEP-0040 compatible Reflector FX Oracle mock for deterministic local/testnet testing.
/// Mirrors Reflector's 14-decimal price representation (`lastprice`, `decimals`).
#[contract]
pub struct MockReflectorOracle;

#[contractimpl]
impl MockReflectorOracle {
    pub fn set_price(env: Env, symbol: Symbol, price: i128, timestamp: u64) {
        env.storage().instance().set(
            &OracleKey::Rate(symbol),
            &ReflectorPriceData { price, timestamp },
        );
    }

    pub fn decimals(_env: Env) -> u32 {
        14
    }

    pub fn lastprice(env: Env, asset: ReflectorAsset) -> Option<ReflectorPriceData> {
        match asset {
            ReflectorAsset::Other(sym) => env.storage().instance().get(&OracleKey::Rate(sym)),
            ReflectorAsset::Stellar(_) => None,
        }
    }
}
