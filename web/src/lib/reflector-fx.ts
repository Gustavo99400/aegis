export type SupportedFiat = "BRL" | "MXN" | "ARS" | "EUR" | "PEN" | "COP";

export interface ReflectorQuote {
  symbol: SupportedFiat;
  name: string;
  flag: string;
  ratePerUsd: number;
  unitPriceUsd: number;
  oracleContract: string;
  updatedAt: string;
  source: "reflector_testnet_live" | "informative_reference";
}

export const REFLECTOR_TESTNET_FX_CONTRACT =
  "CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W";

export const REFLECTOR_MAINNET_FX_CONTRACT =
  "CBKGPWGKSKZF52CFHMTRR23TBWTPMRDIYZ4O2P5VS65BMHYH4DXMCJZC";

export const AEGIS_CORE_TESTNET_CONTRACT =
  "CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2";

export const AEGIS_SMART_WALLET_TESTNET_CONTRACT =
  "CAKKEBZMPPCFNKPE5QLNLVS5URFB4SL5FPE3PZB7HYT3NBONNIBZO7G4";

/**
 * Verified live quotes queried from Stellar Testnet Reflector SEP-0040 FX Oracle
 * (CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W, decimals=14)
 * via AegisCore::quote_milestone_fx on 2026-12-19T18:00:00.000Z.
 *
 * Note: PEN and COP are not currently published on Reflector's Testnet FX feed and
 * are therefore explicitly labeled as informative reference rates.
 * All local-currency equivalents are informative quotes — not direct bank payouts.
 */
export const REFLECTOR_QUOTES: Record<SupportedFiat, ReflectorQuote> = {
  BRL: {
    symbol: "BRL",
    name: "Real brasileño (Reflector Testnet)",
    flag: "R$",
    ratePerUsd: 5.6715,
    unitPriceUsd: 0.17632,
    oracleContract: REFLECTOR_TESTNET_FX_CONTRACT,
    updatedAt: "2026-12-19T18:00:00.000Z",
    source: "reflector_testnet_live",
  },
  MXN: {
    symbol: "MXN",
    name: "Peso mexicano (Reflector Testnet)",
    flag: "$",
    ratePerUsd: 19.9887,
    unitPriceUsd: 0.050028,
    oracleContract: REFLECTOR_TESTNET_FX_CONTRACT,
    updatedAt: "2026-12-19T18:00:00.000Z",
    source: "reflector_testnet_live",
  },
  ARS: {
    symbol: "ARS",
    name: "Peso argentino (Reflector Testnet)",
    flag: "$",
    ratePerUsd: 1622.943,
    unitPriceUsd: 0.000616,
    oracleContract: REFLECTOR_TESTNET_FX_CONTRACT,
    updatedAt: "2026-12-19T18:00:00.000Z",
    source: "reflector_testnet_live",
  },
  EUR: {
    symbol: "EUR",
    name: "Euro (Reflector Testnet)",
    flag: "€",
    ratePerUsd: 0.9342,
    unitPriceUsd: 1.0704,
    oracleContract: REFLECTOR_TESTNET_FX_CONTRACT,
    updatedAt: "2026-12-19T18:00:00.000Z",
    source: "reflector_testnet_live",
  },
  PEN: {
    symbol: "PEN",
    name: "Sol peruano (Ref. informativa)",
    flag: "S/",
    ratePerUsd: 3.74,
    unitPriceUsd: 0.26738,
    oracleContract: REFLECTOR_TESTNET_FX_CONTRACT,
    updatedAt: "2026-12-19T18:00:00.000Z",
    source: "informative_reference",
  },
  COP: {
    symbol: "COP",
    name: "Peso colombiano (Ref. informativa)",
    flag: "$",
    ratePerUsd: 4320,
    unitPriceUsd: 0.000231,
    oracleContract: REFLECTOR_TESTNET_FX_CONTRACT,
    updatedAt: "2026-12-19T18:00:00.000Z",
    source: "informative_reference",
  },
};

export function formatReflectorLocalEquivalent(
  amountUsd: number,
  fiat: SupportedFiat
): string {
  const quote = REFLECTOR_QUOTES[fiat];
  const converted = amountUsd * quote.ratePerUsd;
  const formatted = converted.toLocaleString("en-US", {
    maximumFractionDigits: converted >= 1000 ? 0 : 2,
    minimumFractionDigits: converted >= 1000 ? 0 : 2,
  });
  return `${quote.flag} ${formatted} ${quote.symbol}`;
}

export function isReflectorLiveFeed(fiat: SupportedFiat): boolean {
  return REFLECTOR_QUOTES[fiat].source === "reflector_testnet_live";
}
