import {
  Account,
  BASE_FEE,
  Contract,
  Networks,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
} from "@stellar/stellar-sdk";

export const SOROBAN_TESTNET_RPC_URL =
  process.env.NEXT_PUBLIC_SOROBAN_RPC_URL || "https://soroban-testnet.stellar.org";

export const AEGIS_CORE_CONTRACT_ID =
  process.env.NEXT_PUBLIC_AEGIS_CONTRACT_ID ||
  "CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2";

export const NATIVE_XLM_SAC_ID =
  process.env.NEXT_PUBLIC_NATIVE_XLM_SAC_ID ||
  "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC";

export const STELLAR_EXPERT_TESTNET_URL =
  process.env.NEXT_PUBLIC_STELLAR_EXPERT_URL ||
  "https://stellar.expert/explorer/testnet";

// Any valid G... account works as source for read-only simulateTransaction calls.
const READONLY_SOURCE_ACCOUNT =
  "GAHVK25KAU6RBVCGAV7QCDPKOYTQFXONVR65YVJGZBKG4Y3NFCYQIHQP";

const DEAL_STATUS_LABELS: Record<number, string> = {
  0: "Draft",
  1: "Active",
  2: "Completed",
  3: "Cancelled",
};

const MILESTONE_STATUS_LABELS: Record<number, string> = {
  0: "Pending",
  1: "Submitted",
  2: "Approved",
  3: "AutoReleased",
  4: "Disputed",
  5: "Resolved",
  6: "Refunded",
};

export interface OnChainMilestone {
  index: number;
  title: string;
  amountStroops: string;
  amount: number;
  statusCode: number;
  status: string;
  evidenceHash: string | null;
  deliveryNote: string;
  submittedAt: number;
  submittedAtIso: string | null;
  zkVerified: boolean;
}

export interface OnChainDeal {
  id: number;
  title: string;
  client: string;
  provider: string;
  arbiter: string;
  token: string;
  assetSymbol: string;
  totalAmountStroops: string;
  totalAmount: number;
  settledAmountStroops: string;
  settledAmount: number;
  autoReleaseSecs: number;
  statusCode: number;
  status: string;
  createdAt: number;
  createdAtIso: string;
  milestones: OnChainMilestone[];
}

export interface LiveDealQueryResult {
  checkedAt: string;
  latestLedger: number;
  protocolVersion: number;
  rpcUrl: string;
  contractId: string;
  contractExplorerUrl: string;
  dealCount: number;
  deal: OnChainDeal;
}

export interface LiveHashVerifyResult {
  checkedAt: string;
  latestLedger: number;
  rpcUrl: string;
  contractId: string;
  contractExplorerUrl: string;
  dealsScanned: number;
  matched: boolean;
  match: {
    dealId: number;
    dealTitle: string;
    dealStatus: string;
    milestoneIndex: number;
    milestoneTitle: string;
    milestoneStatus: string;
    amount: number;
    assetSymbol: string;
    deliveryNote: string;
    submittedAtIso: string | null;
    zkVerified: boolean;
    evidenceHash: string;
    client: string;
    provider: string;
  } | null;
}

function bytesToHex(val: unknown): string | null {
  if (!val) return null;
  if (typeof val === "string") {
    const clean = val.trim().toLowerCase();
    return /^[0-9a-f]{64}$/.test(clean) ? clean : null;
  }
  if (val instanceof Uint8Array || Buffer.isBuffer(val)) {
    return Buffer.from(val).toString("hex").toLowerCase();
  }
  return null;
}

function toNumberBigInt(val: unknown): number {
  if (typeof val === "bigint") return Number(val);
  if (typeof val === "number") return val;
  if (typeof val === "string") return Number(val);
  return 0;
}

function toStroopsString(val: unknown): string {
  if (typeof val === "bigint") return val.toString();
  if (typeof val === "number") return Math.trunc(val).toString();
  if (typeof val === "string") return val;
  return "0";
}

function normalizeStatusCode(raw: unknown): number {
  if (typeof raw === "number") return raw;
  if (typeof raw === "bigint") return Number(raw);
  if (Array.isArray(raw) && typeof raw[0] === "number") return raw[0];
  return -1;
}

function createServer(): rpc.Server {
  return new rpc.Server(SOROBAN_TESTNET_RPC_URL);
}

async function simulateReadOnly(
  server: rpc.Server,
  fnName: string,
  ...args: Parameters<Contract["call"]> extends [string, ...infer R] ? R : never
): Promise<unknown> {
  const contract = new Contract(AEGIS_CORE_CONTRACT_ID);
  const source = new Account(READONLY_SOURCE_ACCOUNT, "0");
  const tx = new TransactionBuilder(source, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(contract.call(fnName, ...args))
    .setTimeout(30)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(sim) || !sim.result?.retval) {
    const errText =
      "error" in sim && typeof sim.error === "string"
        ? sim.error
        : `Simulation failed for ${fnName}`;
    throw new Error(errText);
  }
  return scValToNative(sim.result.retval);
}

