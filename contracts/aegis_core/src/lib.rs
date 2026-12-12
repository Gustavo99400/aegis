#![no_std]

mod errors;
mod events;
mod reflector;
mod storage;
mod types;
mod zk;

pub use errors::AegisError;
pub use reflector::{ReflectorAsset, ReflectorOracleClient, ReflectorPriceData};
pub use types::{
    CreateDealParams, DataKey, DealStatus, EscrowDeal, FxMilestoneQuote, Groth16VerificationKey,
    Milestone, MilestoneInput, MilestoneStatus, ProtocolConfig, TrustlessWorkRolesView, UserStats,
    ZkDeliveryProof,
};

use soroban_sdk::{
    contract, contractimpl, token::TokenClient, Address, BytesN, Env, String, Symbol, Vec,
};

use events::{
    AdminTransferredEvent, DealCancelledEvent, DealCreatedEvent, DealFundedEvent,
    DisputeResolvedEvent, FeeUpdatedEvent, FxOracleConfiguredEvent, InitializedEvent,
    MilestoneDisputedEvent, MilestoneRefundedEvent, MilestoneReleasedEvent,
    MilestoneSubmittedEvent, PauseToggledEvent,
};

const CONTRACT_VERSION: u32 = 2;
const MAX_FEE_BPS: u32 = 500;
const BPS_DENOMINATOR: i128 = 10_000;
const MIN_AUTO_RELEASE_SECS: u64 = 30;
const MAX_MILESTONES: u32 = 20;

#[contract]
pub struct AegisCore;

#[contractimpl]
impl AegisCore {
    // ========================================================================
    // 1. Protocol Administration & Ecosystem Configuration
    // ========================================================================

    pub fn initialize(
        env: Env,
        admin: Address,
        treasury: Address,
        fee_bps: u32,
    ) -> Result<(), AegisError> {
        if storage::has_config(&env) {
            return Err(AegisError::AlreadyInitialized);
        }
        if fee_bps > MAX_FEE_BPS {
            return Err(AegisError::InvalidFeeBps);
        }

        admin.require_auth();

        let config = ProtocolConfig {
            admin: admin.clone(),
            treasury: treasury.clone(),
            fee_bps,
            paused: false,
            version: CONTRACT_VERSION,
        };
        storage::write_config(&env, &config);

        InitializedEvent {
            admin,
            treasury,
            fee_bps,
        }
        .publish(&env);

        Ok(())
    }

    pub fn get_config(env: Env) -> Result<ProtocolConfig, AegisError> {
        storage::read_config(&env)
    }

    pub fn get_admin(env: Env) -> Result<Address, AegisError> {
        Ok(storage::read_config(&env)?.admin)
    }

    pub fn is_paused(env: Env) -> bool {
        storage::read_config(&env)
            .map(|c| c.paused)
            .unwrap_or(false)
    }

    pub fn set_paused(env: Env, paused: bool) -> Result<(), AegisError> {
        let mut config = storage::read_config(&env)?;
        config.admin.require_auth();

        config.paused = paused;
        storage::write_config(&env, &config);
        PauseToggledEvent { paused }.publish(&env);
        Ok(())
    }

    pub fn update_fee(env: Env, treasury: Address, fee_bps: u32) -> Result<(), AegisError> {
        if fee_bps > MAX_FEE_BPS {
            return Err(AegisError::InvalidFeeBps);
        }
        let mut config = storage::read_config(&env)?;
        config.admin.require_auth();

        config.treasury = treasury.clone();
        config.fee_bps = fee_bps;
        storage::write_config(&env, &config);

        FeeUpdatedEvent { treasury, fee_bps }.publish(&env);
        Ok(())
    }

    pub fn transfer_admin(env: Env, new_admin: Address) -> Result<(), AegisError> {
        let mut config = storage::read_config(&env)?;
        let previous_admin = config.admin.clone();
        previous_admin.require_auth();
        new_admin.require_auth();

        config.admin = new_admin.clone();
        storage::write_config(&env, &config);

        AdminTransferredEvent {
            previous_admin,
            new_admin,
        }
        .publish(&env);
        Ok(())
    }

