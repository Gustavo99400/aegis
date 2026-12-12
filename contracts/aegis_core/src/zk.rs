use soroban_sdk::{
    crypto::bn254::{Bn254Fr, Bn254G1Affine, Bn254G2Affine},
    vec, Env,
};

use crate::types::{Groth16VerificationKey, ZkDeliveryProof};

/// Verifies a Groth16 Zero-Knowledge proof over the BN254 curve using native
/// Stellar Protocol 25/30 X-Ray host functions (`env.crypto().bn254()`).
///
/// Checks the multi-pairing equation:
///   e(-A, B) * e(alpha, beta) * e(IC_0 + pub_commitment * IC_1, gamma) * e(C, delta) == 1
pub fn verify_groth16_bn254(
    env: &Env,
    vk: &Groth16VerificationKey,
    proof: &ZkDeliveryProof,
) -> bool {
    let bn254 = env.crypto().bn254();

    let a = Bn254G1Affine::from_bytes(proof.a_g1.clone());
    let b = Bn254G2Affine::from_bytes(proof.b_g2.clone());
    let c = Bn254G1Affine::from_bytes(proof.c_g1.clone());

    if !bn254.g1_is_on_curve(&a) || !bn254.g1_is_on_curve(&c) {
        return false;
    }

    let alpha = Bn254G1Affine::from_bytes(vk.alpha_g1.clone());
    let beta = Bn254G2Affine::from_bytes(vk.beta_g2.clone());
    let gamma = Bn254G2Affine::from_bytes(vk.gamma_g2.clone());
    let delta = Bn254G2Affine::from_bytes(vk.delta_g2.clone());
    let ic0 = Bn254G1Affine::from_bytes(vk.ic0_g1.clone());
    let ic1 = Bn254G1Affine::from_bytes(vk.ic1_g1.clone());

    if !bn254.g1_is_on_curve(&alpha)
        || !bn254.g1_is_on_curve(&ic0)
        || !bn254.g1_is_on_curve(&ic1)
    {
        return false;
    }

    let pub_scalar = Bn254Fr::from_bytes(proof.public_commitment.clone());
    let vk_x = ic0 + (ic1 * pub_scalar);
    let neg_a = -a;

    bn254.pairing_check(
        vec![env, neg_a, alpha, vk_x, c],
        vec![env, b, beta, gamma, delta],
    )
}
