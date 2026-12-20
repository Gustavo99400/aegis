"use client";

import {
  getNetwork,
  isConnected,
  requestAccess,
  signTransaction,
} from "@stellar/freighter-api";
import {
  Address,
  BASE_FEE,
  Contract,
  Networks,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  scValToNative,
  xdr,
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

const DEFAULT_PROVIDER_TESTNET =
  "GA3XIRHLP3ZYZGICZOLQUCXZAFYVPUP7K5WKY3FEN6KJUIPHREKEX6LE";
const FALLBACK_ALT_PROVIDER_TESTNET =
  "GBRPCRGJY264NO5F6HULOSCOTGUEZO2PUM2COAGL7N2K77JAIE3J73NV";
const DEFAULT_ARBITER_TESTNET =
  "GAPJFACE5I6MLCBHZ3WVEROCUPF4MT3NRRRKMSGES5LZBALAFDI2YNKU";
const FALLBACK_ALT_ARBITER_TESTNET =
  "GAHVK25KAU6RBVCGAV7QCDPKOYTQFXONVR65YVJGZBKG4Y3NFCYQIHQP";

export interface FreighterDealMilestoneInput {
  title: string;
  amountXlm: number;
}

export interface FreighterFundInput {
  title: string;
  milestones: FreighterDealMilestoneInput[];
  autoReleaseSecs: number;
  optionalProviderAddress?: string;
}

export type FreighterFundPhase =
  | "connecting"
  | "preparing"
  | "signing"
  | "submitting"
  | "confirming";

export interface FreighterFundResult {
  dealId: number | null;
  txHash: string;
  ledger: number | null;
  clientAddress: string;
  providerAddress: string;
  arbiterAddress: string;
  totalXlm: number;
  explorerTxUrl: string;
  explorerContractUrl: string;
}

function isValidStellarPublicKey(value?: string): value is string {
  return Boolean(value && /^G[A-Z2-7]{55}$/.test(value.trim()));
}

function xlmToStroops(xlm: number): bigint {
  const stroops = Math.round(xlm * 1e7);
  if (!Number.isFinite(stroops) || stroops <= 0) {
    throw new Error("Cada hito debe tener un monto en XLM mayor que cero.");
  }
  return BigInt(stroops);
}

function buildCreateDealParamsScVal(params: {
  client: string;
  provider: string;
  arbiter: string;
  token: string;
  title: string;
  autoReleaseSecs: number;
  milestones: FreighterDealMilestoneInput[];
}): xdr.ScVal {
  // Soroban #[contracttype] structs serialize as ScVal::Map with keys sorted alphabetically.
  const msVec = xdr.ScVal.scvVec(
    params.milestones.map((ms) =>
      xdr.ScVal.scvMap([
        new xdr.ScMapEntry({
          key: xdr.ScVal.scvSymbol("amount"),
          val: nativeToScVal(xlmToStroops(ms.amountXlm), { type: "i128" }),
        }),
        new xdr.ScMapEntry({
          key: xdr.ScVal.scvSymbol("title"),
          val: nativeToScVal(ms.title.trim().slice(0, 80) || "Hito", {
            type: "string",
          }),
        }),
      ])
    )
  );

  const safeSecs = Math.max(30, Math.floor(params.autoReleaseSecs));

  return xdr.ScVal.scvMap([
    new xdr.ScMapEntry({
      key: xdr.ScVal.scvSymbol("arbiter"),
      val: new Address(params.arbiter).toScVal(),
    }),
    new xdr.ScMapEntry({
      key: xdr.ScVal.scvSymbol("auto_release_secs"),
      val: nativeToScVal(BigInt(safeSecs), { type: "u64" }),
    }),
    new xdr.ScMapEntry({
      key: xdr.ScVal.scvSymbol("client"),
      val: new Address(params.client).toScVal(),
    }),
    new xdr.ScMapEntry({
      key: xdr.ScVal.scvSymbol("creator"),
      val: new Address(params.client).toScVal(),
    }),
    new xdr.ScMapEntry({
      key: xdr.ScVal.scvSymbol("fund_now"),
      val: nativeToScVal(true, { type: "bool" }),
    }),
    new xdr.ScMapEntry({
      key: xdr.ScVal.scvSymbol("milestones"),
      val: msVec,
    }),
    new xdr.ScMapEntry({
      key: xdr.ScVal.scvSymbol("provider"),
      val: new Address(params.provider).toScVal(),
    }),
    new xdr.ScMapEntry({
      key: xdr.ScVal.scvSymbol("title"),
      val: nativeToScVal(
        params.title.trim().slice(0, 100) || "Acuerdo Aegis Testnet",
        { type: "string" }
      ),
    }),
    new xdr.ScMapEntry({
      key: xdr.ScVal.scvSymbol("token"),
      val: new Address(params.token).toScVal(),
    }),
  ]);
}

export async function fundDealOnTestnetWithFreighter(
  input: FreighterFundInput,
  onPhase?: (phase: FreighterFundPhase) => void
): Promise<FreighterFundResult> {
  if (!input.milestones.length || input.milestones.length > 20) {
    throw new Error("El contrato requiere entre 1 y 20 hitos.");
  }

  onPhase?.("connecting");

  const conn = await isConnected();
  if (conn.error || !conn.isConnected) {
    throw new Error(
      "Freighter no está instalado o activo en este navegador. Instálalo en freighter.app y activa Testnet."
    );
  }

  const access = await requestAccess();
  if (access.error || !isValidStellarPublicKey(access.address)) {
    throw new Error(
      "Se canceló el permiso de Freighter o no se obtuvo una dirección Stellar válida."
    );
  }
  const clientAddress = access.address.trim();

  const net = await getNetwork();
  const isTestnet =
    net.network?.toUpperCase() === "TESTNET" ||
    net.networkPassphrase === Networks.TESTNET;
  if (net.error || !isTestnet) {
    throw new Error(
      `Freighter está en "${net.network || "otra red"}". Cambia Freighter a TESTNET antes de firmar para no usar fondos reales.`
    );
  }

  // Enforce AegisCore party distinctness: client != provider != arbiter.
  const arbiterAddress =
    clientAddress === DEFAULT_ARBITER_TESTNET
      ? FALLBACK_ALT_ARBITER_TESTNET
      : DEFAULT_ARBITER_TESTNET;

  let providerAddress = isValidStellarPublicKey(input.optionalProviderAddress)
    ? input.optionalProviderAddress.trim()
    : DEFAULT_PROVIDER_TESTNET;

  if (providerAddress === clientAddress || providerAddress === arbiterAddress) {
    providerAddress =
      DEFAULT_PROVIDER_TESTNET !== clientAddress
        ? DEFAULT_PROVIDER_TESTNET
        : FALLBACK_ALT_PROVIDER_TESTNET;
  }

  onPhase?.("preparing");

  const server = new rpc.Server(SOROBAN_TESTNET_RPC_URL);
  let account;
  try {
    account = await server.getAccount(clientAddress);
  } catch {
    throw new Error(
      `La cuenta ${clientAddress.slice(0, 8)}… no existe aún en Stellar Testnet. Fondea XLM gratis con Friendbot (friendbot.stellar.org/?addr=${clientAddress}) e inténtalo de nuevo.`
    );
  }

  const contract = new Contract(AEGIS_CORE_CONTRACT_ID);
  const paramsScVal = buildCreateDealParamsScVal({
    client: clientAddress,
    provider: providerAddress,
    arbiter: arbiterAddress,
    token: NATIVE_XLM_SAC_ID,
    title: input.title,
    autoReleaseSecs: input.autoReleaseSecs,
    milestones: input.milestones,
  });

  const rawTx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(contract.call("create_deal", paramsScVal))
    .setTimeout(180)
    .build();

  let preparedTx;
  try {
    preparedTx = await server.prepareTransaction(rawTx);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    if (detail.toLowerCase().includes("balance") || detail.includes("Error(Contract")) {
      throw new Error(
        `La simulación en Soroban falló (verifica tener suficiente XLM en Testnet para el depósito y la tarifa de red): ${detail}`
      );
    }
    throw new Error(`No se pudo simular la transacción en Soroban Testnet: ${detail}`);
  }

  onPhase?.("signing");

  const signed = await signTransaction(preparedTx.toXDR(), {
    networkPassphrase: Networks.TESTNET,
    address: clientAddress,
  });
  if (signed.error || !signed.signedTxXdr) {
    throw new Error(
      "Firma cancelada en Freighter. No se envió ninguna transacción."
    );
  }

  onPhase?.("submitting");

  const signedTx = TransactionBuilder.fromXDR(
    signed.signedTxXdr,
    Networks.TESTNET
  );
  const sendRes = await server.sendTransaction(signedTx);

  if (sendRes.status === "ERROR") {
    throw new Error(
      "Soroban Testnet rechazó la transacción. Verifica el balance de XLM en Testnet y vuelve a intentar."
    );
  }

  const txHash = sendRes.hash;
  onPhase?.("confirming");

  for (let attempt = 0; attempt < 30; attempt++) {
    await new Promise((r) => setTimeout(r, 1200));
    const statusRes = await server.getTransaction(txHash);
    if (statusRes.status === rpc.Api.GetTransactionStatus.SUCCESS) {
      let dealId: number | null = null;
      if (statusRes.returnValue) {
        try {
          const decoded = scValToNative(statusRes.returnValue);
          if (typeof decoded === "bigint" || typeof decoded === "number") {
            dealId = Number(decoded);
          }
        } catch {
          dealId = null;
        }
      }
      const totalXlm = Number(
        input.milestones.reduce((s, m) => s + m.amountXlm, 0).toFixed(4)
      );
      return {
        dealId,
        txHash,
        ledger: statusRes.ledger ?? null,
        clientAddress,
        providerAddress,
        arbiterAddress,
        totalXlm,
        explorerTxUrl: `${STELLAR_EXPERT_TESTNET_URL}/tx/${txHash}`,
        explorerContractUrl: `${STELLAR_EXPERT_TESTNET_URL}/contract/${AEGIS_CORE_CONTRACT_ID}`,
      };
    }
    if (statusRes.status === rpc.Api.GetTransactionStatus.FAILED) {
      throw new Error(
        `La transacción ${txHash.slice(0, 10)}… falló en el ledger. Revísala en Stellar Expert.`
      );
    }
  }

  throw new Error(
    `La transacción ${txHash.slice(0, 10)}… se envió pero tardó demasiado en confirmar. Revísala en ${STELLAR_EXPERT_TESTNET_URL}/tx/${txHash}`
  );
}
