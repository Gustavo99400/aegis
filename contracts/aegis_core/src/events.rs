use soroban_sdk::{contractevent, Address, BytesN};

#[contractevent]
pub struct InitializedEvent {
    pub admin: Address,
    pub treasury: Address,
    pub fee_bps: u32,
}

#[contractevent]
pub struct PauseToggledEvent {
    pub paused: bool,
}

#[contractevent]
pub struct AdminTransferredEvent {
    pub previous_admin: Address,
    pub new_admin: Address,
}

#[contractevent]
pub struct FeeUpdatedEvent {
    pub treasury: Address,
    pub fee_bps: u32,
}

#[contractevent]
pub struct FxOracleConfiguredEvent {
    pub oracle: Address,
}

#[contractevent]
pub struct DealCreatedEvent {
    pub deal_id: u64,
    pub client: Address,
    pub provider: Address,
    pub token: Address,
    pub total_amount: i128,
    pub funded: bool,
}

#[contractevent]
pub struct DealFundedEvent {
    pub deal_id: u64,
    pub client: Address,
    pub total_amount: i128,
}

#[contractevent]
pub struct DealCancelledEvent {
    pub deal_id: u64,
    pub cancelled_by: Address,
}

#[contractevent]
pub struct MilestoneSubmittedEvent {
    pub deal_id: u64,
    pub milestone_index: u32,
    pub evidence_hash: BytesN<32>,
    pub unlock_at: u64,
    pub zk_verified: bool,
}

#[contractevent]
pub struct MilestoneReleasedEvent {
    pub deal_id: u64,
    pub milestone_index: u32,
    pub provider_payout: i128,
    pub protocol_fee: i128,
    pub auto_released: bool,
}

#[contractevent]
pub struct MilestoneRefundedEvent {
    pub deal_id: u64,
    pub milestone_index: u32,
    pub client_refund: i128,
}

#[contractevent]
pub struct MilestoneDisputedEvent {
    pub deal_id: u64,
    pub milestone_index: u32,
    pub disputed_by: Address,
}

#[contractevent]
pub struct DisputeResolvedEvent {
    pub deal_id: u64,
    pub milestone_index: u32,
    pub provider_bps: u32,
    pub provider_payout: i128,
    pub client_refund: i128,
    pub protocol_fee: i128,
}
