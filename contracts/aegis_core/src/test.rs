#![cfg(test)]

use super::*;
use soroban_sdk::{
    bytesn,
    crypto::bn254::{Bn254Fr, Bn254G1Affine},
    testutils::{Address as _, Ledger as _},
    token::{StellarAssetClient, TokenClient},
    vec, Address, BytesN, Env, String, Symbol, U256,
};

// Inline SEP-40 Mock Reflector Oracle for cross-contract integration test
#[soroban_sdk::contract]
pub struct LocalReflectorMock;

#[soroban_sdk::contractimpl]
impl LocalReflectorMock {
    pub fn decimals(_env: Env) -> u32 {
        14
    }

    pub fn lastprice(env: Env, asset: ReflectorAsset) -> Option<ReflectorPriceData> {
        match asset {
            ReflectorAsset::Other(sym) => {
                // Simulate 1 PEN = $0.27000000000000 USD (27_000_000_000_000 at 14 decimals)
                if sym == Symbol::new(&env, "PEN") {
                    Some(ReflectorPriceData {
                        price: 27_000_000_000_000,
                        timestamp: env.ledger().timestamp(),
                    })
                } else {
                    None
                }
            }
            ReflectorAsset::Stellar(_) => None,
        }
    }
}

struct TestFixture<'a> {
    env: Env,
    contract_id: Address,
    client_api: AegisCoreClient<'a>,
    admin: Address,
    treasury: Address,
    payer: Address,
    freelancer: Address,
    arbiter: Address,
    token_addr: Address,
    token: TokenClient<'a>,
}

impl<'a> TestFixture<'a> {
    fn setup() -> Self {
        let env = Env::default();
        env.mock_all_auths();
        env.ledger().set_timestamp(1_700_000_000);

        let admin = Address::generate(&env);
        let treasury = Address::generate(&env);
        let payer = Address::generate(&env);
        let freelancer = Address::generate(&env);
        let arbiter = Address::generate(&env);

        let token_issuer = Address::generate(&env);
        let token_addr = env
            .register_stellar_asset_contract_v2(token_issuer)
            .address();
        let sac_admin = StellarAssetClient::new(&env, &token_addr);
        let token = TokenClient::new(&env, &token_addr);

        sac_admin.mint(&payer, &10_000_0000000);

        let contract_id = env.register(AegisCore, ());
        let client_api = AegisCoreClient::new(&env, &contract_id);
        client_api.initialize(&admin, &treasury, &50);

        Self {
            env,
            contract_id,
            client_api,
            admin,
            treasury,
            payer,
            freelancer,
            arbiter,
            token_addr,
            token,
        }
    }

    fn sample_milestones(&self) -> soroban_sdk::Vec<MilestoneInput> {
        vec![
            &self.env,
            MilestoneInput {
                title: String::from_str(&self.env, "UI/UX Architecture & Wireframes"),
                amount: 270_0000000, // 270 USDC
            },
            MilestoneInput {
                title: String::from_str(&self.env, "Soroban Smart Contract + MVP"),
                amount: 730_0000000, // 730 USDC
            },
        ]
    }
}

#[test]
fn test_initialize_and_admin_controls() {
    let f = TestFixture::setup();

    let cfg = f.client_api.get_config();
    assert_eq!(cfg.admin, f.admin);
    assert_eq!(cfg.treasury, f.treasury);
    assert_eq!(cfg.fee_bps, 50);
    assert!(!cfg.paused);
    assert_eq!(f.client_api.version(), 2);

    assert_eq!(
        f.client_api.try_initialize(&f.admin, &f.treasury, &50),
        Err(Ok(AegisError::AlreadyInitialized))
    );

    f.client_api.set_paused(&true);
    assert!(f.client_api.is_paused());
    f.client_api.set_paused(&false);
}