function decodeDeal(raw: Record<string, unknown>): OnChainDeal {
  const token = String(raw.token || "");
  const assetSymbol = token === NATIVE_XLM_SAC_ID ? "XLM" : "SEP-41";
  const totalStroops = toStroopsString(raw.total_amount);
  const settledStroops = toStroopsString(raw.settled_amount);
  const statusCode = normalizeStatusCode(raw.status);
  const createdAt = toNumberBigInt(raw.created_at);

  const rawMilestones = Array.isArray(raw.milestones)
    ? (raw.milestones as Record<string, unknown>[])
    : [];

  const milestones: OnChainMilestone[] = rawMilestones.map((m, index) => {
    const mStatusCode = normalizeStatusCode(m.status);
    const amountStroops = toStroopsString(m.amount);
    const submittedAt = toNumberBigInt(m.submitted_at);
    return {
      index,
      title: String(m.title || `Milestone ${index + 1}`),
      amountStroops,
      amount: Number(BigInt(amountStroops)) / 1e7,
      statusCode: mStatusCode,
      status: MILESTONE_STATUS_LABELS[mStatusCode] || `Code(${mStatusCode})`,
      evidenceHash: bytesToHex(m.evidence_hash),
      deliveryNote: String(m.delivery_note || ""),
      submittedAt,
      submittedAtIso:
        submittedAt > 0 ? new Date(submittedAt * 1000).toISOString() : null,
      zkVerified: Boolean(m.zk_verified),
    };
  });

  return {
    id: toNumberBigInt(raw.id),
    title: String(raw.title || ""),
    client: String(raw.client || ""),
    provider: String(raw.provider || ""),
    arbiter: String(raw.arbiter || ""),
    token,
    assetSymbol,
    totalAmountStroops: totalStroops,
    totalAmount: Number(BigInt(totalStroops)) / 1e7,
    settledAmountStroops: settledStroops,
    settledAmount: Number(BigInt(settledStroops)) / 1e7,
    autoReleaseSecs: toNumberBigInt(raw.auto_release_secs),
    statusCode,
    status: DEAL_STATUS_LABELS[statusCode] || `Code(${statusCode})`,
    createdAt,
    createdAtIso:
      createdAt > 0
        ? new Date(createdAt * 1000).toISOString()
        : new Date().toISOString(),
    milestones,
  };
}

export async function readDealCountLive(): Promise<{
  dealCount: number;
  latestLedger: number;
  protocolVersion: number;
  checkedAt: string;
}> {
  const server = createServer();
  const [ledgerInfo, rawCount] = await Promise.all([
    server.getLatestLedger(),
    simulateReadOnly(server, "get_deal_count"),
  ]);
  return {
    dealCount: toNumberBigInt(rawCount),
    latestLedger: ledgerInfo.sequence,
    protocolVersion: Number(ledgerInfo.protocolVersion),
    checkedAt: new Date().toISOString(),
  };
}

export async function readDealLive(dealId: number): Promise<LiveDealQueryResult> {
  const server = createServer();
  const [ledgerInfo, rawCount, rawDeal] = await Promise.all([
    server.getLatestLedger(),
    simulateReadOnly(server, "get_deal_count"),
    simulateReadOnly(
      server,
      "get_deal",
      nativeToScVal(BigInt(dealId), { type: "u64" })
    ),
  ]);

  if (!rawDeal || typeof rawDeal !== "object") {
    throw new Error(`Deal #${dealId} not found`);
  }

  return {
    checkedAt: new Date().toISOString(),
    latestLedger: ledgerInfo.sequence,
    protocolVersion: Number(ledgerInfo.protocolVersion),
    rpcUrl: SOROBAN_TESTNET_RPC_URL,
    contractId: AEGIS_CORE_CONTRACT_ID,
    contractExplorerUrl: `${STELLAR_EXPERT_TESTNET_URL}/contract/${AEGIS_CORE_CONTRACT_ID}`,
    dealCount: toNumberBigInt(rawCount),
    deal: decodeDeal(rawDeal as Record<string, unknown>),
  };
}

export async function verifyEvidenceHashOnChain(
  hashHex: string
): Promise<LiveHashVerifyResult> {
  const normalized = hashHex.trim().toLowerCase();
  const server = createServer();
  const [ledgerInfo, rawCount] = await Promise.all([
    server.getLatestLedger(),
    simulateReadOnly(server, "get_deal_count"),
  ]);

  const totalDeals = toNumberBigInt(rawCount);
  const maxToScan = Math.min(totalDeals, 25);
  const ids = Array.from({ length: maxToScan }, (_, i) => i + 1);

  const results = await Promise.allSettled(
    ids.map((id) =>
      simulateReadOnly(
        server,
        "get_deal",
        nativeToScVal(BigInt(id), { type: "u64" })
      )
    )
  );

  let match: LiveHashVerifyResult["match"] = null;
  let scanned = 0;

  for (const res of results) {
    if (res.status !== "fulfilled" || !res.value || typeof res.value !== "object") {
      continue;
    }
    scanned += 1;
    const deal = decodeDeal(res.value as Record<string, unknown>);
    const hit = deal.milestones.find(
      (m) => m.evidenceHash && m.evidenceHash.toLowerCase() === normalized
    );
    if (hit) {
      match = {
        dealId: deal.id,
        dealTitle: deal.title,
        dealStatus: deal.status,
        milestoneIndex: hit.index,
        milestoneTitle: hit.title,
        milestoneStatus: hit.status,
        amount: hit.amount,
        assetSymbol: deal.assetSymbol,
        deliveryNote: hit.deliveryNote,
        submittedAtIso: hit.submittedAtIso,
        zkVerified: hit.zkVerified,
        evidenceHash: hit.evidenceHash!,
        client: deal.client,
        provider: deal.provider,
      };
      break;
    }
  }

  return {
    checkedAt: new Date().toISOString(),
    latestLedger: ledgerInfo.sequence,
    rpcUrl: SOROBAN_TESTNET_RPC_URL,
    contractId: AEGIS_CORE_CONTRACT_ID,
    contractExplorerUrl: `${STELLAR_EXPERT_TESTNET_URL}/contract/${AEGIS_CORE_CONTRACT_ID}`,
    dealsScanned: scanned,
    matched: Boolean(match),
    match,
  };
}
