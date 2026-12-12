use soroban_sdk::{contracttype, Address, BytesN, String, Symbol, Vec};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ProtocolConfig {
    pub admin: Address,
    pub treasury: Address,
    pub fee_bps: u32,
    pub paused: bool,
    pub version: u32,
}

#[contracttype]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum DealStatus {
    Draft = 0,
    Active = 1,
    Completed = 2,
    Cancelled = 3,
}

#[contracttype]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum MilestoneStatus {
    Pending = 0,
    Submitted = 1,
    Approved = 2,
    AutoReleased = 3,
    Disputed = 4,
    Resolved = 5,
    Refunded = 6,
}

impl MilestoneStatus {
    pub fn is_settled(&self) -> bool {
        matches!(
            self,
            MilestoneStatus::Approved
                | MilestoneStatus::AutoReleased
                | MilestoneStatus::Resolved
                | MilestoneStatus::Refunded
        )
    }
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct MilestoneInput {
    pub title: String,
    pub amount: i128,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Milestone {
    pub title: String,
    pub amount: i128,
    pub status: MilestoneStatus,
    pub evidence_hash: Option<BytesN<32>>,
    pub delivery_note: String,
    pub submitted_at: u64,
    pub zk_verified: bool,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct EscrowDeal {
    pub id: u64,
    pub title: String,
    pub client: Address,
    pub provider: Address,
    pub arbiter: Address,
    pub token: Address,
    pub total_amount: i128,
    pub settled_amount: i128,
    pub auto_release_secs: u64,
    pub status: DealStatus,
    pub created_at: u64,
    pub milestones: Vec<Milestone>,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct CreateDealParams {
    pub creator: Address,
    pub client: Address,
    pub provider: Address,
    pub arbiter: Address,
    pub token: Address,
    pub title: String,
    pub milestones: Vec<MilestoneInput>,
    pub auto_release_secs: u64,
    pub fund_now: bool,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct UserStats {
    pub deals_completed: u32,
    pub volume_settled: i128,
    pub disputes_involved: u32,
}

/// Reflector SEP-40 on-chain FX equivalence quote for a milestone.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct FxMilestoneQuote {
    pub deal_id: u64,
    pub milestone_index: u32,
    pub token_amount: i128,
    pub fiat_symbol: Symbol,
    pub oracle_price: i128,
    pub oracle_decimals: u32,
    pub local_amount_stroops: i128,
    pub oracle_timestamp: u64,
}

/// BN254 Groth16 Verification Key for confidential milestone / invoice compliance proofs.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Groth16VerificationKey {
    pub alpha_g1: BytesN<64>,
    pub beta_g2: BytesN<128>,
    pub gamma_g2: BytesN<128>,
    pub delta_g2: BytesN<128>,
    pub ic0_g1: BytesN<64>,
    pub ic1_g1: BytesN<64>,
}

/// BN254 Groth16 proof submitted to prove milestone fulfillment confidentially.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ZkDeliveryProof {
    pub a_g1: BytesN<64>,
    pub b_g2: BytesN<128>,
    pub c_g1: BytesN<64>,
    pub public_commitment: BytesN<32>,
}

/// Trustless Work Multi-Release Escrow role-compatible projection.
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct TrustlessWorkRolesView {
    pub engagement_id: u64,
    pub title: String,
    pub service_provider: Address,
    pub approver: Address,
    pub release_signer: Address,
    pub dispute_resolver: Address,
    pub platform_address: Address,
    pub platform_fee_bps: u32,
    pub token: Address,
    pub total_amount: i128,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum DataKey {
    Config,
    FxOracle,
    ZkVk,
    DealCount,
    Deal(u64),
    ClientDeals(Address),
    ProviderDeals(Address),
    ArbiterDeals(Address),
    UserStats(Address),
}