    /// Configures the SEP-0040 Reflector FX Oracle contract address on Stellar.
    pub fn set_fx_oracle(env: Env, oracle: Address) -> Result<(), AegisError> {
        let config = storage::read_config(&env)?;
        config.admin.require_auth();
        storage::write_fx_oracle(&env, &oracle);
        FxOracleConfiguredEvent { oracle }.publish(&env);
        Ok(())
    }

    /// Configures the BN254 Groth16 Verification Key used for ZK milestone compliance proofs.
    pub fn set_zk_verification_key(
        env: Env,
        vk: Groth16VerificationKey,
    ) -> Result<(), AegisError> {
        let config = storage::read_config(&env)?;
        config.admin.require_auth();
        storage::write_zk_vk(&env, &vk);
        Ok(())
    }

    pub fn version(env: Env) -> u32 {
        storage::read_config(&env)
            .map(|c| c.version)
            .unwrap_or(CONTRACT_VERSION)
    }

    // ========================================================================
    // 2. Escrow Lifecycle: Creation, Funding & Payment Links (SEP-41 + Passkeys)
    // ========================================================================

    pub fn create_deal(env: Env, params: CreateDealParams) -> Result<u64, AegisError> {
        let _config = Self::require_active(&env)?;

        if params.creator != params.client && params.creator != params.provider {
            return Err(AegisError::Unauthorized);
        }
        params.creator.require_auth();

        if params.client == params.provider
            || params.arbiter == params.client
            || params.arbiter == params.provider
        {
            return Err(AegisError::InvalidParties);
        }

        if params.auto_release_secs < MIN_AUTO_RELEASE_SECS {
            return Err(AegisError::InvalidAutoReleaseWindow);
        }

        let count = params.milestones.len();
        if count == 0 || count > MAX_MILESTONES {
            return Err(AegisError::InvalidMilestones);
        }

        let mut milestones = Vec::new(&env);
        let mut total_amount: i128 = 0;
        let empty_note = String::from_str(&env, "");

        for input in params.milestones.iter() {
            if input.amount <= 0 {
                return Err(AegisError::InvalidMilestones);
            }
            total_amount = total_amount
                .checked_add(input.amount)
                .ok_or(AegisError::InvalidMilestones)?;

            milestones.push_back(Milestone {
                title: input.title,
                amount: input.amount,
                status: MilestoneStatus::Pending,
                evidence_hash: None,
                delivery_note: empty_note.clone(),
                submitted_at: 0,
                zk_verified: false,
            });
        }

        let status = if params.fund_now {
            if params.creator != params.client {
                params.client.require_auth();
            }
            let token_client = TokenClient::new(&env, &params.token);
            token_client.transfer(
                &params.client,
                &env.current_contract_address(),
                &total_amount,
            );
            DealStatus::Active
        } else {
            DealStatus::Draft
        };

        let deal_id = storage::next_deal_id(&env);
        let deal = EscrowDeal {
            id: deal_id,
            title: params.title,
            client: params.client.clone(),
            provider: params.provider.clone(),
            arbiter: params.arbiter.clone(),
            token: params.token.clone(),
            total_amount,
            settled_amount: 0,
            auto_release_secs: params.auto_release_secs,
            status,
            created_at: env.ledger().timestamp(),
            milestones,
        };

        storage::write_deal(&env, &deal);
        storage::append_index(&env, DataKey::ClientDeals(params.client.clone()), deal_id);
        storage::append_index(
            &env,
            DataKey::ProviderDeals(params.provider.clone()),
            deal_id,
        );
        storage::append_index(&env, DataKey::ArbiterDeals(params.arbiter), deal_id);

        DealCreatedEvent {
            deal_id,
            client: params.client,
            provider: params.provider,
            token: params.token,
            total_amount,
            funded: params.fund_now,
        }
        .publish(&env);

        Ok(deal_id)
    }

    pub fn fund_deal(env: Env, deal_id: u64) -> Result<(), AegisError> {
        let _config = Self::require_active(&env)?;
        let mut deal = storage::read_deal(&env, deal_id)?;

        if deal.status != DealStatus::Draft {
            return Err(AegisError::InvalidDealStatus);
        }

        deal.client.require_auth();

        let token_client = TokenClient::new(&env, &deal.token);
        token_client.transfer(
            &deal.client,
            &env.current_contract_address(),
            &deal.total_amount,
        );

        deal.status = DealStatus::Active;
        storage::write_deal(&env, &deal);

        DealFundedEvent {
            deal_id,
            client: deal.client,
            total_amount: deal.total_amount,
        }
        .publish(&env);

        Ok(())
    }

