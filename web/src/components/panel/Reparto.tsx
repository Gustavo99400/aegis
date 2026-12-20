"use client";
import React, { useState } from "react";
import { useMockVaults, type VaultRecord, type VaultMilestone } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatMoney } from "@/lib/money";
import { Icono } from "@/components/brand/Iconos";
export default function Reparto({ vault, milestone }: { vault: VaultRecord; milestone: VaultMilestone }) {
  const { canResolveDispute, resolveDispute } = useMockVaults();
  const { lang } = useLanguage(); const es = lang === "es";
  const [pct, setPct] = useState(milestone.dispute?.proposedFreelancerPct ?? 75);
  const [busy, setBusy] = useState(false);
  const canResolve = canResolveDispute(vault);
  const gross = Number((milestone.amountUsdc * pct / 100).toFixed(7));
  const fee = Number((gross * .005).toFixed(2));
  const refund = Number((milestone.amountUsdc - gross).toFixed(7));
  return <div className="p-split"><label htmlFor={`reparto-${milestone.id}`}>{es ? "Reparto para el profesional" : "Professional share"}: {pct} %</label>
    <input id={`reparto-${milestone.id}`} type="range" min={0} max={100} step={5} value={pct} disabled={!canResolve || busy} onChange={e => setPct(Number(e.target.value))} />
    <dl className="p-facts"><div><dt>{vault.freelancer.name} ({pct} %)</dt><dd>{formatMoney(gross, vault.currency, lang)}</dd></div>
      <div><dt>{es ? "Comisión (0,5 %)" : "Fee (0.5%)"}</dt><dd>{formatMoney(fee, vault.currency, lang)}</dd></div>
      <div><dt>{es ? "Neto del profesional" : "Professional net"}</dt><dd><strong>{formatMoney(Number((gross - fee).toFixed(7)), vault.currency, lang)}</strong></dd></div>
      <div><dt>{es ? "Reembolso al cliente" : "Client refund"} ({100 - pct} %)</dt><dd>{formatMoney(refund, vault.currency, lang)}</dd></div></dl>
    <p className="p-note" style={{ marginTop: 12 }}>{es ? "Reembolsos sin comisión. Simulación local, sin transacción de red." : "No fee on refunds. Local simulation, no network transaction."}</p>
    <button type="button" className="p-button" style={{ marginTop: 20 }} disabled={!canResolve || busy} aria-busy={busy} onClick={() => { if (busy) return; setBusy(true); resolveDispute(vault.id, milestone.id, pct); }}><Icono nombre="reparto" />{es ? `Resolver reparto ${pct} % / ${100 - pct} %` : `Settle split ${pct}% / ${100 - pct}%`}</button>
    {!canResolve && <p className="p-note">{es ? "Puedes revisar el caso; solo el árbitro designado puede resolverlo." : "You can review the case; only the designated arbiter can settle it."}</p>}
  </div>;
}
