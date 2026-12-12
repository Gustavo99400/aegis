#![no_std]

use soroban_sdk::{
    auth::{Context, CustomAccountInterface},
    contract, contracterror, contractevent, contractimpl, contracttype,
    crypto::Hash,
    Address, Bytes, BytesN, Env, Vec,
};

const BASE64URL_ALPHABET: &[u8; 64] =
    b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum SmartWalletError {
    AlreadyInitialized = 1,
    NotInitialized = 2,
    ChallengeMismatch = 3,
    GuardianNotConfigured = 4,
    UnsupportedContext = 5,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub enum WalletKey {
    PasskeyPubkey,
    CredentialId,
    Guardian,
}

/// WebAuthn / Passkey Kit compatible signature envelope for secp256r1 (P-256).
#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct WebAuthnSignature {
    pub authenticator_data: Bytes,
    pub client_data_json: Bytes,
    pub signature: BytesN<64>,
}

#[contractevent]
pub struct PasskeyRotatedEvent {
    pub credential_id: Bytes,
    pub by_guardian: bool,
}

#[contract]
pub struct AegisSmartWallet;

#[contractimpl]
impl AegisSmartWallet {
    /// Initializes the Passkey Smart Wallet with a SEC-1 uncompressed P-256 public key (65 bytes)
    /// and an optional Social Recovery Guardian address.
    pub fn __constructor(
        env: Env,
        passkey_pubkey: BytesN<65>,
        credential_id: Bytes,
        guardian: Option<Address>,
    ) {
        env.storage()
            .instance()
            .set(&WalletKey::PasskeyPubkey, &passkey_pubkey);
        env.storage()
            .instance()
            .set(&WalletKey::CredentialId, &credential_id);
        if let Some(g) = guardian {
            env.storage().instance().set(&WalletKey::Guardian, &g);
        }
        Self::extend_ttl(&env);
    }

    /// Returns the active 65-byte uncompressed P-256 WebAuthn public key.
    pub fn get_passkey_pubkey(env: Env) -> Result<BytesN<65>, SmartWalletError> {
        env.storage()
            .instance()
            .get(&WalletKey::PasskeyPubkey)
            .ok_or(SmartWalletError::NotInitialized)
    }

    /// Returns the WebAuthn credential identifier.
    pub fn get_credential_id(env: Env) -> Result<Bytes, SmartWalletError> {
        env.storage()
            .instance()
            .get(&WalletKey::CredentialId)
            .ok_or(SmartWalletError::NotInitialized)
    }

    /// Returns the configured Social Recovery Guardian, if any.
    pub fn get_guardian(env: Env) -> Option<Address> {
        env.storage().instance().get(&WalletKey::Guardian)
    }

    /// Social Recovery: Allows the designated Guardian to rotate a lost device's Passkey
    /// without losing funds or requiring seed phrases.
    pub fn recover_passkey(
        env: Env,
        new_pubkey: BytesN<65>,
        new_credential_id: Bytes,
    ) -> Result<(), SmartWalletError> {
        let guardian: Address = env
            .storage()
            .instance()
            .get(&WalletKey::Guardian)
            .ok_or(SmartWalletError::GuardianNotConfigured)?;

        guardian.require_auth();

        env.storage()
            .instance()
            .set(&WalletKey::PasskeyPubkey, &new_pubkey);
        env.storage()
            .instance()
            .set(&WalletKey::CredentialId, &new_credential_id);
        Self::extend_ttl(&env);

        PasskeyRotatedEvent {
            credential_id: new_credential_id,
            by_guardian: true,
        }
        .publish(&env);

        Ok(())
    }

    fn extend_ttl(env: &Env) {
        env.storage().instance().extend_ttl(17_280, 518_400);
    }
}

#[contractimpl]
impl CustomAccountInterface for AegisSmartWallet {
    type Signature = WebAuthnSignature;
    type Error = SmartWalletError;