    pub fn cancel_draft_deal(env: Env, caller: Address, deal_id: u64) -> Result<(), AegisError> {
        let _config = Self::require_active(&env)?;
        let mut deal = storage::read_deal(&env, deal_id)?;

        if deal.status != DealStatus::Draft {
            return Err(AegisError::InvalidDealStatus);
        }
        if caller != deal.client && caller != deal.provider {
            return Err(AegisError::Unauthorized);
        }

        caller.require_auth();
        deal.status = DealStatus::Cancelled;
        storage::write_deal(&env, &deal);

        DealCancelledEvent {
            deal_id,
            cancelled_by: caller,
        }
        .publish(&env);

        Ok(())
    }

    // ========================================================================
    // 3. Milestone Proofs: Standard SHA-256 & Protocol 25/30 BN254 Groth16 ZK
    // ========================================================================

    pub fn submit_milestone(
        env: Env,
        deal_id: u64,
        milestone_index: u32,
        evidence_hash: BytesN<32>,
        delivery_note: String,
    ) -> Result<(), AegisError> {
        Self::anchor_milestone_internal(
            env,
            deal_id,
            milestone_index,
            evidence_hash,
            delivery_note,
            false,
        )
    }

    /// Verifies a confidential BN254 Groth16 Zero-Knowledge proof natively on Soroban
    /// (`env.crypto().bn254().pairing_check`) before anchoring the milestone commitment.
    pub fn submit_zk_milestone(
        env: Env,
        deal_id: u64,
        milestone_index: u32,
        proof: ZkDeliveryProof,
        delivery_note: String,
    ) -> Result<(), AegisError> {
        let vk = storage::read_zk_vk(&env)?;
        if !zk::verify_groth16_bn254(&env, &vk, &proof) {
            return Err(AegisError::InvalidZkProof);
        }

        Self::anchor_milestone_internal(
            env,
            deal_id,
            milestone_index,
            proof.public_commitment,
            delivery_note,
            true,
        )
    }

    pub fn approve_milestone(
        env: Env,
        deal_id: u64,
        milestone_index: u32,
    ) -> Result<(), AegisError> {
        let config = Self::require_active(&env)?;
        let mut deal = storage::read_deal(&env, deal_id)?;

        if deal.status != DealStatus::Active {
            return Err(AegisError::InvalidDealStatus);
        }

        deal.client.require_auth();

        let mut milestone = deal
            .milestones
            .get(milestone_index)
            .ok_or(AegisError::InvalidMilestoneIndex)?;

        if milestone.status != MilestoneStatus::Pending
            && milestone.status != MilestoneStatus::Submitted
        {
            return Err(AegisError::InvalidMilestoneStatus);
        }

        let (payout, fee) = Self::disburse_to_provider(&env, &config, &deal, milestone.amount);

        milestone.status = MilestoneStatus::Approved;
        deal.milestones.set(milestone_index, milestone.clone());
        deal.settled_amount += milestone.amount;

        Self::finalize_settlement(&env, &mut deal, milestone.amount);
        storage::write_deal(&env, &deal);

        MilestoneReleasedEvent {
            deal_id,
            milestone_index,
            provider_payout: payout,
            protocol_fee: fee,
            auto_released: false,
        }
        .publish(&env);

        Ok(())
    }

