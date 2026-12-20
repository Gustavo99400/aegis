"use client";
import React, { useRef, useState } from "react";
import { useMockVaults, type VaultRecord, type VaultMilestone } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatMoney } from "@/lib/money";
import { PanelDialog } from "@/components/panel/Panel";
import { Icono } from "@/components/brand/Iconos";
function DisputeForm({ vault, milestone, close }: { vault: VaultRecord; milestone: VaultMilestone; close: () => void }) {
  const { openDispute, roleView } = useMockVaults(), { lang } = useLanguage(); const es = lang === "es";
  const [reason, setReason] = useState(milestone.dispute?.reason || "Ajuste parcial sobre criterios acordados");
  const [details, setDetails] = useState(milestone.dispute?.details || "");
  const [pct, setPct] = useState(milestone.dispute?.proposedFreelancerPct ?? 70);
  const started = useRef(false);
  const gross = Number((milestone.amountUsdc * pct / 100).toFixed(7)), fee = Number((gross * .005).toFixed(2));
  const reasons = [["Ajuste parcial sobre criterios acordados", "Ajuste de los criterios acordados", "Adjustment to agreed criteria"], ["Alcance entregado parcialmente", "Entrega parcial", "Partial delivery"], ["Cambio de prioridades / cierre anticipado", "Cierre anticipado", "Early closure"]];
  return <PanelDialog title={es ? "Proponer un reparto" : "Propose a split"} onClose={close}>
    <form className="p-form" onSubmit={e => { e.preventDefault(); if (started.current || !roleView || roleView === "arbiter") return; started.current = true; openDispute(vault.id, milestone.id, { reason, details: details.trim() || (es ? "Solicitamos revisar los puntos pendientes y cerrar mediante acuerdo proporcional." : "Please review the remaining points and settle proportionally."), proposedFreelancerPct: pct }); close(); }}>
      <p><strong>{milestone.title}</strong><br />{formatMoney(milestone.amountUsdc, vault.currency, lang)}</p>
      <div className="p-notice"><Icono nombre="reparto" /><p>{es ? "El cobro se pausa. Tú propones; el árbitro designado decide el reparto." : "Claiming is paused. You propose; the designated arbiter decides the split."}</p></div>
      <label>{es ? "Motivo" : "Reason"}<select value={reason} onChange={e => setReason(e.target.value)}>{!reasons.some(r => r[0] === reason) && <option>{reason}</option>}{reasons.map(([value, a, b]) => <option key={value} value={value}>{es ? a : b}</option>)}</select></label>
      <label>{es ? "Qué queda por resolver" : "What remains to be resolved"}<textarea value={details} onChange={e => setDetails(e.target.value)} placeholder={es ? "Describe los puntos del acuerdo que siguen pendientes." : "Describe which points of the agreement remain pending."} /></label>
      {milestone.proof && <details className="p-hash"><summary>{es ? "Archivo vinculado:" : "Linked file:"} {milestone.proof.fileName}</summary><code>{milestone.proof.sha256}</code></details>}
      <label htmlFor="dispute-share">{es ? "Porcentaje para el profesional" : "Professional percentage"}: {pct} %</label><input id="dispute-share" type="range" min={0} max={100} step={5} value={pct} onChange={e => setPct(Number(e.target.value))} />
      <dl className="p-facts"><div><dt>{es ? "Parte del profesional" : "Professional share"}</dt><dd>{formatMoney(gross, vault.currency, lang)}</dd></div><div><dt>{es ? "Comisión (0,5 %)" : "Fee (0.5%)"}</dt><dd>{formatMoney(fee, vault.currency, lang)}</dd></div><div><dt>{es ? "Neto del profesional" : "Professional net"}</dt><dd>{formatMoney(Number((gross - fee).toFixed(7)), vault.currency, lang)}</dd></div><div><dt>{es ? "Reembolso sin comisión" : "Fee-free refund"} ({100 - pct} %)</dt><dd>{formatMoney(Number((milestone.amountUsdc - gross).toFixed(7)), vault.currency, lang)}</dd></div></dl>
      <p className="p-note">{es ? "Propuesta simulada en este navegador. No mueve fondos ni envía mensajes." : "Simulated proposal in this browser. No funds move and no messages are sent."}</p>
      <div className="p-actions end"><button type="button" className="p-button secondary" onClick={close}>{es ? "Cancelar" : "Cancel"}</button><button type="submit" className="p-button">{es ? "Guardar propuesta" : "Save proposal"}</button></div>
    </form>
  </PanelDialog>;
}
export default function DisputeModal() {
  const { disputeModalTarget: target, setDisputeModalTarget, vaults } = useMockVaults();
  if (!target) return null;
  const vault = vaults.find(v => v.id === target.vaultId), milestone = vault?.milestones.find(m => m.id === target.milestoneId);
  if (!vault || !milestone) return null;
  return <DisputeForm key={`${vault.id}/${milestone.id}`} vault={vault} milestone={milestone} close={() => setDisputeModalTarget(null)} />;
}