    /// Native Soroban Custom Account authentication hook using WebAuthn P-256 (`secp256r1_verify`).
    fn __check_auth(
        env: Env,
        signature_payload: Hash<32>,
        webauthn_sig: WebAuthnSignature,
        auth_contexts: Vec<Context>,
    ) -> Result<(), SmartWalletError> {
        let pubkey: BytesN<65> = env
            .storage()
            .instance()
            .get(&WalletKey::PasskeyPubkey)
            .ok_or(SmartWalletError::NotInitialized)?;

        // 1. Encode the 32-byte Soroban auth payload to 43-byte base64url (no padding)
        //    and verify it appears inside `clientDataJSON` to prevent cross-tx replay.
        let expected_challenge = base64url_encode_32(&signature_payload.to_array());
        if !contains_subslice(&webauthn_sig.client_data_json, &expected_challenge) {
            return Err(SmartWalletError::ChallengeMismatch);
        }

        // 2. Reconstruct WebAuthn verification message: authenticatorData || SHA256(clientDataJSON)
        let client_data_hash = env.crypto().sha256(&webauthn_sig.client_data_json);
        let mut signed_message = webauthn_sig.authenticator_data.clone();
        signed_message.append(&client_data_hash.to_bytes().into());

        // 3. Hash the concatenated payload and verify ECDSA secp256r1 hardware enclave signature
        let message_digest = env.crypto().sha256(&signed_message);
        env.crypto()
            .secp256r1_verify(&pubkey, &message_digest, &webauthn_sig.signature);

        // 4. Permit standard contract invocations; disallow arbitrary contract deployments
        for ctx in auth_contexts.iter() {
            match ctx {
                Context::Contract(_) => (),
                Context::CreateContractHostFn(_) | Context::CreateContractWithCtorHostFn(_) => {
                    return Err(SmartWalletError::UnsupportedContext);
                }
            }
        }

        Self::extend_ttl(&env);
        Ok(())
    }
}

/// Encodes a 32-byte array into its 43-character unpadded Base64URL representation.
fn base64url_encode_32(input: &[u8; 32]) -> [u8; 43] {
    let mut out = [0u8; 43];
    let mut i = 0usize;
    let mut o = 0usize;

    while i + 3 <= 32 {
        let n = ((input[i] as u32) << 16) | ((input[i + 1] as u32) << 8) | (input[i + 2] as u32);
        out[o] = BASE64URL_ALPHABET[((n >> 18) & 0x3F) as usize];
        out[o + 1] = BASE64URL_ALPHABET[((n >> 12) & 0x3F) as usize];
        out[o + 2] = BASE64URL_ALPHABET[((n >> 6) & 0x3F) as usize];
        out[o + 3] = BASE64URL_ALPHABET[(n & 0x3F) as usize];
        i += 3;
        o += 4;
    }

    // Final 2 bytes (30, 31) -> 3 base64url chars (indices 40, 41, 42)
    let n = ((input[30] as u32) << 16) | ((input[31] as u32) << 8);
    out[40] = BASE64URL_ALPHABET[((n >> 18) & 0x3F) as usize];
    out[41] = BASE64URL_ALPHABET[((n >> 12) & 0x3F) as usize];
    out[42] = BASE64URL_ALPHABET[((n >> 6) & 0x3F) as usize];

    out
}

fn contains_subslice(haystack: &Bytes, needle: &[u8; 43]) -> bool {
    let len = haystack.len() as usize;
    if len < 43 || len > 1024 {
        return false;
    }
    let mut buf = [0u8; 1024];
    haystack.copy_into_slice(&mut buf[..len]);

    let limit = len - 43;
    let mut idx = 0usize;
    while idx <= limit {
        if &buf[idx..idx + 43] == needle {
            return true;
        }
        idx += 1;
    }
    false
}

#[cfg(test)]
mod test {
    use super::*;
    use p256::ecdsa::{signature::hazmat::PrehashSigner, Signature, SigningKey};
    use soroban_sdk::{auth::ContractContext, testutils::Address as _, vec, IntoVal, Symbol};

