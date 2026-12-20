"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import AuthGuard from "@/components/auth/AuthGuard";
import { useAuth } from "@/context/AuthContext";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatMoney } from "@/lib/money";
import {
  AEGIS_CORE_TESTNET_CONTRACT,
  AEGIS_SMART_WALLET_TESTNET_CONTRACT,
  REFLECTOR_TESTNET_FX_CONTRACT,
} from "@/lib/reflector-fx";
import { Estado, Vacio } from "@/components/panel/Panel";
import Reparto from "@/components/panel/Reparto";
import AutoReleaseCountdown from "@/components/AutoReleaseCountdown";
import LiveChainDealCard from "@/components/LiveChainDealCard";
import { Icono, Pinza } from "@/components/brand/Iconos";

function DetailContent() {
  const params = useParams(),
    search = useSearchParams(),
    router = useRouter();
  const { user } = useAuth();
  const {
    vaults,
    setAnchorModalTarget,
    setDisputeModalTarget,
    releaseMilestone,
  } = useMockVaults();
  const { lang } = useLanguage();
  const es = lang === "es";
  const role = user?.role;
  const vault = vaults.find((v) => v.id === String(params.id));
  const tab = search.get("vista") || "milestones";
  const [busy, setBusy] = useState(false);

  if (!vault)
    return (
      <div className="producto p-page">
        <h1>{es ? "Acuerdo no encontrado" : "Agreement not found"}</h1>
        <Vacio
          title={
            es
              ? "Este acuerdo no está en tu navegador"
              : "This agreement is not in your browser"
          }
        >
          <p>{String(params.id)}</p>
          <Link href="/dashboard" className="p-button secondary">
            {es ? "Volver a Acuerdos" : "Back to agreements"}
          </Link>
        </Vacio>
      </div>
    );

  const disputed = vault.milestones.find((m) => m.state === "disputed"),
    review = vault.milestones.find((m) => m.state === "in_review");
  const work = vault.milestones.find(
    (m) => m.state === "in_progress" || m.state === "in_vault"
  );
  const state = disputed
    ? "disputed"
    : review
    ? "in_review"
    : vault.milestones.every((m) => m.state === "released")
    ? "released"
    : "in_progress";
  const remaining = Math.max(
    0,
    vault.totalUsdc - vault.releasedUsdc - (vault.refundedUsdc || 0)
  );
  const proofs = vault.milestones.flatMap((m) => (m.proof ? [m.proof] : []));
  const tabs = [
    ["milestones", "Entregas", "Deliveries"],
    ["proofs", `Archivos (${proofs.length})`, `Files (${proofs.length})`],
    ["activity", "Movimientos", "Activity"],
    ["rules", "Reglas", "Rules"],
    ["blockchain", "Ficha técnica", "Technical sheet"],
  ];

  function choose(value: string) {
    const next = new URLSearchParams(search.toString());
    next.set("vista", value);
    router.replace(`/vaults/${vault!.id}?${next}`, { scroll: false });
  }

  return (
    <div className="producto p-page">
      <Link className="p-link" style={{ marginBottom: 12 }} href="/dashboard">
        {es ? "Volver a Acuerdos" : "Back to agreements"}
      </Link>
      <header className="p-head">
        <div>
          <p className="suave">{vault.id}</p>
          <h1>{vault.title}</h1>
          <p>
            {vault.client.name} / {vault.freelancer.name}
          </p>
        </div>
        <div className="p-actions">
          <Estado state={state} />
          {review && (
            <a
              className="p-button"
              href={`/vaults/${vault.id}?vista=milestones#entrega-${review.id}`}
            >
              {es ? "Revisar entrega" : "Review delivery"}
            </a>
          )}
        </div>
      </header>

      <div className="p-layout">
        <section aria-label={es ? "Detalle del acuerdo" : "Agreement details"}>
          <dl className="p-summary">
            <div>
              <dt>{es ? "En medio" : "Held"}</dt>
              <dd>{formatMoney(remaining, vault.currency, lang)}</dd>
            </div>
            <div>
              <dt>{es ? "Pagado" : "Paid"}</dt>
              <dd>{formatMoney(vault.releasedUsdc, vault.currency, lang)}</dd>
            </div>
            {(vault.refundedUsdc || 0) > 0 && (
              <div>
                <dt>{es ? "Reembolsado" : "Refunded"}</dt>
                <dd>
                  {formatMoney(vault.refundedUsdc || 0, vault.currency, lang)}
                </dd>
              </div>
            )}
          </dl>

          {vault.id === "VLT-500" && (
            <div style={{ marginBottom: 24 }}>
              <LiveChainDealCard
                initialDealId={1}
                allowSelector={false}
                compact
              />
            </div>
          )}

          <div
            className="p-filters"
            role="tablist"
            aria-label={es ? "Vistas del acuerdo" : "Agreement views"}
          >
            {tabs.map(([id, a, b], i) => (
              <button
                key={id}
                id={`tab-${id}`}
                type="button"
                role="tab"
                aria-selected={tab === id}
                aria-controls="agreement-panel"
                tabIndex={tab === id ? 0 : -1}
                onClick={() => choose(id)}
                onKeyDown={(e) => {
                  if (
                    ["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)
                  ) {
                    e.preventDefault();
                    const n =
                      e.key === "Home"
                        ? 0
                        : e.key === "End"
                        ? tabs.length - 1
                        : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) %
                          tabs.length;
                    choose(tabs[n][0]);
                    document.getElementById(`tab-${tabs[n][0]}`)?.focus();
                  }
                }}
              >
                {es ? a : b}
              </button>
            ))}
          </div>

          <div
            id="agreement-panel"
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
            tabIndex={0}
            style={{ paddingTop: 24 }}
          >
            {tab === "milestones" &&
              vault.milestones.map((ms) => (
                <article
                  className="p-milestone"
                  id={`entrega-${ms.id}`}
                  key={ms.id}
                >
                  <header className="p-milestone-head">
                    <div>
                      <Estado state={ms.state} />
                      <h2>
                        {ms.number}. {ms.title}
                      </h2>
                      <p className="suave">{ms.description}</p>
                    </div>
                    <div>
                      <p className="p-amount">
                        {formatMoney(ms.amountUsdc, vault.currency, lang)}
                      </p>
                      <p className="suave">
                        {es ? "Entrega:" : "Due:"} {ms.dueDate}
                      </p>
                    </div>
                  </header>
                  {ms.proof && (
                    <details className="p-hash">
                      <summary>
                        {es ? "Archivo registrado:" : "Logged file:"}{" "}
                        {ms.proof.fileName}
                      </summary>
                      <code>{ms.proof.sha256}</code>
                      <p className="p-note">
                        {es
                          ? "Huella SHA-256 local. El archivo no se sube."
                          : "Local SHA-256 fingerprint. The file is not uploaded."}
                      </p>
                    </details>
                  )}
                  {ms.state === "in_review" && ms.reviewDeadlineIso && (
                    <AutoReleaseCountdown
                      variant={role === "client" ? "client" : "freelancer"}
                      amountUsdc={ms.amountUsdc}
                      currency={vault.currency}
                      deadlineIso={ms.reviewDeadlineIso}
                      windowSeconds={
                        vault.autoReleaseSeconds ??
                        vault.autoReleaseDays * 86400
                      }
                      onApprove={
                        role === "client"
                          ? () => releaseMilestone(vault.id, ms.id)
                          : undefined
                      }
                      onDispute={
                        role !== "arbiter"
                          ? () =>
                              setDisputeModalTarget({
                                vaultId: vault.id,
                                milestoneId: ms.id,
                              })
                          : undefined
                      }
                      onSimulateAutoTrigger={
                        role === "freelancer"
                          ? () => releaseMilestone(vault.id, ms.id, true)
                          : undefined
                      }
                    />
                  )}
                  {ms.state === "disputed" && (
                    <>
                      <div className="p-notice">
                        <h3>{ms.dispute?.reason}</h3>
                        <p>{ms.dispute?.details}</p>
                        <p className="p-note">
                          {es
                            ? "Propuesta al profesional:"
                            : "Proposed professional share:"}{" "}
                          {ms.dispute?.proposedFreelancerPct} %
                        </p>
                      </div>
                      {role === "arbiter" ? (
                        <Reparto vault={vault} milestone={ms} />
                      ) : (
                        <button
                          type="button"
                          className="p-button secondary"
                          onClick={() =>
                            setDisputeModalTarget({
                              vaultId: vault.id,
                              milestoneId: ms.id,
                            })
                          }
                        >
                          {es ? "Proponer otro reparto" : "Propose another split"}
                        </button>
                      )}
                    </>
                  )}
                  {ms.state === "released" &&
                    ms.dispute?.status === "resolved" && (
                      <p className="p-note">
                        {es ? "Resolución arbitral:" : "Arbitration ruling:"}{" "}
                        {ms.dispute.settledFreelancerPct ??
                          ms.dispute.proposedFreelancerPct}{" "}
                        %{" "}
                        {es
                          ? "al profesional; el resto se reembolsa sin comisión."
                          : "to the professional; the rest is refunded without a fee."}
                      </p>
                    )}
                  {(ms.state === "in_progress" || ms.state === "in_vault") &&
                    role === "freelancer" && (
                      <button
                        type="button"
                        className="p-button secondary"
                        onClick={() =>
                          setAnchorModalTarget({
                            vaultId: vault.id,
                            milestoneId: ms.id,
                          })
                        }
                      >
                        <Icono nombre="hoja" />
                        {es ? "Registrar entrega" : "Log delivery"}
                      </button>
                    )}
                </article>
              ))}

            {tab === "proofs" &&
              (proofs.length ? (
                proofs.map((p) => (
                  <article className="p-section" key={p.id}>
                    <h2>{p.fileName}</h2>
                    <p>
                      {p.milestoneTitle} / {p.fileSize}
                    </p>
                    <div className="p-hash">
                      <span>SHA-256</span>
                      <code>{p.sha256}</code>
                    </div>
                    <time className="suave" dateTime={p.anchoredAt}>
                      {new Date(p.anchoredAt).toLocaleString(
                        es ? "es-PE" : "en-US"
                      )}
                    </time>
                  </article>
                ))
              ) : (
                <Vacio
                  title={
                    es
                      ? "Todavía no hay archivos registrados"
                      : "No files logged yet"
                  }
                >
                  <p>
                    {es
                      ? "La huella de cada entrega aparecerá aquí."
                      : "Each delivery fingerprint will appear here."}
                  </p>
                </Vacio>
              ))}

            {tab === "activity" && (
              <ul className="p-list">
                {vault.activities.map((a) => (
                  <li className="p-section" key={a.id}>
                    <h3>{es ? a.titleEs : a.titleEn}</h3>
                    <p className="suave">{a.actor}</p>
                    <time className="suave" dateTime={a.timestamp}>
                      {new Date(a.timestamp).toLocaleString(
                        es ? "es-PE" : "en-US"
                      )}
                    </time>
                  </li>
                ))}
              </ul>
            )}

            {tab === "rules" && (
              <div className="p-form">
                <h2>
                  {es ? "Las reglas de este acuerdo" : "This agreement's rules"}
                </h2>
                <p>
                  {es
                    ? "El plazo de revisión comienza con cada entrega:"
                    : "The review window starts with each delivery:"}{" "}
                  {vault.autoReleaseSeconds === 60
                    ? es
                      ? "60 segundos."
                      : "60 seconds."
                    : `${vault.autoReleaseDays} ${es ? "días." : "days."}`}
                </p>
                <p>
                  {es
                    ? "Al vencer sin disputa, el profesional solicita el cobro. El pago no se libera por sí solo."
                    : "After expiry without a dispute, the professional requests payment. Payment is not released on its own."}
                </p>
                <p>
                  {es
                    ? "Cada entrega requiere una huella local. Solo el árbitro designado puede resolver una disputa."
                    : "Every delivery requires a local fingerprint. Only the designated arbiter can settle a dispute."}
                </p>
                <p>
                  {es
                    ? "Comisión del 0,5 % sobre el pago al profesional. Reembolsos sin comisión. Red y retiro aparte."
                    : "0.5% fee on professional payments. No fee on refunds. Network and withdrawal fees are separate."}
                </p>
              </div>
            )}

            {tab === "blockchain" && (
              <div className="p-form">
                <h2>
                  {es ? "Referencias de Testnet" : "Testnet references"}
                </h2>
                <p>
                  {vault.id === "VLT-500"
                    ? es
                      ? "Este acuerdo ilustra el Deal #1 ejecutado en Stellar Testnet (cuyo estado en vivo se lee arriba por Soroban RPC). Las acciones locales de esta vista son simuladas."
                      : "This agreement mirrors Deal #1 executed on Stellar Testnet (whose live state is read above via Soroban RPC). Local actions on this view are simulated."
                    : es
                    ? "Este acuerdo se guarda localmente. Estos contratos son referencias en Stellar Testnet; las acciones locales no los invocan."
                    : "This agreement is saved locally. These contracts are Stellar Testnet references; local actions do not invoke them."}
                </p>
                {[
                  ["AegisCore", AEGIS_CORE_TESTNET_CONTRACT],
                  ["Smart Wallet", AEGIS_SMART_WALLET_TESTNET_CONTRACT],
                  ["Reflector FX", REFLECTOR_TESTNET_FX_CONTRACT],
                ].map(([label, address]) => (
                  <div className="p-hash" key={label}>
                    <h3>{label}</h3>
                    <code>{address}</code>
                    <a
                      className="p-link"
                      target="_blank"
                      rel="noreferrer"
                      href={`https://stellar.expert/explorer/testnet/contract/${address}`}
                    >
                      {es ? "Ver contrato en Testnet" : "View Testnet contract"}
                    </a>
                  </div>
                ))}
                <div className="p-hash">
                  <h3>{es ? "Cuenta del cliente" : "Client account"}</h3>
                  <code>{vault.client.address}</code>
                  <h3>
                    {es ? "Cuenta del profesional" : "Professional account"}
                  </h3>
                  <code>{vault.freelancer.address}</code>
                </div>
                <Link className="p-link" href="/testnet">
                  {es
                    ? "Ver estado en vivo y evidencia Testnet"
                    : "View live state & Testnet evidence"}
                </Link>
              </div>
            )}
          </div>
        </section>

        <aside className="p-side">
          <Pinza
            size={40}
            moneda={state === "released" ? "fuera" : "dentro"}
          />
          <h2>{es ? "Lo que sigue" : "Up next"}</h2>
          {disputed ? (
            <>
              <h3>
                {es ? "El cobro está pausado" : "Claiming is paused"}
              </h3>
              <p>
                {es
                  ? "El árbitro designado revisa el caso y decide el reparto."
                  : "The designated arbiter reviews the case and decides the split."}
              </p>
              {role === "arbiter" && (
                <Link className="p-button" href="/arbiter">
                  {es ? "Ir a la mesa arbitral" : "Open arbitration desk"}
                </Link>
              )}
            </>
          ) : review ? (
            <>
              <h3>{review.title}</h3>
              <p>
                {es
                  ? "La entrega está en revisión. El reloj y las acciones están junto al archivo."
                  : "This delivery is under review. The timer and actions are next to the file."}
              </p>
            </>
          ) : work ? (
            <>
              <h3>{work.title}</h3>
              <p>
                {role === "freelancer"
                  ? es
                    ? "Registra el archivo terminado para iniciar la revisión."
                    : "Log the completed file to start review."
                  : es
                  ? "Esperando la entrega del profesional."
                  : "Waiting for the professional's delivery."}
              </p>
              {role === "freelancer" && (
                <button
                  className="p-button"
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setBusy(true);
                    setAnchorModalTarget({
                      vaultId: vault.id,
                      milestoneId: work.id,
                    });
                    setBusy(false);
                  }}
                >
                  <Icono nombre="hoja" />
                  {es ? "Registrar entrega" : "Log delivery"}
                </button>
              )}
            </>
          ) : (
            <p>
              {es
                ? "Todas las entregas están resueltas."
                : "All deliveries are settled."}
            </p>
          )}
          <hr />
          <dl>
            <div>
              <dt>{es ? "Total" : "Total"}</dt>
              <dd>{formatMoney(vault.totalUsdc, vault.currency, lang)}</dd>
            </div>
            <div>
              <dt>{es ? "Entregas" : "Deliveries"}</dt>
              <dd>{vault.milestones.length}</dd>
            </div>
            <div>
              <dt>{es ? "Comisión" : "Fee"}</dt>
              <dd>0,5 %</dd>
            </div>
          </dl>
          <hr />
          <Link href="/history" className="p-link">
            {es ? "Consultar recibos" : "View receipts"}
          </Link>
          <Link
            className="p-link"
            href={`/login?cambiar=1&next=${encodeURIComponent(
              `/vaults/${vault.id}`
            )}`}
          >
            {es ? "Cambiar de cuenta" : "Switch account"}
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default function VaultDetailPage() {
  return (
    <AuthGuard>
      <React.Suspense fallback={<p role="status">Cargando…</p>}>
        <DetailContent />
      </React.Suspense>
    </AuthGuard>
  );
}