    pub fn claim_auto_release(
        env: Env,
        deal_id: u64,
        milestone_index: u32,
    ) -> Result<(), AegisError> {
        let config = Self::require_active(&env)?;
        let mut deal = storage::read_deal(&env, deal_id)?;

        if deal.status != DealStatus::Active {
            return Err(AegisError::InvalidDealStatus);
        }

        deal.provider.require_auth();

        let mut milestone = deal
            .milestones
            .get(milestone_index)
            .ok_or(AegisError::InvalidMilestoneIndex)?;

        if milestone.status != MilestoneStatus::Submitted {
            return Err(AegisError::InvalidMilestoneStatus);
        }

        let unlock_at = milestone.submitted_at + deal.auto_release_secs;
        if env.ledger().timestamp() < unlock_at {
            return Err(AegisError::AutoReleaseNotReady);
        }

        let (payout, fee) = Self::disburse_to_provider(&env, &config, &deal, milestone.amount);

        milestone.status = MilestoneStatus::AutoReleased;
        deal.milestones.set(milestone_index, milestone.clone());
        deal.settled_amount += milestone.amount;

        Self::finalize_settlement(&env, &mut deal, milestone.amount);
        storage::write_deal(&env, &deal);

        MilestoneReleasedEvent {
            deal_id,
            milestone_index,
            provider_payout: payout,
            protocol_fee: fee,
            auto_released: true,
        }
        .publish(&env);

        Ok(())
    }

    pub fn refund_milestone(
        env: Env,
        deal_id: u64,
        milestone_index: u32,
    ) -> Result<(), AegisError> {
        let _config = Self::require_active(&env)?;
        let mut deal = storage::read_deal(&env, deal_id)?;

        if deal.status != DealStatus::Active {
            return Err(AegisError::InvalidDealStatus);
        }

        deal.provider.require_auth();

        let mut milestone = deal
            .milestones
            .get(milestone_index)
            .ok_or(AegisError::InvalidMilestoneIndex)?;

        if milestone.status != MilestoneStatus::Pending
            && milestone.status != MilestoneStatus::Submitted
        {
            return Err(AegisError::InvalidMilestoneStatus);
        }

        let token_client = TokenClient::new(&env, &deal.token);
        token_client.transfer(
            &env.current_contract_address(),
            &deal.client,
            &milestone.amount,
        );

        milestone.status = MilestoneStatus::Refunded;
        deal.milestones.set(milestone_index, milestone.clone());
        deal.settled_amount += milestone.amount;

        Self::finalize_settlement(&env, &mut deal, 0);
        storage::write_deal(&env, &deal);

        MilestoneRefundedEvent {
            deal_id,
            milestone_index,
            client_refund: milestone.amount,
        }
        .publish(&env);

        Ok(())
    }

    // ========================================================================
    // 4. Dispute Shield & Neutral Arbiter Split Resolution
    // ========================================================================

    pub fn raise_dispute(
        env: Env,
        caller: Address,
        deal_id: u64,
        milestone_index: u32,
    ) -> Result<(), AegisError> {
        let _config = Self::require_active(&env)?;
        let mut deal = storage::read_deal(&env, deal_id)?;

        if deal.status != DealStatus::Active {
            return Err(AegisError::InvalidDealStatus);
        }
        if caller != deal.client && caller != deal.provider {
            return Err(AegisError::Unauthorized);
        }

        caller.require_auth();

        let mut milestone = deal
            .milestones
            .get(milestone_index)
            .ok_or(AegisError::InvalidMilestoneIndex)?;

        if milestone.status != MilestoneStatus::Pending
            && milestone.status != MilestoneStatus::Submitted
        {
            return Err(AegisError::InvalidMilestoneStatus);
        }

        milestone.status = MilestoneStatus::Disputed;
        deal.milestones.set(milestone_index, milestone);
        storage::write_deal(&env, &deal);

        Self::record_dispute_stat(&env, &deal.client);
        Self::record_dispute_stat(&env, &deal.provider);

        MilestoneDisputedEvent {
            deal_id,
            milestone_index,
            disputed_by: caller,
        }
        .publish(&env);

        Ok(())
    }

