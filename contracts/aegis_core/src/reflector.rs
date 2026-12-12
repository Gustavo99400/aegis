use soroban_sdk::{contractclient, contracttype, Address, Env, Symbol};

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

/// Standard SEP-0040 Reflector Network Oracle Interface on Stellar Soroban.
/// Testnet Fiat FX Oracle: `CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W`
/// Mainnet Fiat FX Oracle: `CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC`
#[contractclient(name = "ReflectorOracleClient")]
#[allow(dead_code)]
pub trait ReflectorOracleTrait {
    fn lastprice(env: Env, asset: ReflectorAsset) -> Option<ReflectorPriceData>;
    fn decimals(env: Env) -> u32;
}
