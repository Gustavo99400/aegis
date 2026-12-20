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
  const matchesState = (v: VaultRecord, selected: string) => selected === "all" || (selected === "active" ? state(v) !== "released" : state(v) === selected);
  const filtered = vaults.filter(v => {
    const q = query.trim().toLowerCase();
    return matchesState(v, filter) && [v.title, v.id, v.client.name, v.freelancer.name].some(x => x.toLowerCase().includes(q));
  });
  const usdc = vaults.filter(v => v.currency === "USDC");
  const protectedAmount = usdc.reduce((n, v) => n + Math.max(0, v.totalUsdc - v.releasedUsdc - (v.refundedUsdc ?? 0)), 0);
  const released = usdc.reduce((n, v) => n + v.releasedUsdc, 0);
  const reviews = vaults.flatMap(v => v.milestones.filter(m => m.state === "in_review").map(m => ({ v, m })))
    .sort((a, b) => Date.parse(a.m.reviewDeadlineIso || "") - Date.parse(b.m.reviewDeadlineIso || ""));
  const next = reviews[0];
  const priority = { disputed: 0, in_review: 1, in_progress: 2, released: 3 };
  const ordered = [...filtered].sort((a, b) => priority[state(a)] - priority[state(b)]);
  const filters = [["all", "Todos", "All"], ["active", "Activos", "Active"], ["in_review", "Por revisar", "To review"], ["disputed", "En disputa", "Disputed"], ["released", "Pagados", "Paid"]];

  return <div className="producto p-page acuerdos a-board">
    <header className="p-head a-board-head">
      <div><h1>{es ? "Tus acuerdos" : "Your agreements"}</h1><p>{es ? "Cada entrega tiene su lugar." : "Every delivery has its place."}</p></div>
      <Link className="p-button" href={user?.role === "arbiter" ? "/arbiter" : "/vaults/new"}>
        <Icono nombre={user?.role === "arbiter" ? "reparto" : "hitos"} />
        {user?.role === "arbiter" ? (es ? "Mesa arbitral" : "Arbitration desk") : (es ? "Crear acuerdo" : "Create agreement")}
      </Link>
    </header>

    <aside className="a-rail" aria-label={es ? "Importes y estados" : "Amounts and statuses"}>
      <dl className="a-balances">
        <div><dt>{es ? "En medio" : "Held"}</dt><dd><span>{formatMoney(protectedAmount, "USDC", lang).replace(/\sUSDC$/, "")}</span><small>USDC</small></dd></div>
        <div><dt>{es ? "Ya pagado" : "Paid out"}</dt><dd><span>{formatMoney(released, "USDC", lang).replace(/\sUSDC$/, "")}</span><small>USDC</small></dd></div>
      </dl>
      <details className="a-equivalence">
        <summary>{es ? "Ver equivalencia" : "View equivalent"}</summary>
        <div>
          <label>{es ? "Equivalencia informativa" : "Informative equivalent"}<select value={preferredFiat} onChange={e => setPreferredFiat(e.target.value as SupportedFiat)}>{["PEN", "COP", "BRL", "MXN", "ARS", "EUR"].map(x => <option key={x}>{x}</option>)}</select></label>
          <p>≈ {formatReflectorLocalEquivalent(protectedAmount, preferredFiat)}</p>
          <p className="p-note">{es ? "Solo sobre USDC en medio. Referencia de ejemplo; no es una cotización de retiro." : "Held USDC only. Sample reference; not a withdrawal quote."}</p>
        </div>
      </details>
      <nav className="a-status-index a-desktop-filters" aria-label={es ? "Filtrar acuerdos" : "Filter agreements"}>
        {filters.map(([id, a, b]) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => change("estado", id)}><span className="a-stop" aria-hidden="true" /><span>{es ? a : b}</span><strong>{vaults.filter(v => matchesState(v, id)).length}</strong></button>)}
      </nav>
      <Link className="p-link a-history" href="/history"><Icono nombre="hoja" />{es ? "Historial y recibos" : "History and receipts"}</Link>
    </aside>

    <section className="a-workspace" aria-label={es ? "Lista de acuerdos" : "Agreement list"}>
      <div className="a-controls">
        <label htmlFor="agreement-search">{es ? "Buscar acuerdo o persona" : "Search agreement or person"}<input id="agreement-search" type="search" value={query} onChange={e => change("q", e.target.value)} placeholder={es ? "Nombre o número" : "Name or ID"} /></label>
        <label className="a-mobile-filter" htmlFor="agreement-status">{es ? "Estado" : "Status"}<select id="agreement-status" value={filter} onChange={e => change("estado", e.target.value)}>{filters.map(([id, a, b]) => <option key={id} value={id}>{es ? a : b}</option>)}</select></label>
        <p className="p-count" role="status">{filtered.length} {es ? (filtered.length === 1 ? "acuerdo" : "acuerdos") : (filtered.length === 1 ? "agreement" : "agreements")}</p>
      </div>
      {ordered.length ? <>
        <div className="a-list-head" aria-hidden="true"><span>{es ? "Acuerdo / persona" : "Agreement / person"}</span><span>{es ? "Estado" : "Status"}</span><span>{es ? "Importe total" : "Total amount"}</span></div>
        <ul className="p-list">{ordered.map(v => <li key={v.id}>
          <Link className="a-row" href={`/vaults/${v.id}`} data-next={next?.v.id === v.id}>
            <div className="a-project"><span className="a-reference">{v.id}</span><h2>{v.title}</h2><p>{user?.role === "client" ? v.freelancer.name : user?.role === "freelancer" ? v.client.name : `${v.client.name} / ${v.freelancer.name}`}</p></div>
            <div className="a-state"><Estado state={state(v)} />{next?.v.id === v.id && next.m.reviewDeadlineIso && <time dateTime={next.m.reviewDeadlineIso}>{new Date(next.m.reviewDeadlineIso).toLocaleString(es ? "es-PE" : "en-US", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</time>}</div>
            <div className="a-amount"><strong>{formatMoney(v.totalUsdc, v.currency, lang)}</strong><p>{v.milestones.filter(m => m.state === "released").length}/{v.milestones.length} {es ? "hitos pagados" : "milestones paid"}</p><Icono nombre="avanza" className="ico a-open" /></div>
          </Link>
        </li>)}</ul>
      </> : <Vacio title={vaults.length ? (es ? "Ningún acuerdo coincide" : "No agreements match") : (es ? "Tu primer acuerdo empieza aquí" : "Your first agreement starts here")}>
        <p>{es ? "Cambia la búsqueda o crea un acuerdo." : "Change your search or create an agreement."}</p>
        {(query || filter !== "all") && <Link className="p-button secondary" href="/dashboard">{es ? "Ver todos" : "Show all"}</Link>}
      </Vacio>}
    </section>
  </div>;

}
export default function DashboardPage() { return <AuthGuard><React.Suspense fallback={<p role="status">Cargando…</p>}><DashboardContent /></React.Suspense></AuthGuard>; }
