"use client";
import React, { useState } from "react";
import Link from "next/link";
import AuthGuard from "@/components/auth/AuthGuard";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatMoney } from "@/lib/money";
import { AEGIS_SMART_WALLET_TESTNET_CONTRACT } from "@/lib/reflector-fx";
import { Estado, Vacio } from "@/components/panel/Panel";
import Reparto from "@/components/panel/Reparto";
import { Icono } from "@/components/brand/Iconos";
function ArbiterContent() {
  const { vaults, pushToast } = useMockVaults(), { lang } = useLanguage(); const es = lang === "es";
  const [guardianApproved, setGuardianApproved] = useState(false);
  const items = vaults.flatMap(vault => vault.milestones.filter(m => m.state === "disputed").map(milestone => ({ vault, milestone })));
  const total = items.filter(x => x.vault.currency === "USDC").reduce((n, x) => n + x.milestone.amountUsdc, 0);
  const resolved = vaults.reduce((n, v) => n + v.milestones.filter(m => m.dispute?.status === "resolved").length, 0);
  return <div className="producto p-page"><header className="p-head"><div><h1>{es ? "Mesa arbitral" : "Arbitration desk"}</h1><p>{es ? "Revisa la entrega y decide cómo se reparte el importe en disputa." : "Review the delivery and decide how the disputed amount is split."}</p></div><Link className="p-button secondary" href="/dashboard">{es ? "Ver acuerdos" : "View agreements"}</Link></header>
    <div className="p-layout"><section aria-label={es ? "Casos en disputa" : "Disputed cases"}><dl className="p-summary"><div><dt>{es ? "Disputas abiertas" : "Open disputes"}</dt><dd>{items.length}</dd></div><div><dt>{es ? "En disputa, en USDC" : "Disputed, in USDC"}</dt><dd>{formatMoney(total, "USDC", lang)}</dd></div><div><dt>{es ? "Resueltas" : "Settled"}</dt><dd>{resolved}</dd></div></dl>
      {items.length ? items.map(({ vault, milestone }) => <article key={milestone.id} className="p-milestone"><Estado state="disputed" /><header className="p-milestone-head"><div><h2>{vault.title}</h2><h3>{milestone.title}</h3><p className="suave">{vault.client.name} / {vault.freelancer.name}</p></div><strong>{formatMoney(milestone.amountUsdc, vault.currency, lang)}</strong></header><div className="p-notice"><h3>{milestone.dispute?.reason}</h3><p>{milestone.dispute?.details}</p></div>{milestone.proof && <details className="p-hash"><summary>{es ? "Archivo:" : "File:"} {milestone.proof.fileName}</summary><code>{milestone.proof.sha256}</code></details>}<Reparto vault={vault} milestone={milestone} /><Link className="p-link" href={`/vaults/${vault.id}`}>{es ? "Abrir expediente" : "Open case"}</Link></article>) : <Vacio title={es ? "No hay disputas abiertas" : "No open disputes"}><p>{es ? "Los nuevos casos aparecerán aquí con su entrega y propuesta de reparto." : "New cases will appear here with their delivery and proposed split."}</p></Vacio>}
    </section><aside className="p-side"><Icono nombre="reparto" /><h2>{es ? "Antes de resolver" : "Before settling"}</h2><p>{es ? "Contrasta la entrega con lo acordado. La vista previa muestra comisión, neto y devolución." : "Compare the delivery with the agreement. The preview shows the fee, net payment and refund."}</p><hr /><p>{es ? "Solo el árbitro designado puede resolver. Las decisiones de esta web se guardan localmente y no mueven fondos." : "Only the designated arbiter can settle. Decisions in this website are saved locally and move no funds."}</p></aside></div>
    <details className="p-section" style={{ marginTop: 24 }}><summary>{es ? "Recuperación de passkey — ejemplo" : "Passkey recovery — example"}</summary><div className="p-form" style={{ marginTop: 20 }}><h2>{es ? "Solicitud de ejemplo" : "Sample request"}</h2><p>{es ? "Simula la autorización del guardián. No cambia ninguna llave ni llama al contrato." : "Simulate guardian authorization. No key is changed and no contract is called."}</p><button className="p-button secondary" type="button" disabled={guardianApproved} onClick={() => { setGuardianApproved(true); pushToast(es ? "Autorización simulada. No se cambió ninguna llave." : "Authorization simulated. No key was changed.", "info"); }}>{guardianApproved ? (es ? "Autorización simulada" : "Authorization simulated") : (es ? "Simular autorización" : "Simulate authorization")}</button><a className="p-link" target="_blank" rel="noreferrer" href={`https://stellar.expert/explorer/testnet/contract/${AEGIS_SMART_WALLET_TESTNET_CONTRACT}`}>{es ? "Contrato de referencia en Testnet" : "Reference contract on Testnet"}</a></div></details>
  </div>;
}
export default function ArbiterPage() { return <AuthGuard allowedRoles={["arbiter"]}><ArbiterContent /></AuthGuard>; }