    #[test]
    fn test_webauthn_passkey_auth_and_guardian_recovery() {
        let env = Env::default();
        env.mock_all_auths();

        // Generate real NIST P-256 (secp256r1) Passkey pair
        let secret_bytes = [0x42u8; 32];
        let signing_key = SigningKey::from_bytes((&secret_bytes).into()).unwrap();
        let encoded_point = signing_key.verifying_key().to_encoded_point(false);
        let mut pubkey_arr = [0u8; 65];
        pubkey_arr.copy_from_slice(encoded_point.as_bytes());

        let guardian = Address::generate(&env);
        let cred_id = Bytes::from_slice(&env, b"aegis-faceid-cred-01");

        let wallet_addr = env.register(
            AegisSmartWallet,
            (
                BytesN::from_array(&env, &pubkey_arr),
                cred_id.clone(),
                Some(guardian.clone()),
            ),
        );
        let client = AegisSmartWalletClient::new(&env, &wallet_addr);
        assert_eq!(client.get_credential_id(), cred_id);
        assert_eq!(client.get_guardian(), Some(guardian));

        // Build WebAuthn assertion over a real 32-byte Soroban signature_payload Hash<32>
        let payload_hash = env
            .crypto()
            .sha256(&Bytes::from_slice(&env, b"aegis-soroban-auth-payload-v1"));
        let challenge_arr = payload_hash.to_array();
        let challenge_b64 = base64url_encode_32(&challenge_arr);

        let mut client_json_buf = [0u8; 128];
        let prefix = br#"{"type":"webauthn.get","challenge":""#;
        let suffix = br#"","origin":"https://aegis.stellar.app"}"#;
        let total_len = prefix.len() + 43 + suffix.len();
        client_json_buf[..prefix.len()].copy_from_slice(prefix);
        client_json_buf[prefix.len()..prefix.len() + 43].copy_from_slice(&challenge_b64);
        client_json_buf[prefix.len() + 43..total_len].copy_from_slice(suffix);

        let auth_data = Bytes::from_slice(&env, &[0x11u8; 37]);
        let client_data_json = Bytes::from_slice(&env, &client_json_buf[..total_len]);

        let client_data_hash = env.crypto().sha256(&client_data_json);
        let mut signed_msg = auth_data.clone();
        signed_msg.append(&client_data_hash.to_bytes().into());
        let msg_digest = env.crypto().sha256(&signed_msg);

        // Sign prehashed digest with P-256 key and normalize to low-S (required by Soroban secp256r1_verify)
        let sig: Signature = signing_key.sign_prehash(&msg_digest.to_array()).unwrap();
        let normalized_sig = sig.normalize_s().unwrap_or(sig);
        let mut sig_arr = [0u8; 64];
        sig_arr.copy_from_slice(&normalized_sig.to_bytes());

        let webauthn_sig = WebAuthnSignature {
            authenticator_data: auth_data,
            client_data_json,
            signature: BytesN::from_array(&env, &sig_arr),
        };

        let contexts = vec![
            &env,
            Context::Contract(ContractContext {
                contract: Address::generate(&env),
                fn_name: Symbol::new(&env, "approve_milestone"),
                args: (1u64, 0u32).into_val(&env),
            }),
        ];

        // Invoke __check_auth inside contract context to verify real secp256r1 hardware curve verification!
        env.as_contract(&wallet_addr, || {
            AegisSmartWallet::__check_auth(env.clone(), payload_hash, webauthn_sig, contexts)
                .unwrap();
        });

        // Test Social Recovery rotation by Guardian
        let next_secret = [0x55u8; 32];
        let next_sk = SigningKey::from_bytes((&next_secret).into()).unwrap();
        let next_pt = next_sk.verifying_key().to_encoded_point(false);
        let mut next_pk = [0u8; 65];
        next_pk.copy_from_slice(next_pt.as_bytes());

        let next_cred = Bytes::from_slice(&env, b"aegis-faceid-recovered-02");
        client.recover_passkey(&BytesN::from_array(&env, &next_pk), &next_cred);
        assert_eq!(client.get_credential_id(), next_cred);
    }
}
