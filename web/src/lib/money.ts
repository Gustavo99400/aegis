/**
 * Dollar sign for an amount in the given asset. Only USDC, a dollar stablecoin, gets one:
 * "$1,200 USDC", but "250 XLM" and "90 EURC".
 */
export function moneySign(currency: string): string {
  return currency === "USDC" ? "$" : "";
}

/** Amount shown without a currency code next to it: "$1,200" for USDC, "250 XLM" for anything else. */
export function formatShortAmount(amount: number, currency: string): string {
  const value = amount.toLocaleString("en-US");
  return currency === "USDC" ? `$${value}` : `${value} ${currency}`;
}

/** Keep Stellar's seven decimal places and the page's language. */
export function formatMoney(amount: number, currency: string, lang: "es" | "en" = "es"): string {
  const value = new Intl.NumberFormat(lang === "es" ? "es-PE" : "en-US", {
    minimumFractionDigits: 2, maximumFractionDigits: 7,
  }).format(amount);
  const number = lang === "es" ? value.replace(/,/g, "\u00a0").replace(/\./g, ",") : value;
  return `${moneySign(currency)}${number}\u00a0${currency}`;
}
