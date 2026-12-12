use soroban_sdk::contracterror;

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum AegisError {
    AlreadyInitialized = 1,
    NotInitialized = 2,
    Unauthorized = 3,
    ContractPaused = 4,
    InvalidFeeBps = 5,
    InvalidParties = 6,
    InvalidMilestones = 7,
    InvalidAutoReleaseWindow = 8,
    DealNotFound = 9,
    InvalidDealStatus = 10,
    InvalidMilestoneIndex = 11,
    InvalidMilestoneStatus = 12,
    AutoReleaseNotReady = 13,
    InvalidSplitBps = 14,
    OracleNotConfigured = 15,
    OraclePriceUnavailable = 16,
    ZkKeyNotConfigured = 17,
    InvalidZkProof = 18,
}
