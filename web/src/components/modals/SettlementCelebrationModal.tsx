"use client";
import React from "react";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import AegisLogo, { WORDMARK } from "@/components/brand/AegisLogo";
import { PanelDialog } from "@/components/panel/Panel";
import { escapeHtml } from "@/lib/downloads";
import { formatMoney } from "@/lib/money";
export default function SettlementCelebrationModal() {
  const { celebrationReceipt: receipt, setCelebrationReceipt } = useMockVaults();
  const { lang } = useLanguage(); const es = lang === "es";
  if (!receipt) return null;
  const historical = receipt.source === "testnet_snapshot";
  const note = historical ? (es ? "Copia histórica de Testnet. No es una nueva transacción." : "Historical Testnet copy. This is not a new transaction.") : (es ? "Simulación local. No se movieron fondos ni se verificó una transacción de red." : "Local simulation. No funds moved and no network transaction was verified.");
  const network = receipt.networkFeeXlm === undefined ? (es ? "Sin transacción de red" : "No network transaction") : `${receipt.networkFeeXlm.toFixed(7)} XLM (${es ? "histórica" : "historical"})`;
  const payment = ["milestone_released", "auto_released", "dispute_split", "refund"].includes(receipt.type);
  const facts = [[es ? "Referencia" : "Reference", receipt.id], [es ? "Fecha" : "Date", new Date(receipt.timestamp).toLocaleString(es ? "es-PE" : "en-US")], [es ? "Comisión" : "Fee", formatMoney(receipt.feeUsdc, receipt.currency, lang)], ...(payment ? [[es ? "Neto" : "Net", formatMoney(Number((receipt.amountUsdc - receipt.feeUsdc).toFixed(7)), receipt.currency, lang)]] : []), [es ? "Red" : "Network", network]];
  const identifiers = [[es ? "Origen" : "From", receipt.fromAddress], [es ? "Destino" : "To", receipt.toAddress], es ? [historical ? "Transacción histórica" : "Identificador simulado", receipt.txHash] : [historical ? "Historical transaction" : "Simulated identifier", receipt.txHash], ...(receipt.sha256Proof ? [["SHA-256", receipt.sha256Proof]] : [])];
  function download() {
    if (!receipt) return;
    const safe = escapeHtml;
    const svg = `<svg width="95" height="28" viewBox="${WORDMARK.viewBox}" aria-label="Aegis"><path fill="currentColor" d="${WORDMARK.solid}"/><path fill="currentColor" d="${WORDMARK.arm}"/></svg>`;
    const html = `<!doctype html><html lang="${es ? "es" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safe(receipt.id)} — Aegis</title><style>body{font-family:Chivo,Arial,sans-serif;color:#260A1B;background:#FBF7FB;padding:24px;line-height:1.5;font-size:17px;font-variant-numeric:tabular-nums}.receipt{max-width:640px;margin:auto;padding:28px;background:#fff;border-top:8px solid #260A1B}h1{font-size:28px;line-height:1.2}.amount{font-size:32px;font-weight:700;letter-spacing:-.04em}dl{border-block:1px solid #DCCBDA;padding-block:20px}dl>div{display:flex;justify-content:space-between;gap:16px;margin-block:8px}dd{margin:0;text-align:right}dt{color:#6B4A5E}.id{overflow-wrap:anywhere}h2{font-size:18px}p{margin:12px 0}@media(max-width:480px){body{padding:12px}.receipt{padding:20px}dl>div{display:block}dd{text-align:left}}@media print{body{padding:0;background:white}.receipt{max-width:none}}</style></head><body><article class="receipt">${svg}<h1>${es ? "Recibo" : "Receipt"}</h1><p>${safe(receipt.vaultTitle)}</p><p>${safe(receipt.milestoneTitle)}</p><p class="amount">${safe(formatMoney(receipt.amountUsdc, receipt.currency, lang))}</p><p>${safe(note)}</p><dl>${facts.map(([a,b]) => `<div><dt>${safe(a)}</dt><dd>${safe(b)}</dd></div>`).join("")}</dl>${identifiers.map(([a,b]) => `<section><h2>${safe(a)}</h2><p class="id">${safe(b)}</p></section>`).join("")}</article></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `Recibo-Aegis-${receipt.id}.html`; a.click(); URL.revokeObjectURL(url);
  }
  return <PanelDialog title={es ? "Recibo" : "Receipt"} onClose={() => setCelebrationReceipt(null)}>
    <article className="p-receipt"><AegisLogo armColor="currentColor" /><h2>{receipt.vaultTitle}</h2><p>{receipt.milestoneTitle}</p><p className="p-total">{formatMoney(receipt.amountUsdc, receipt.currency, lang)}</p><p className="p-note">{note}</p>{receipt.type === "proof_anchored" && <p>{es ? "Registro de archivo; sin movimiento de dinero." : "File record; no money moved."}</p>}
      <dl className="p-facts">{facts.map(([a,b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl>
      {identifiers.map(([a,b]) => <div className="p-hash" key={a}><h3>{a}</h3><code>{b}</code></div>)}
      {historical && <a className="p-link" target="_blank" rel="noreferrer" href={`https://stellar.expert/explorer/testnet/tx/${encodeURIComponent(receipt.txHash)}`}>{es ? "Ver transacción histórica" : "View historical transaction"}</a>}
    </article><div className="p-actions end no-print"><button type="button" className="p-button secondary" onClick={() => window.print()}>{es ? "Imprimir / PDF" : "Print / PDF"}</button><button type="button" className="p-button secondary" onClick={download}>{es ? "Descargar recibo" : "Download receipt"}</button><button type="button" className="p-button" onClick={() => setCelebrationReceipt(null)}>{es ? "Listo" : "Done"}</button></div>
  </PanelDialog>;
}
