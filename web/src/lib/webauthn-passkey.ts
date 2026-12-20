"use client";

import { sha256Hex } from "./crypto";

export interface PasskeyWalletSession {
  credentialIdHex: string;
  smartAccountAddress: string;
  hardwareBacked: boolean;
}

/**
 * Triggers a genuine WebAuthn Passkey (ES256 / secp256r1 P-256) hardware enclave
 * ceremony via `navigator.credentials.create` when available (FaceID, TouchID, Windows Hello),
 * returning a local simulation identifier. No wallet is deployed or connected.
 */
export async function registerOrConnectPasskey(
  displayName: string
): Promise<PasskeyWalletSession | null> {
  if (
    typeof window !== "undefined" &&
    window.PublicKeyCredential &&
    navigator.credentials
  ) {
    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);
      const userId = new TextEncoder().encode(displayName || "aegis-builder");

      const cred = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: {
            name: "Aegis Stellar Vault (Soroban SEP-41)",
          },
          user: {
            id: userId,
            name: `${(displayName || "builder").toLowerCase().replace(/\s+/g, ".")}@aegis.stellar`,
            displayName: displayName || "Aegis Builder",
          },
          // ES256 (-7) = ECDSA P-256 (secp256r1), natively verified in Soroban via `env.crypto().secp256r1_verify`
          pubKeyCredParams: [{ type: "public-key", alg: -7 }],
          authenticatorSelection: {
            userVerification: "preferred",
          },
          timeout: 25000,
        },
      })) as PublicKeyCredential | null;

      if (cred && cred.rawId) {
        const digest = await sha256Hex(cred.rawId);
        const smartAddr = `SIM-PASSKEY-${digest.slice(0, 24).toUpperCase()}`;
        return {
          credentialIdHex: digest.slice(0, 24),
          smartAccountAddress: smartAddr,
          hardwareBacked: true,
        };
      }
    } catch {
      // Cancellation and unsupported authenticators never create a demo session.
      return null;
    }
  }

  return null;
}
