"use client";
import React from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import AuthGuard from "@/components/auth/AuthGuard";
import { useMockVaults, type TransactionReceipt } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { csvCell } from "@/lib/downloads";
import { formatMoney } from "@/lib/money";
import { Vacio } from "@/components/panel/Panel";
import { Icono, type IconoNombre } from "@/components/brand/Iconos";

const TYPES: Record<TransactionReceipt["type"], [string, string, IconoNombre]> = {
  funding: ["Depósito", "Deposit", "cartera"], proof_anchored: ["Entrega registrada", "Delivery logged", "hoja"],
  refund: ["Reembolso", "Refund", "vuelve"], dispute_split: ["Reparto arbitral", "Arbitration split", "reparto"],
  milestone_released: ["Pago aprobado", "Approved payment", "aprueba"], auto_released: ["Cobro tras plazo", "Post-deadline payment", "reloj"],
};
function HistoryContent() {
  const { transactions, setCelebrationReceipt, pushToast } = useMockVaults();
  const { lang } = useLanguage(); const es = lang === "es";
  const params = useSearchParams(), router = useRouter();
  const search = params.get("q") || "", type = params.get("tipo") || "all", selectedId = params.get("recibo");
  const filtered = transactions.filter(tx => (type === "all" || tx.type === type) && [tx.id, tx.vaultTitle, tx.txHash].some(s => s.toLowerCase().includes(search.trim().toLowerCase())));
  const selected = filtered.find(tx => tx.id === selectedId) || (selectedId ? null : filtered[0]);
  function change(key: string, value: string) {
    const next = new URLSearchParams(params.toString()); if (value && value !== "all") next.set(key, value); else next.delete(key);
    router.replace(`/history${next.size ? "?" + next : ""}`, { scroll: false });
  }
  function exportCsv() {
    const header = "Mode,ID,Vault,Milestone,Type,Amount,Currency,Protocol_Fee,Network_Fee_XLM,Reference_Seconds,Ledger,Tx_Hash,Timestamp\r\n";
    const rows = filtered.map(r => [r.source === "testnet_snapshot" ? "Historical Testnet copy" : "Simulation", r.id, r.vaultTitle, r.milestoneTitle, r.type, r.amountUsdc, r.currency, r.feeUsdc, r.networkFeeXlm ?? "No network transaction", r.settlementSeconds, r.ledgerNumber, r.txHash, r.timestamp].map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([header + rows], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a"); a.href = url; a.download = "Aegis-Historial-Recibos.csv"; a.click(); URL.revokeObjectURL(url);
    pushToast(es ? "Historial exportado en CSV" : "History exported to CSV", "success");
  }
  function detail(tx: TransactionReceipt) { return <div className="p-receipt"><h2>{es ? "Recibo seleccionado" : "Selected receipt"}</h2><p>{tx.vaultTitle}</p><p>{tx.milestoneTitle}</p><p className="p-total">{formatMoney(tx.amountUsdc, tx.currency, lang)}</p><dl className="p-facts"><div><dt>{es ? "Comisión" : "Fee"}</dt><dd>{formatMoney(tx.feeUsdc, tx.currency, lang)}</dd></div><div><dt>{es ? "Fecha" : "Date"}</dt><dd>{new Date(tx.timestamp).toLocaleString(es ? "es-PE" : "en-US")}</dd></div><div><dt>{es ? "Referencia" : "Reference"}</dt><dd>{tx.id}</dd></div></dl><p className="p-note">{tx.source === "testnet_snapshot" ? (es ? "Copia histórica de Testnet." : "Historical Testnet copy.") : (es ? "Simulación local; no se movieron fondos." : "Local simulation; no funds moved.")}</p><button className="p-button" type="button" onClick={() => setCelebrationReceipt(tx)}>{es ? "Abrir recibo" : "Open receipt"}</button><Link className="p-link" href={`/vaults/${tx.vaultId}`}>{es ? "Ver acuerdo" : "View agreement"}</Link></div>; }
  return <div className="producto p-page"><header className="p-head"><div><h1>{es ? "Historial y recibos" : "History and receipts"}</h1><p>{es ? "Consulta cada movimiento o descarga los resultados filtrados." : "Review each record or download the filtered results."}</p></div><button type="button" className="p-button secondary" disabled={!filtered.length} onClick={exportCsv}><Icono nombre="hoja" />{es ? "Descargar CSV" : "Download CSV"}</button></header>
    <div className="p-layout p-history-layout"><section aria-label={es ? "Movimientos" : "Records"}><div className="p-toolbar"><label>{es ? "Buscar acuerdo o recibo" : "Search agreement or receipt"}<input type="search" value={search} onChange={e => change("q", e.target.value)} /></label><label>{es ? "Tipo de movimiento" : "Record type"}<select value={type} onChange={e => change("tipo", e.target.value)}><option value="all">{es ? "Todos" : "All"}</option>{Object.entries(TYPES).map(([key, names]) => <option key={key} value={key}>{names[es ? 0 : 1]}</option>)}</select></label></div>
      <p className="p-count" role="status">{filtered.length} {es ? "movimientos" : "records"}</p>
      {filtered.length ? <ul className="p-list">{filtered.map(tx => <li key={tx.id}><button className="p-row" type="button" aria-expanded={selectedId === tx.id} onClick={() => change("recibo", selectedId === tx.id ? "" : tx.id)}><div><span className="p-estado"><Icono nombre={TYPES[tx.type][2]} />{TYPES[tx.type][es ? 0 : 1]}</span><h3>{tx.vaultTitle}</h3><p>{tx.milestoneTitle}</p><p>{tx.id} / {new Date(tx.timestamp).toLocaleDateString(es ? "es-PE" : "en-US")}</p></div><span className="p-amount">{formatMoney(tx.amountUsdc, tx.currency, lang)}{tx.type === "proof_anchored" && <p>{es ? "Sin movimiento de dinero" : "No money moved"}</p>}</span></button>{selectedId === tx.id && <div className="p-inline-receipt">{detail(tx)}</div>}</li>)}</ul> : <Vacio title={transactions.length ? (es ? "Ningún recibo coincide" : "No receipts match") : (es ? "Todavía no hay recibos" : "No receipts yet")}><p>{es ? "Los movimientos de tus acuerdos aparecerán aquí." : "Your agreement records will appear here."}</p><Link href={transactions.length ? "/history" : "/dashboard"} className="p-button secondary">{es ? "Ver todos los acuerdos y movimientos" : "View all agreements and records"}</Link></Vacio>}
    </section><aside className="p-side">{selected ? detail(selected) : <p>{es ? "Elige un movimiento para ver su recibo." : "Choose a record to see its receipt."}</p>}</aside></div>
  </div>;
}
export default function HistoryPage() { return <AuthGuard><React.Suspense fallback={<p role="status">Cargando…</p>}><HistoryContent /></React.Suspense></AuthGuard>; }