    pub fn resolve_dispute(
        env: Env,
        deal_id: u64,
        milestone_index: u32,
        provider_bps: u32,
    ) -> Result<(), AegisError> {
        if provider_bps > 10_000 {
            return Err(AegisError::InvalidSplitBps);
        }

        let config = Self::require_active(&env)?;
        let mut deal = storage::read_deal(&env, deal_id)?;

        if deal.status != DealStatus::Active {
            return Err(AegisError::InvalidDealStatus);
        }

        deal.arbiter.require_auth();

        let mut milestone = deal
            .milestones
            .get(milestone_index)
            .ok_or(AegisError::InvalidMilestoneIndex)?;

        if milestone.status != MilestoneStatus::Disputed {
            return Err(AegisError::InvalidMilestoneStatus);
        }

        let gross_provider = (milestone.amount * (provider_bps as i128)) / BPS_DENOMINATOR;
        let client_refund = milestone.amount - gross_provider;

        let (provider_payout, fee) = if gross_provider > 0 {
            Self::disburse_to_provider(&env, &config, &deal, gross_provider)
        } else {
            (0, 0)
        };

        if client_refund > 0 {
            let token_client = TokenClient::new(&env, &deal.token);
            token_client.transfer(
                &env.current_contract_address(),
                &deal.client,
                &client_refund,
            );
        }

        milestone.status = MilestoneStatus::Resolved;
        deal.milestones.set(milestone_index, milestone.clone());
        deal.settled_amount += milestone.amount;

        Self::finalize_settlement(&env, &mut deal, gross_provider);
        storage::write_deal(&env, &deal);

        DisputeResolvedEvent {
            deal_id,
            milestone_index,
            provider_bps,
            provider_payout,
            client_refund,
            protocol_fee: fee,
        }
        .publish(&env);

        Ok(())
    }

    // ========================================================================
    // 5. Ecosystem Interoperability: Reflector FX Oracle & Trustless Work View
    // ========================================================================

    /// Queries the configured SEP-0040 Reflector FX Oracle on-chain to compute
    /// the local currency equivalence of a milestone (`PEN`, `EUR`, `BRL`, `COP`, `MXN`).
    /// Note: Reflector FX `lastprice` quotes USD value of 1 unit of foreign currency
    /// scaled by `oracle_decimals` (14 decimals), so `local = token_amount * 10^decimals / price`.
    pub fn quote_milestone_fx(
        env: Env,
        deal_id: u64,
        milestone_index: u32,
        fiat_symbol: Symbol,
    ) -> Result<FxMilestoneQuote, AegisError> {
        let oracle_addr = storage::read_fx_oracle(&env)?;
        let deal = storage::read_deal(&env, deal_id)?;
        let milestone = deal
            .milestones
            .get(milestone_index)
            .ok_or(AegisError::InvalidMilestoneIndex)?;

        let oracle = ReflectorOracleClient::new(&env, &oracle_addr);
        let decimals = oracle.decimals();
        let price_data = oracle
            .lastprice(&ReflectorAsset::Other(fiat_symbol.clone()))
            .ok_or(AegisError::OraclePriceUnavailable)?;

        if price_data.price <= 0 {
            return Err(AegisError::OraclePriceUnavailable);
        }

        let scale = 10i128.pow(decimals);
        let local_amount_stroops = (milestone.amount * scale) / price_data.price;

        Ok(FxMilestoneQuote {
            deal_id,
            milestone_index,
            token_amount: milestone.amount,
            fiat_symbol,
            oracle_price: price_data.price,
            oracle_decimals: decimals,
            local_amount_stroops,
            oracle_timestamp: price_data.timestamp,
        })
    }

    /// Exports the escrow deal in the canonical 5-role Trustless Work Multi-Release schema.
    pub fn get_trustless_work_view(
        env: Env,
        deal_id: u64,
    ) -> Result<TrustlessWorkRolesView, AegisError> {
        let config = storage::read_config(&env)?;
        let deal = storage::read_deal(&env, deal_id)?;

        Ok(TrustlessWorkRolesView {
            engagement_id: deal.id,
            title: deal.title,
            service_provider: deal.provider,
            approver: deal.client.clone(),
            release_signer: deal.client,
            dispute_resolver: deal.arbiter,
            platform_address: config.treasury,
            platform_fee_bps: config.fee_bps,
            token: deal.token,
            total_amount: deal.total_amount,
        })
    }

    // ========================================================================
    // 6. Read-Only Queries & Batch Views
    // ========================================================================

    pub fn get_deal(env: Env, deal_id: u64) -> Result<EscrowDeal, AegisError> {
        storage::read_deal(&env, deal_id)
    }

    pub fn get_deal_count(env: Env) -> u64 {
        storage::read_deal_count(&env)
    }

    pub fn get_client_deals(env: Env, client: Address) -> Vec<u64> {
        storage::read_index(&env, DataKey::ClientDeals(client))
    }

