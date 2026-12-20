import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const CARGO_BIN = path.join(process.env.USERPROFILE || process.env.HOME || "", ".cargo", "bin");
const ENV = {
  ...process.env,
  PATH: `${CARGO_BIN}${path.delimiter}${process.env.PATH || ""}`,
};

const NETWORK = "testnet";
const HORIZON_URL = "https://horizon-testnet.stellar.org";
const EXPLORER = "https://stellar.expert/explorer/testnet";
const NATIVE_XLM_SAC = "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";
const REFLECTOR_FX_TESTNET = "CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W";

// Canonical BN254 G2 Generator (EIP-197 big-endian uncompressed, 128 bytes)
const BN254_G2_GEN_HEX =
  "198e9393920d483a7260bfb731fb5d25f1aa493335a9e71297e485b7aef312c2" +
  "1800deef121f1e76426a00665e5c4479674322d4f75edadd46debd5cd992f6ed" +
  "090689d0585ff075ec9e99ad690c3395bc4b313370b38ef355acdadcd122975b" +
  "12c85ea5db8c6deb4aab71808dcb408fe3d1e7690c43d37b4ce6cc0166fa7daa";

// BN254 Prime Field Arithmetic (y^2 = x^3 + 3 mod P, G1 = (1, 2))
const P = 21888242871839275222246405745257275088696311157297823662689037894645226208583n;
const mod = (a) => ((a % P) + P) % P;
function modPow(base, exp, m) {
  let result = 1n;
  let b = mod(base);
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % m;
    b = (b * b) % m;
    e >>= 1n;
  }
  return result;
}
const modInv = (a) => modPow(a, P - 2n, P);

function g1Add(p1, p2) {
  if (!p1) return p2;
  if (!p2) return p1;
  const [x1, y1] = p1;
  const [x2, y2] = p2;
  if (x1 === x2 && mod(y1 + y2) === 0n) return null;
  let lam;
  if (x1 === x2 && y1 === y2) {
    lam = mod(3n * x1 * x1 * modInv(2n * y1));
  } else {
    lam = mod((y2 - y1) * modInv(x2 - x1));
  }
  const x3 = mod(lam * lam - x1 - x2);
  const y3 = mod(lam * (x1 - x3) - y1);
  return [x3, y3];
}

function g1Mul(pt, scalar) {
  let res = null;
  let addend = pt;
  let k = BigInt(scalar);
  while (k > 0n) {
    if (k & 1n) res = g1Add(res, addend);
    addend = g1Add(addend, addend);
    k >>= 1n;
  }
  // Sanity check point on curve y^2 == x^3 + 3 (mod P)
  const [x, y] = res;
  if (mod(y * y) !== mod(x * x * x + 3n)) {
    throw new Error(`Computed BN254 point off curve for scalar ${scalar}`);
  }
  return res;
}

function g1ToHex([x, y]) {
  return x.toString(16).padStart(64, "0") + y.toString(16).padStart(64, "0");
}