#[test]
fn test_atomic_funded_deal_and_milestone_approvals() {
    let f = TestFixture::setup();

    let deal_id = f.client_api.create_deal(&CreateDealParams {
        creator: f.payer.clone(),
        client: f.payer.clone(),
        provider: f.freelancer.clone(),
        arbiter: f.arbiter.clone(),
        token: f.token_addr.clone(),
        title: String::from_str(&f.env, "Cross-Border Web3 Checkout"),
        milestones: f.sample_milestones(),
        auto_release_secs: 259_200,
        fund_now: true,
    });

    assert_eq!(f.token.balance(&f.contract_id), 1_000_0000000);

    let proof_hash = BytesN::from_array(&f.env, &[0xAB; 32]);
    f.client_api.submit_milestone(
        &deal_id,
        &0,
        &proof_hash,
        &String::from_str(&f.env, "Design-System-v2.fig"),
    );

    f.client_api.approve_milestone(&deal_id, &0);
    f.client_api.approve_milestone(&deal_id, &1);

    assert_eq!(f.token.balance(&f.freelancer), 995_0000000);
    assert_eq!(f.token.balance(&f.treasury), 5_0000000);
    assert_eq!(f.client_api.get_deal(&deal_id).status, DealStatus::Completed);
}

#[test]
fn test_reflector_fx_cross_contract_quote_and_trustless_work_roles() {
    let f = TestFixture::setup();

    // Register & link SEP-40 Reflector FX Oracle
    let oracle_id = f.env.register(LocalReflectorMock, ());
    f.client_api.set_fx_oracle(&oracle_id);

    let deal_id = f.client_api.create_deal(&CreateDealParams {
        creator: f.payer.clone(),
        client: f.payer.clone(),
        provider: f.freelancer.clone(),
        arbiter: f.arbiter.clone(),
        token: f.token_addr.clone(),
        title: String::from_str(&f.env, "LATAM Fintech Corridor"),
        milestones: f.sample_milestones(),
        auto_release_secs: 86_400,
        fund_now: true,
    });

    // Milestone 0 is 270 USDC; at 1 PEN = $0.27 USD, local quote = 1,000 PEN (1_000_0000000 stroops)
    let pen_quote = f
        .client_api
        .quote_milestone_fx(&deal_id, &0, &Symbol::new(&f.env, "PEN"));
    assert_eq!(pen_quote.local_amount_stroops, 1_000_0000000);
    assert_eq!(pen_quote.oracle_decimals, 14);

    // Verify canonical 5-role Trustless Work compatibility projection
    let tw_view = f.client_api.get_trustless_work_view(&deal_id);
    assert_eq!(tw_view.service_provider, f.freelancer);
    assert_eq!(tw_view.approver, f.payer);
    assert_eq!(tw_view.release_signer, f.payer);
    assert_eq!(tw_view.dispute_resolver, f.arbiter);
    assert_eq!(tw_view.platform_address, f.treasury);
}

