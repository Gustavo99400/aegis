/**
 * Reflector Network SEP-0040 FX Oracle Reference Feeds
 * Official Stellar Testnet Fiat FX Contract:
 * CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W
 */

export type SupportedFiat = "PEN" | "COP" | "BRL" | "MXN" | "ARS" | "EUR";

export const REFLECTOR_TESTNET_FX_CONTRACT =
  "CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W";

export const TRUSTLESS_WORK_TESTNET_API =
  "https://dev.api.trustlesswork.com";

export interface FiatFeedMeta {
  code: SupportedFiat;
  nameEs: string;
  nameEn: string;
  prefix: string;
  /** USD value of 1 unit of local currency (mirrors Reflector SEP-40 `lastprice` / 10^14) */
  usdPerUnit: number;
}

export const REFLECTOR_FX_FEEDS: Record<SupportedFiat, FiatFeedMeta> = {
  PEN: {
    code: "PEN",
    nameEs: "Sol Peruano",
    nameEn: "Peruvian Sol",
    prefix: "S/",
    usdPerUnit: 0.27, // ~3.70 PEN per USDC
  },
  COP: {
    code: "COP",
    nameEs: "Peso Colombiano",
    nameEn: "Colombian Peso",
    prefix: "COP $",
    usdPerUnit: 0.00024, // ~4,166 COP per USDC
  },
  BRL: {
    code: "BRL",
    nameEs: "Real Brasileño",
    nameEn: "Brazilian Real",
    prefix: "R$",
    usdPerUnit: 0.172, // ~5.81 BRL per USDC
  },
  MXN: {
    code: "MXN",
    nameEs: "Peso Mexicano",
    nameEn: "Mexican Peso",
    prefix: "MX$",
    usdPerUnit: 0.05, // ~20.00 MXN per USDC
  },
  ARS: {
    code: "ARS",
    nameEs: "Peso Argentino",
    nameEn: "Argentine Peso",
    prefix: "ARS $",
    usdPerUnit: 0.00095, // ~1,052 ARS per USDC
  },
  EUR: {
    code: "EUR",
    nameEs: "Euro",
    nameEn: "Euro",
    prefix: "€",
    usdPerUnit: 1.055,
  },
};

export function formatReflectorLocalEquivalent(
  usdcAmount: number,
  fiat: SupportedFiat
): string {
  const feed = REFLECTOR_FX_FEEDS[fiat];
  const localVal = usdcAmount / feed.usdPerUnit;
  const maxFrac = localVal >= 1000 ? 0 : 2;
  return `${feed.prefix} ${localVal.toLocaleString("en-US", {
    maximumFractionDigits: maxFrac,
  })} ${feed.code}`;
}