    pub fn get_provider_deals(env: Env, provider: Address) -> Vec<u64> {
        storage::read_index(&env, DataKey::ProviderDeals(provider))
    }

    pub fn get_arbiter_deals(env: Env, arbiter: Address) -> Vec<u64> {
        storage::read_index(&env, DataKey::ArbiterDeals(arbiter))
    }

    pub fn get_deals_batch(env: Env, deal_ids: Vec<u64>) -> Vec<EscrowDeal> {
        let mut results = Vec::new(&env);
        for id in deal_ids.iter() {
            if let Ok(deal) = storage::read_deal(&env, id) {
                results.push_back(deal);
            }
        }
        results
    }

    pub fn get_user_stats(env: Env, user: Address) -> UserStats {
        storage::read_user_stats(&env, &user)
    }
}

impl AegisCore {
    fn anchor_milestone_internal(
        env: Env,
        deal_id: u64,
        milestone_index: u32,
        evidence_hash: BytesN<32>,
        delivery_note: String,
        zk_verified: bool,
    ) -> Result<(), AegisError> {
        let _config = Self::require_active(&env)?;
        let mut deal = storage::read_deal(&env, deal_id)?;

        if deal.status != DealStatus::Active {
            return Err(AegisError::InvalidDealStatus);
        }

        deal.provider.require_auth();

        let mut milestone = deal
            .milestones
            .get(milestone_index)
            .ok_or(AegisError::InvalidMilestoneIndex)?;

        if milestone.status != MilestoneStatus::Pending
            && milestone.status != MilestoneStatus::Submitted
        {
            return Err(AegisError::InvalidMilestoneStatus);
        }

        let now = env.ledger().timestamp();
        milestone.status = MilestoneStatus::Submitted;
        milestone.evidence_hash = Some(evidence_hash.clone());
        milestone.delivery_note = delivery_note;
        milestone.submitted_at = now;
        milestone.zk_verified = zk_verified;

        deal.milestones.set(milestone_index, milestone);
        storage::write_deal(&env, &deal);

        MilestoneSubmittedEvent {
            deal_id,
            milestone_index,
            evidence_hash,
            unlock_at: now + deal.auto_release_secs,
            zk_verified,
        }
        .publish(&env);

        Ok(())
    }

    fn require_active(env: &Env) -> Result<ProtocolConfig, AegisError> {
        let config = storage::read_config(env)?;
        if config.paused {
            return Err(AegisError::ContractPaused);
        }
        storage::extend_instance(env);
        Ok(config)
    }

    fn disburse_to_provider(
        env: &Env,
        config: &ProtocolConfig,
        deal: &EscrowDeal,
        gross_amount: i128,
    ) -> (i128, i128) {
        let fee = (gross_amount * (config.fee_bps as i128)) / BPS_DENOMINATOR;
        let payout = gross_amount - fee;
        let token_client = TokenClient::new(env, &deal.token);

        if payout > 0 {
            token_client.transfer(&env.current_contract_address(), &deal.provider, &payout);
        }
        if fee > 0 {
            token_client.transfer(&env.current_contract_address(), &config.treasury, &fee);
        }

        (payout, fee)
    }

    fn finalize_settlement(env: &Env, deal: &mut EscrowDeal, provider_volume: i128) {
        let all_settled = deal.milestones.iter().all(|m| m.status.is_settled());
        if all_settled {
            deal.status = DealStatus::Completed;
        }

        if provider_volume > 0 || all_settled {
            let mut client_stats = storage::read_user_stats(env, &deal.client);
            let mut provider_stats = storage::read_user_stats(env, &deal.provider);

            client_stats.volume_settled += provider_volume;
            provider_stats.volume_settled += provider_volume;

            if all_settled {
                client_stats.deals_completed += 1;
                provider_stats.deals_completed += 1;
            }

            storage::write_user_stats(env, &deal.client, &client_stats);
            storage::write_user_stats(env, &deal.provider, &provider_stats);
        }
    }

    fn record_dispute_stat(env: &Env, user: &Address) {
        let mut stats = storage::read_user_stats(env, user);
        stats.disputes_involved += 1;
        storage::write_user_stats(env, user, &stats);
    }
}

mod test;
