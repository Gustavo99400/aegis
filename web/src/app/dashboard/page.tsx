"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import AuthGuard from "@/components/auth/AuthGuard";
import { useAuth } from "@/context/AuthContext";
import { useMockVaults, type VaultRecord } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatMoney } from "@/lib/money";
import { formatReflectorLocalEquivalent, type SupportedFiat } from "@/lib/reflector-fx";
import { Estado, Vacio } from "@/components/panel/Panel";
import { Icono } from "@/components/brand/Iconos";

function state(v: VaultRecord) {
  if (v.milestones.some(m => m.state === "disputed")) return "disputed";
  if (v.milestones.some(m => m.state === "in_review")) return "in_review";
  if (v.milestones.every(m => m.state === "released")) return "released";
  return "in_progress";
}

function DashboardContent() {
  const { user } = useAuth();
  const { vaults, preferredFiat, setPreferredFiat } = useMockVaults();
  const { lang } = useLanguage();
  const es = lang === "es";
  const params = useSearchParams(), router = useRouter(), pathname = usePathname();
  const query = params.get("q") || "", filter = params.get("estado") || "all";
  function change(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value && value !== "all") next.set(key, value); else next.delete(key);
    router.replace(`${pathname}${next.size ? "?" + next : ""}`, { scroll: false });
  }
  const filtered = vaults.filter(v => {
    const s = state(v), q = query.trim().toLowerCase();
    const matches = [v.title, v.id, v.client.name, v.freelancer.name].some(x => x.toLowerCase().includes(q));
    return matches && (filter === "all" || (filter === "active" ? s !== "released" : s === filter));
  });
  const usdc = vaults.filter(v => v.currency === "USDC");
  const protectedAmount = usdc.reduce((n, v) => n + Math.max(0, v.totalUsdc - v.releasedUsdc - (v.refundedUsdc ?? 0)), 0);
  const released = usdc.reduce((n, v) => n + v.releasedUsdc, 0);
  const reviews = vaults.flatMap(v => v.milestones.filter(m => m.state === "in_review").map(m => ({ v, m })))
    .sort((a, b) => Date.parse(a.m.reviewDeadlineIso || "") - Date.parse(b.m.reviewDeadlineIso || ""));
  const next = reviews[0];
  const filters = [["all", "Todos", "All"], ["active", "Activos", "Active"], ["in_review", "Por revisar", "To review"], ["disputed", "En disputa", "Disputed"], ["released", "Pagados", "Paid"]];
  return <div className="producto p-page">
    <header className="p-head"><div><h1>{es ? "Tus acuerdos" : "Your agreements"}</h1><p>{user?.role === "arbiter" ? (es ? "Consulta los acuerdos y resuelve desde la mesa arbitral." : "Review agreements and settle from the arbitration desk.") : (es ? "Entregas, revisiones y pagos, en un solo lugar." : "Deliveries, reviews and payments, together.")}</p></div>
      <Link className="p-button" href={user?.role === "arbiter" ? "/arbiter" : "/vaults/new"}><Icono nombre={user?.role === "arbiter" ? "reparto" : "hitos"} />{user?.role === "arbiter" ? (es ? "Mesa arbitral" : "Arbitration desk") : (es ? "Crear acuerdo" : "Create agreement")}</Link>
    </header>
    <div className="p-layout"><section aria-label={es ? "Lista de acuerdos" : "Agreement list"}>
      <dl className="p-summary"><div><dt>{es ? "En medio, en USDC" : "Held, in USDC"}</dt><dd>{formatMoney(protectedAmount, "USDC", lang)}</dd></div><div><dt>{es ? "Pagado, en USDC" : "Paid, in USDC"}</dt><dd>{formatMoney(released, "USDC", lang)}</dd></div><div><dt>{es ? "Entregas en revisión" : "Deliveries under review"}</dt><dd>{reviews.length}</dd></div></dl>
      <div className="p-toolbar"><label>{es ? "Buscar acuerdo o persona" : "Search agreement or person"}<input type="search" value={query} onChange={e => change("q", e.target.value)} placeholder={es ? "Nombre, persona o número" : "Name, person or ID"} /></label></div>
      <div className="p-filters" aria-label={es ? "Filtrar acuerdos" : "Filter agreements"}>{filters.map(([id, a, b]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => change("estado", id)}>{es ? a : b}</button>)}</div>
      <p className="p-count" role="status">{filtered.length} {es ? "acuerdos" : "agreements"}</p>
      {filtered.length ? <ul className="p-list">{filtered.map(v => <li key={v.id}><Link className="p-row" href={`/vaults/${v.id}`}>
        <div><Estado state={state(v)} /><h2>{v.title}</h2><p>{v.client.name} / {v.freelancer.name}</p><p>{v.id} — {v.milestones.filter(m => m.state === "released").length}/{v.milestones.length} {es ? "hitos pagados" : "milestones paid"}</p><div className="p-progress" aria-hidden="true">{v.milestones.map(m => <span key={m.id} data-paid={m.state === "released"} />)}</div></div>
        <div className="p-amount">{formatMoney(v.totalUsdc, v.currency, lang)}<p>{es ? "Abrir acuerdo" : "Open agreement"}</p></div>
      </Link></li>)}</ul> : <Vacio title={vaults.length ? (es ? "Ningún acuerdo coincide" : "No agreements match") : (es ? "Tu primer acuerdo empieza aquí" : "Your first agreement starts here")}><p>{es ? "Cambia la búsqueda o crea un acuerdo." : "Change your search or create an agreement."}</p>{(query || filter !== "all") && <Link className="p-button secondary" href="/dashboard">{es ? "Ver todos" : "Show all"}</Link>}</Vacio>}
    </section>
    <aside className="p-side"><Icono nombre={next ? "reloj" : "hitos"} /><h2>{es ? "Lo que sigue" : "Up next"}</h2>
      {next ? <><h3>{next.m.title}</h3><p className="p-total">{formatMoney(next.m.amountUsdc, next.v.currency, lang)}</p><p>{next.m.reviewDeadlineIso && new Date(next.m.reviewDeadlineIso).toLocaleString(es ? "es-PE" : "en-US")}</p><Link className="p-button" href={`/vaults/${next.v.id}`}>{es ? "Ver entrega y plazo" : "View delivery and deadline"}</Link></> : <p>{es ? "No hay entregas esperando revisión." : "No deliveries are awaiting review."}</p>}
      <hr /><label>{es ? "Equivalencia informativa" : "Informative equivalent"}<select value={preferredFiat} onChange={e => setPreferredFiat(e.target.value as SupportedFiat)}>{["PEN", "COP", "BRL", "MXN", "ARS", "EUR"].map(x => <option key={x}>{x}</option>)}</select></label><p className="p-note" style={{ marginTop: 12 }}>≈ {formatReflectorLocalEquivalent(protectedAmount, preferredFiat)}</p><p className="p-note">{es ? "Solo sobre USDC. Referencia de ejemplo; no es una cotización de retiro." : "USDC only. Sample reference; not a withdrawal quote."}</p>
      <hr /><Link className="p-link" href="/history">{es ? "Historial y recibos" : "History and receipts"}</Link>
    </aside></div>
  </div>;
}
export default function DashboardPage() { return <AuthGuard><React.Suspense fallback={<p role="status">Cargando…</p>}><DashboardContent /></React.Suspense></AuthGuard>; }