#[test]
fn test_protocol_25_30_bn254_groth16_zk_milestone_verification() {
    let f = TestFixture::setup();
    let bn254 = f.env.crypto().bn254();

    // Canonical BN254 G1 generator (1, 2) and G2 generator (EIP-197 big-endian uncompressed)
    let g1_gen = Bn254G1Affine::from_bytes(bytesn!(
        &f.env,
        0x00000000000000000000000000000000000000000000000000000000000000010000000000000000000000000000000000000000000000000000000000000002
    ));
    let g2_gen_bytes = bytesn!(
        &f.env,
        0x198e9393920d483a7260bfb731fb5d25f1aa493335a9e71297e485b7aef312c21800deef121f1e76426a00665e5c4479674322d4f75edadd46debd5cd992f6ed090689d0585ff075ec9e99ad690c3395bc4b313370b38ef355acdadcd122975b12c85ea5db8c6deb4aab71808dcb408fe3d1e7690c43d37b4ce6cc0166fa7daa
    );

    let fr = |n: u32| Bn254Fr::from_u256(U256::from_u32(&f.env, n));

    // Construct real Groth16 Verification Key: alpha = 2*G1, IC0 = 3*G1, IC1 = 1*G1, beta=gamma=delta=G2
    let alpha = bn254.g1_mul(&g1_gen, &fr(2));
    let ic0 = bn254.g1_mul(&g1_gen, &fr(3));
    let ic1 = g1_gen.clone();

    let vk = Groth16VerificationKey {
        alpha_g1: alpha.to_bytes(),
        beta_g2: g2_gen_bytes.clone(),
        gamma_g2: g2_gen_bytes.clone(),
        delta_g2: g2_gen_bytes.clone(),
        ic0_g1: ic0.to_bytes(),
        ic1_g1: ic1.to_bytes(),
    };
    f.client_api.set_zk_verification_key(&vk);

    let deal_id = f.client_api.create_deal(&CreateDealParams {
        creator: f.payer.clone(),
        client: f.payer.clone(),
        provider: f.freelancer.clone(),
        arbiter: f.arbiter.clone(),
        token: f.token_addr.clone(),
        title: String::from_str(&f.env, "Confidential Enterprise Payroll Vault"),
        milestones: f.sample_milestones(),
        auto_release_secs: 86_400,
        fund_now: true,
    });

    // Public commitment scalar s = 5 -> vk_x = 3*G1 + 5*G1 = 8*G1
    // With C = 4*G1 and alpha = 2*G1, valid A must equal (2 + 8 + 4)*G1 = 14*G1 with B = G2!
    let mut commitment_arr = [0u8; 32];
    commitment_arr[31] = 5;
    let valid_commitment = BytesN::from_array(&f.env, &commitment_arr);

    let valid_a = bn254.g1_mul(&g1_gen, &fr(14));
    let valid_c = bn254.g1_mul(&g1_gen, &fr(4));

    // 1. Tampered proof (A = 13*G1 instead of 14*G1) MUST FAIL BN254 pairing_check!
    let bad_a = bn254.g1_mul(&g1_gen, &fr(13));
    let tampered_proof = ZkDeliveryProof {
        a_g1: bad_a.to_bytes(),
        b_g2: g2_gen_bytes.clone(),
        c_g1: valid_c.to_bytes(),
        public_commitment: valid_commitment.clone(),
    };
    assert_eq!(
        f.client_api.try_submit_zk_milestone(
            &deal_id,
            &0,
            &tampered_proof,
            &String::from_str(&f.env, "Forged ZK Proof"),
        ),
        Err(Ok(AegisError::InvalidZkProof))
    );

    // 2. Valid Groth16 BN254 proof PASSES pairing_check and anchors zk_verified = true!
    let valid_proof = ZkDeliveryProof {
        a_g1: valid_a.to_bytes(),
        b_g2: g2_gen_bytes,
        c_g1: valid_c.to_bytes(),
        public_commitment: valid_commitment.clone(),
    };
    f.client_api.submit_zk_milestone(
        &deal_id,
        &0,
        &valid_proof,
        &String::from_str(&f.env, "ZK-Verified Confidential Deliverable"),
    );

    let updated_deal = f.client_api.get_deal(&deal_id);
    let ms0 = updated_deal.milestones.get(0).unwrap();
    assert_eq!(ms0.status, MilestoneStatus::Submitted);
    assert!(ms0.zk_verified);
    assert_eq!(ms0.evidence_hash, Some(valid_commitment));
}

#[test]
fn test_anti_ghosting_timelock_and_dispute_split() {
    let f = TestFixture::setup();

    let deal_id = f.client_api.create_deal(&CreateDealParams {
        creator: f.payer.clone(),
        client: f.payer.clone(),
        provider: f.freelancer.clone(),
        arbiter: f.arbiter.clone(),
        token: f.token_addr.clone(),
        title: String::from_str(&f.env, "Backend Sprint"),
        milestones: f.sample_milestones(),
        auto_release_secs: 60,
        fund_now: true,
    });

    let t0 = 1_700_000_000;
    f.env.ledger().set_timestamp(t0);
    f.client_api.submit_milestone(
        &deal_id,
        &0,
        &BytesN::from_array(&f.env, &[0x11; 32]),
        &String::from_str(&f.env, "Milestone 1 Deliverable"),
    );

    f.env.ledger().set_timestamp(t0 + 59);
    assert_eq!(
        f.client_api.try_claim_auto_release(&deal_id, &0),
        Err(Ok(AegisError::AutoReleaseNotReady))
    );

    f.env.ledger().set_timestamp(t0 + 60);
    f.client_api.claim_auto_release(&deal_id, &0);

    // Dispute on Milestone 1 -> 70/30 split
    f.client_api.raise_dispute(&f.payer, &deal_id, &1);
    f.client_api.resolve_dispute(&deal_id, &1, &7_000);
    assert_eq!(f.client_api.get_deal(&deal_id).status, DealStatus::Completed);
}
