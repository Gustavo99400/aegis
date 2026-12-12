/**
 * Computes a real SHA-256 cryptographic hash (64-char hex & 32-byte Uint8Array)
 * using the browser WebCrypto API for Soroban BytesN<32> milestone evidence proofs.
 */
export async function sha256Hex(content: string | ArrayBuffer): Promise<string> {
  const data =
    typeof content === "string" ? new TextEncoder().encode(content) : content;
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function hexToBytes32(hex: string): Uint8Array {
  const clean = hex.trim().replace(/^0x/i, "");
  if (clean.length !== 64) {
    throw new Error("SHA-256 hash must be exactly 64 hex characters (32 bytes).");
  }
  const bytes = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

export function bytesToHex(bytes: Uint8Array | Buffer | number[]): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export const STROOPS_PER_UNIT = 10_000_000n; // 7 decimals on Stellar (XLM & USDC SAC)

export function toStroops(humanAmount: string): bigint {
  const trimmed = humanAmount.trim();
  if (!trimmed || Number.isNaN(Number(trimmed)) || Number(trimmed) <= 0) {
    return 0n;
  }
  const [wholePart, fracPart = ""] = trimmed.split(".");
  const paddedFrac = (fracPart + "0000000").slice(0, 7);
  return BigInt(wholePart || "0") * STROOPS_PER_UNIT + BigInt(paddedFrac);
}

export function formatTokenAmount(stroops: bigint, maxDecimals = 2): string {
  const whole = stroops / STROOPS_PER_UNIT;
  const frac = stroops % STROOPS_PER_UNIT;
  const fracStr = frac.toString().padStart(7, "0").slice(0, maxDecimals);
  const formattedWhole = whole.toLocaleString("en-US");
  if (maxDecimals === 0 || Number(fracStr) === 0) {
    return formattedWhole;
  }
  return `${formattedWhole}.${fracStr.replace(/0+$/, "")}`;
}

export function shortenAddress(addr: string, chars = 5): string {
  if (!addr || addr.length <= chars * 2 + 3) return addr;
  return `${addr.slice(0, chars)}...${addr.slice(-chars)}`;
}