function runStellar(args) {
  const started = Date.now();
  const out = execFileSync("stellar", args, {
    env: ENV,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  const elapsedSec = Number(((Date.now() - started) / 1000).toFixed(2));
  return { stdout: out.trim(), elapsedSec };
}

async function fetchLatestTx(accountAddress) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(
      `${HORIZON_URL}/accounts/${accountAddress}/transactions?order=desc&limit=1`
    );
    if (res.ok) {
      const data = await res.json();
      const rec = data?._embedded?.records?.[0];
      if (rec) {
        return {
          hash: rec.hash,
          ledger: rec.ledger,
          createdAt: rec.created_at,
          feeChargedStroops: Number(rec.fee_charged),
          successful: Boolean(rec.successful),
          explorerUrl: `${EXPLORER}/tx/${rec.hash}`,
        };
      }
    }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error(`Could not fetch latest transaction for ${accountAddress}`);
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  console.log("=== AEGIS LIVE STELLAR TESTNET DEPLOYMENT & E2E PROOF RUN ===\n");

  const adminAddr = runStellar(["keys", "address", "aegis-admin"]).stdout;
  const clientAddr = runStellar(["keys", "address", "aegis-client"]).stdout;
  const freelancerAddr = runStellar(["keys", "address", "aegis-freelancer"]).stdout;
  const arbiterAddr = runStellar(["keys", "address", "aegis-arbiter"]).stdout;

  console.log("Accounts:");
  console.log("  admin     :", adminAddr);
  console.log("  client    :", clientAddr);
  console.log("  freelancer:", freelancerAddr);
  console.log("  arbiter   :", arbiterAddr);

  // 1-3. Deploy (or reuse) AegisCore
  let aegisCoreId = process.env.AEGIS_CORE_ID || "";
  let coreDeployTx, initTx, oracleLinkTx;
  if (aegisCoreId) {
    console.log(`\n[1-3/11] Reusing already-deployed AegisCore on Testnet: ${aegisCoreId}`);
    const fetchTxByHash = async (hash) => {
      const res = await fetch(`${HORIZON_URL}/transactions/${hash}`);
      const rec = await res.json();
      return {
        hash: rec.hash,
        ledger: rec.ledger,
        createdAt: rec.created_at,
        feeChargedStroops: Number(rec.fee_charged),
        successful: Boolean(rec.successful),
        explorerUrl: `${EXPLORER}/tx/${rec.hash}`,
      };
    };
    coreDeployTx = await fetchTxByHash("84c67b624af2ec7ddf50e70f5dc57c094587b553e95607258d77c2f0175b7ba5");
    initTx = await fetchTxByHash("bf1ec49d9eb92bb66c8f397928d8cf9fd907b49f7a718b9c753ec7bca3a09b68");
    oracleLinkTx = await fetchTxByHash("5ecf2828a32446d43764a007126daf86c52100cecf35dccd95d911c5b9eadd02");
  } else {
    console.log("\n[1/11] Deploying aegis_core.wasm to Stellar Testnet...");
    const coreDeploy = runStellar([
      "contract",
      "deploy",
      "--wasm",
      "target/wasm32v1-none/release/aegis_core.wasm",
      "--source-account",
      "aegis-admin",
      "--network",
      NETWORK,
      "--alias",
      "aegis_core",
    ]);
    aegisCoreId = coreDeploy.stdout.split(/\r?\n/).pop().trim();
    coreDeployTx = await fetchLatestTx(adminAddr);
    console.log(`  AegisCore ID: ${aegisCoreId} (tx: ${coreDeployTx.hash}, ${coreDeploy.elapsedSec}s)`);

    console.log("\n[2/11] Initializing AegisCore (fee_bps=50)...");
    const initRes = runStellar([
      "contract",
      "invoke",
      "--id",
      aegisCoreId,
      "--source-account",
      "aegis-admin",
      "--network",
      NETWORK,
      "--send=yes",
      "--",
      "initialize",
      "--admin",
      adminAddr,
      "--treasury",
      adminAddr,
      "--fee_bps",
      "50",
    ]);
    initTx = await fetchLatestTx(adminAddr);
    console.log(`  Initialized (tx: ${initTx.hash}, ${initRes.elapsedSec}s)`);

    console.log("\n[3/11] Linking official Reflector Testnet FX Oracle (SEP-0040)...");
    const oracleLinkRes = runStellar([
      "contract",
      "invoke",
      "--id",
      aegisCoreId,
      "--source-account",
      "aegis-admin",
      "--network",
      NETWORK,
      "--send=yes",
      "--",
      "set_fx_oracle",
      "--oracle",
      REFLECTOR_FX_TESTNET,
    ]);
    oracleLinkTx = await fetchLatestTx(adminAddr);
    console.log(`  Reflector linked (tx: ${oracleLinkTx.hash}, ${oracleLinkRes.elapsedSec}s)`);
  }

  // 4. Deploy Real AegisSmartWallet (Passkey WebAuthn secp256r1 + Guardian)
  console.log("\n[4/11] Deploying AegisSmartWallet (WebAuthn P-256 + Guardian) to Stellar Testnet...");
  const ecdh = crypto.createECDH("prime256v1");
  ecdh.generateKeys();
  const p256PubkeyHex = ecdh.getPublicKey("hex", "uncompressed"); // 65 bytes = 130 hex chars
  const credIdHex = Buffer.from("aegis-passkey-testnet-01", "utf8").toString("hex");

  const walletDeploy = runStellar([
    "contract",
    "deploy",
    "--wasm",
    "target/wasm32v1-none/release/aegis_smart_wallet.wasm",
    "--source-account",
    "aegis-admin",
    "--network",
    NETWORK,
    "--alias",
    "aegis_smart_wallet",
    "--",
    "--passkey_pubkey",
    p256PubkeyHex,
    "--credential_id",
    credIdHex,
    "--guardian",
    JSON.stringify(arbiterAddr),
  ]);
  const smartWalletId = walletDeploy.stdout.split(/\r?\n/).pop().trim();
  const walletDeployTx = await fetchLatestTx(adminAddr);
  const walletGuardianCheck = runStellar([
    "contract",
    "invoke",
    "--id",
    smartWalletId,
    "--source-account",
    "aegis-admin",
    "--network",
    NETWORK,
    "--send=no",
    "--",
    "get_guardian",
  ]).stdout;
  console.log(
    `  AegisSmartWallet ID: ${smartWalletId} (tx: ${walletDeployTx.hash}, guardian: ${walletGuardianCheck})`
  );

  // 5. Configure BN254 Groth16 Verification Key on AegisCore
  console.log("\n[5/11] Setting BN254 Groth16 Verification Key on AegisCore...");
  const G1 = [1n, 2n];
  const vkObj = {
    alpha_g1: g1ToHex(g1Mul(G1, 2)),
    beta_g2: BN254_G2_GEN_HEX,
    gamma_g2: BN254_G2_GEN_HEX,
    delta_g2: BN254_G2_GEN_HEX,
    ic0_g1: g1ToHex(g1Mul(G1, 3)),
    ic1_g1: g1ToHex(G1),
  };
  const setVkRes = runStellar([
    "contract",
    "invoke",
    "--id",
    aegisCoreId,
    "--source-account",
    "aegis-admin",
    "--network",
    NETWORK,
    "--send=yes",
    "--",
    "set_zk_verification_key",
    "--vk",
    JSON.stringify(vkObj),
  ]);
  const setVkTx = await fetchLatestTx(adminAddr);
  console.log(`  ZK VK set (tx: ${setVkTx.hash}, ${setVkRes.elapsedSec}s)`);

  // 6. Deal #1: Create & Fund 500 XLM (2 milestones x 250 XLM, auto_release_secs = 60s!)
  console.log("\n[6/11] Deal #1: Creating & funding 500 XLM vault (2 x 250 XLM, 60s test window)...");
  const deal1Params = {
    arbiter: arbiterAddr,
    auto_release_secs: 60,
    client: clientAddr,
    creator: clientAddr,
    fund_now: true,
    milestones: [
      { amount: "2500000000", title: "Entrega 1 - Identidad Visual y Wireframes" },
      { amount: "2500000000", title: "Entrega 2 - Prototipo Interactivo y Handoff" },
    ],
    provider: freelancerAddr,
    title: "Identidad Visual y App Web - Estudio Lima (500 XLM Testnet)",
    token: NATIVE_XLM_SAC,
  };
  const createDeal1Res = runStellar([
    "contract",
    "invoke",
    "--id",
    aegisCoreId,
    "--source-account",
    "aegis-client",
    "--network",
    NETWORK,
    "--send=yes",
    "--",
    "create_deal",
    "--params",
    JSON.stringify(deal1Params),
  ]);
  const deal1Id = Number(createDeal1Res.stdout.replace(/"/g, "").trim());
  const createDeal1Tx = await fetchLatestTx(clientAddr);
  console.log(
    `  Deal #${deal1Id} funded 500 XLM (tx: ${createDeal1Tx.hash}, ${createDeal1Res.elapsedSec}s)`
  );

  // 7. Live Cross-Contract Reflector FX Quotes on Testnet (BRL, MXN, ARS, EUR)
  console.log("\n[7/11] Querying LIVE Reflector SEP-0040 FX Oracle via AegisCore::quote_milestone_fx...");
  const reflectorQuotes = [];
  for (const sym of ["BRL", "MXN", "ARS", "EUR"]) {
    try {
      const qRes = runStellar([
        "contract",
        "invoke",
        "--id",
        aegisCoreId,
        "--source-account",
        "aegis-client",
        "--network",
        NETWORK,
        "--send=no",
        "--",
        "quote_milestone_fx",
        "--deal_id",
        String(deal1Id),
        "--milestone_index",
        "0",
        "--fiat_symbol",
        sym,
      ]);
      const parsed = JSON.parse(qRes.stdout);
      const priceUsd = Number(parsed.oracle_price) / 10 ** Number(parsed.oracle_decimals);
      const localAmount = Number(parsed.local_amount_stroops) / 1e7;
      const oracleDateIso = new Date(Number(parsed.oracle_timestamp) * 1000).toISOString();
      reflectorQuotes.push({
        symbol: sym,
        oraclePriceRaw: String(parsed.oracle_price),
        oracleDecimals: Number(parsed.oracle_decimals),
        unitPriceUsd: Number(priceUsd.toFixed(6)),
        usdPerUnitInverse: Number((1 / priceUsd).toFixed(4)),
        milestoneAmountTokens: 250,
        localEquivalent: Number(localAmount.toFixed(2)),
        oracleTimestamp: Number(parsed.oracle_timestamp),
        oracleDateIso,
      });
      console.log(
        `  Reflector ${sym}: 1 ${sym} = $${priceUsd.toFixed(6)} USD (250 USD eq ≈ ${localAmount.toFixed(2)} ${sym}) @ ${oracleDateIso}`
      );
    } catch (err) {
      console.log(`  Reflector ${sym} skipped: ${err.message}`);
    }
  }

  // 8. Submit Milestone 0 (SHA-256 local file fingerprint)
  console.log("\n[8/11] Deal #1 Milestone 0: Freelancer anchoring SHA-256 delivery proof...");
  const ms0FileName = "Entrega-01-Identidad-Visual-Estudio-Lima.pdf";
  const ms0Sha256 = crypto
    .createHash("sha256")
    .update(`${ms0FileName}|deal:${deal1Id}|ms:0|aegis-testnet`)
    .digest("hex");
  const submit0Res = runStellar([
    "contract",
    "invoke",
    "--id",
    aegisCoreId,
    "--source-account",
    "aegis-freelancer",
    "--network",
    NETWORK,
    "--send=yes",
    "--",
    "submit_milestone",
    "--deal_id",
    String(deal1Id),
    "--milestone_index",
    "0",
    "--evidence_hash",
    ms0Sha256,
    "--delivery_note",
    ms0FileName,
  ]);
  const submit0Tx = await fetchLatestTx(freelancerAddr);
  console.log(`  Milestone 0 anchored (tx: ${submit0Tx.hash}, ${submit0Res.elapsedSec}s)`);

  // 9. Client Approves Milestone 0 -> Real SEP-41 Payout on Testnet!
  console.log("\n[9/11] Deal #1 Milestone 0: Client approving milestone & releasing payment...");
  const approve0Res = runStellar([
    "contract",
    "invoke",
    "--id",
    aegisCoreId,
    "--source-account",
    "aegis-client",
    "--network",
    NETWORK,
    "--send=yes",
    "--",
    "approve_milestone",
    "--deal_id",
    String(deal1Id),
    "--milestone_index",
    "0",
  ]);
  const approve0Tx = await fetchLatestTx(clientAddr);
  console.log(
    `  Milestone 0 PAID on Testnet! (tx: ${approve0Tx.hash}, observed CLI roundtrip: ${approve0Res.elapsedSec}s)`
  );

  // 10. Milestone 1: Freelancer submits -> wait 65s -> Freelancer (identifiable initiator) triggers claim_auto_release!
  console.log(
    "\n[10/11] Deal #1 Milestone 1: Anchoring delivery & testing REAL 60s timelock auto-release..."
  );
  const ms1FileName = "Entrega-02-Prototipo-Interactivo-Handoff.fig";
  const ms1Sha256 = crypto
    .createHash("sha256")
    .update(`${ms1FileName}|deal:${deal1Id}|ms:1|aegis-testnet`)
    .digest("hex");
  const submit1Res = runStellar([
    "contract",
    "invoke",
    "--id",
    aegisCoreId,
    "--source-account",
    "aegis-freelancer",
    "--network",
    NETWORK,
    "--send=yes",
    "--",
    "submit_milestone",
    "--deal_id",
    String(deal1Id),
    "--milestone_index",
    "1",
    "--evidence_hash",
    ms1Sha256,
    "--delivery_note",
    ms1FileName,
  ]);
  const submit1Tx = await fetchLatestTx(freelancerAddr);
  console.log(`  Milestone 1 anchored (tx: ${submit1Tx.hash}). Waiting 66s for real Testnet ledger clock to pass deadline...`);
  await sleep(66_000);

  const claim1Res = runStellar([
    "contract",
    "invoke",
    "--id",
    aegisCoreId,
    "--source-account",
    "aegis-freelancer",
    "--network",
    NETWORK,
    "--send=yes",
    "--",
    "claim_auto_release",
    "--deal_id",
    String(deal1Id),
    "--milestone_index",
    "1",
  ]);
  const claim1Tx = await fetchLatestTx(freelancerAddr);
  console.log(
    `  Milestone 1 AUTO-RELEASED by initiator (${freelancerAddr})! (tx: ${claim1Tx.hash}, ${claim1Res.elapsedSec}s)`
  );

  // 11. Deal #2: REAL Protocol 25/30 BN254 Groth16 ZK Proof on Stellar Testnet!
  console.log("\n[11/11] Deal #2: Testing REAL BN254 Groth16 ZK pairing_check on Stellar Testnet...");
  const deal2Params = {
    arbiter: arbiterAddr,
    auto_release_secs: 60,
    client: clientAddr,
    creator: clientAddr,
    fund_now: true,
    milestones: [
      { amount: "1000000000", title: "Entrega Confidencial Verificada con BN254 Groth16" },
    ],
    provider: freelancerAddr,
    title: "Auditoria Confidencial BN254 ZK (100 XLM Testnet)",
    token: NATIVE_XLM_SAC,
  };
  const createDeal2Res = runStellar([
    "contract",
    "invoke",
    "--id",
    aegisCoreId,
    "--source-account",
    "aegis-client",
    "--network",
    NETWORK,
    "--send=yes",
    "--",
    "create_deal",
    "--params",
    JSON.stringify(deal2Params),
  ]);
  const deal2Id = Number(createDeal2Res.stdout.replace(/"/g, "").trim());
  const createDeal2Tx = await fetchLatestTx(clientAddr);

  // Valid Groth16 proof for public_commitment scalar s = 5 -> vk_x = 3*G1 + 5*G1 = 8*G1; C = 4*G1; alpha = 2*G1 => A = 14*G1
  const commitmentHex = "00".repeat(31) + "05";
  const zkProofObj = {
    a_g1: g1ToHex(g1Mul(G1, 14)),
    b_g2: BN254_G2_GEN_HEX,
    c_g1: g1ToHex(g1Mul(G1, 4)),
    public_commitment: commitmentHex,
  };
  const submitZkRes = runStellar([
    "contract",
    "invoke",
    "--id",
    aegisCoreId,
    "--source-account",
    "aegis-freelancer",
    "--network",
    NETWORK,
    "--send=yes",
    "--",
    "submit_zk_milestone",
    "--deal_id",
    String(deal2Id),
    "--milestone_index",
    "0",
    "--proof",
    JSON.stringify(zkProofObj),
    "--delivery_note",
    "Entrega Confidencial Verificada BN254 Groth16",
  ]);
  const submitZkTx = await fetchLatestTx(freelancerAddr);
  console.log(
    `  ZK Groth16 BN254 proof VERIFIED ON TESTNET! (tx: ${submitZkTx.hash}, ${submitZkRes.elapsedSec}s)`
  );

  // Verify final on-chain states
  const finalDeal1 = JSON.parse(
    runStellar([
      "contract",
      "invoke",
      "--id",
      aegisCoreId,
      "--source-account",
      "aegis-admin",
      "--network",
      NETWORK,
      "--send=no",
      "--",
      "get_deal",
      "--deal_id",
      String(deal1Id),
    ]).stdout
  );
  const finalDeal2 = JSON.parse(
    runStellar([
      "contract",
      "invoke",
      "--id",
      aegisCoreId,
      "--source-account",
      "aegis-admin",
      "--network",
      NETWORK,
      "--send=no",
      "--",
      "get_deal",
      "--deal_id",
      String(deal2Id),
    ]).stdout
  );

  const evidence = {
    generatedAt: new Date().toISOString(),
    network: "Stellar Testnet (Test SDF Network ; September 2015)",
    rpcUrl: "https://soroban-testnet.stellar.org",
    horizonUrl: HORIZON_URL,
    explorerBaseUrl: EXPLORER,
    contracts: {
      aegisCore: {
        id: aegisCoreId,
        explorerUrl: `${EXPLORER}/contract/${aegisCoreId}`,
        deployTx: coreDeployTx,
        initializeTx: initTx,
        linkReflectorTx: oracleLinkTx,
        setZkVkTx: setVkTx,
      },
      aegisSmartWallet: {
        id: smartWalletId,
        explorerUrl: `${EXPLORER}/contract/${smartWalletId}`,
        deployTx: walletDeployTx,
        passkeyCurve: "secp256r1 (NIST P-256 WebAuthn)",
        passkeyPubkeyHex: p256PubkeyHex,
        credentialId: "aegis-passkey-testnet-01",
        guardianAddress: arbiterAddr,
      },
      reflectorFxOracle: {
        id: REFLECTOR_FX_TESTNET,
        explorerUrl: `${EXPLORER}/contract/${REFLECTOR_FX_TESTNET}`,
        standard: "SEP-0040",
        decimals: 14,
        liveTestnetAssets: ["EUR", "GBP", "CHF", "CAD", "MXN", "ARS", "BRL", "THB", "XAU"],
        verifiedQuotes: reflectorQuotes,
      },
      nativeXlmSac: {
        id: NATIVE_XLM_SAC,
        explorerUrl: `${EXPLORER}/contract/${NATIVE_XLM_SAC}`,
      },
    },
    accounts: {
      adminAndTreasury: {
        address: adminAddr,
        explorerUrl: `${EXPLORER}/account/${adminAddr}`,
      },
      client: {
        address: clientAddr,
        explorerUrl: `${EXPLORER}/account/${clientAddr}`,
      },
      freelancer: {
        address: freelancerAddr,
        explorerUrl: `${EXPLORER}/account/${freelancerAddr}`,
      },
      arbiterAndGuardian: {
        address: arbiterAddr,
        explorerUrl: `${EXPLORER}/account/${arbiterAddr}`,
      },
    },
    endToEndFlow: {
      dealId: deal1Id,
      title: deal1Params.title,
      asset: "XLM (Native SAC SEP-41 Testnet)",
      totalAmount: 500,
      proposedProtocolFeeBps: 50,
      autoReleaseWindowSecs: 60,
      autoReleaseInitiator: freelancerAddr,
      finalOnChainStatus: finalDeal1.status,
      transactions: {
        createAndFund500: {
          ...createDeal1Tx,
          observedRoundtripSecs: createDeal1Res.elapsedSec,
        },
        submitMilestone0Sha256: {
          ...submit0Tx,
          fileName: ms0FileName,
          sha256: ms0Sha256,
          observedRoundtripSecs: submit0Res.elapsedSec,
        },
        approveMilestone0Payout: {
          ...approve0Tx,
          grossAmount: 250,
          netFreelancerPayout: 248.75,
          proposedProtocolFee: 1.25,
          observedRoundtripSecs: approve0Res.elapsedSec,
        },
        submitMilestone1Sha256: {
          ...submit1Tx,
          fileName: ms1FileName,
          sha256: ms1Sha256,
          observedRoundtripSecs: submit1Res.elapsedSec,
        },
        claimAutoReleaseMilestone1After60s: {
          ...claim1Tx,
          initiatorAccount: freelancerAddr,
          grossAmount: 250,
          netFreelancerPayout: 248.75,
          proposedProtocolFee: 1.25,
          observedRoundtripSecs: claim1Res.elapsedSec,
        },
      },
    },
    zkVerificationFlow: {
      dealId: deal2Id,
      title: deal2Params.title,
      curve: "BN254 (Groth16 native Protocol 25/30 env.crypto().bn254().pairing_check)",
      publicCommitmentHex: commitmentHex,
      zkVerifiedOnChain: Boolean(finalDeal2?.milestones?.[0]?.zk_verified),
      createDealTx: createDeal2Tx,
      submitZkMilestoneTx: {
        ...submitZkTx,
        observedRoundtripSecs: submitZkRes.elapsedSec,
      },
    },
  };

  // The web app imports its own copy; write both so receipts and fees never show an older run.
  const evidenceJson = JSON.stringify(evidence, null, 2);
  for (const target of ["docs/testnet-evidence.json", "web/src/lib/testnet-evidence-data.json"]) {
    fs.writeFileSync(target, evidenceJson, "utf8");
  }
  console.log("\n=== SUCCESS! Saved verified Testnet evidence to docs/testnet-evidence.json and web/src/lib/testnet-evidence-data.json ===");
}

main().catch((err) => {
  console.error("\nFATAL ERROR:", err?.stderr?.toString?.() || err.message || err);
  process.exit(1);
});
