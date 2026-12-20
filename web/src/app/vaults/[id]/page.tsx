"use client";

import { moneySign } from "@/lib/money";
import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  FileCheck2,
  AlertTriangle,
  Scale,
  ExternalLink,
  ShieldCheck,
  Clock,
  Lock,
  Repeat,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import { useAuth } from "@/context/AuthContext";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { ROLE_DEFINITIONS, type UserRole } from "@/lib/auth";
import {
  formatReflectorLocalEquivalent,
  isReflectorLiveFeed,
  AEGIS_CORE_TESTNET_CONTRACT,
  AEGIS_SMART_WALLET_TESTNET_CONTRACT,
  REFLECTOR_TESTNET_FX_CONTRACT,
} from "@/lib/reflector-fx";
import VaultRing from "@/components/VaultRing";
import AutoReleaseCountdown from "@/components/AutoReleaseCountdown";
import LiveChainDealCard from "@/components/LiveChainDealCard";
import {
  HashBlock,
  StatusChip,
  VaultButton,
} from "@/components/ui/Primitives";

type DetailTab = "milestones" | "proofs" | "activity" | "rules" | "blockchain";

/**
 * Pantalla 5: DETALLE DE BÓVEDA (Pantalla clave)
 * Cabecera con monto total + Anillo de Bóveda grande + estado.
 * Panel lateral "Qué sigue" con acción única según rol (Freelancer vs Cliente).
 * 5 Pestañas: Hitos · Pruebas · Actividad · Reglas · Ver en blockchain.
 */
function VaultDetailContent() {
  const params = useParams();
  const vaultId = String(params?.id || "VLT-500");

  const { user } = useAuth();
  const {
    vaults,
    preferredFiat,
    setAnchorModalTarget,
    setDisputeModalTarget,
    releaseMilestone,
    canResolveDispute,
    resolveDispute,
  } = useMockVaults();
  const { lang, t } = useLanguage();

  const activeRole: UserRole = user?.role || "freelancer";
  const roleDef = ROLE_DEFINITIONS[activeRole];
  const [tab, setTab] = useState<DetailTab>("milestones");
  const [arbiterSplitPct, setArbiterSplitPct] = useState<number | null>(null);

  const vault = vaults.find((v) => v.id === vaultId);

  if (!vault) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-vault-text">
          {lang === "es" ? "Acuerdo no encontrado" : "Agreement not found"}
        </h1>
        <p className="mt-3 max-w-xl text-sm text-vault-muted">
          {lang === "es"
            ? "No hay ningún acuerdo con este número guardado en este navegador:"
            : "There is no agreement with this number saved in this browser:"}{" "}
          <span className="break-all font-mono text-vault-text">{vaultId}</span>
        </p>
        <Link href="/dashboard" className="mt-6 inline-block">
          <VaultButton variant="secondary">
            {lang === "es" ? "Volver a mis acuerdos" : "Back to agreements"}
          </VaultButton>
        </Link>
      </div>
    );
  }

  const remainingInVault = Math.max(0, vault.totalUsdc - vault.releasedUsdc - (vault.refundedUsdc ?? 0));
  const disputedMs = vault.milestones.find((m) => m.state === "disputed");
  const canResolve = canResolveDispute(vault);
  // Starts at the proposed split (0 % included) until the arbiter moves the slider.
  const rulingPct = arbiterSplitPct ?? disputedMs?.dispute?.proposedFreelancerPct ?? 75;
  const reviewMs = vault.milestones.find((m) => m.state === "in_review");
  const actionableWorkMs = vault.milestones.find(
    (m) => m.state === "in_progress" || m.state === "in_vault"
  );

  const overallState = disputedMs
    ? "disputed"
    : reviewMs
    ? "in_review"
    : vault.milestones.every((m) => m.state === "released")
    ? "released"
    : "in_vault";

  const anchoredProofs = vault.milestones
    .filter((m) => Boolean(m.proof))
    .map((m) => m.proof!);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Top Breadcrumb + Role View Switcher */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard"
          className="inline-flex min-h-[44px] items-center gap-2 text-xs font-semibold text-vault-muted transition hover:text-vault-text"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span>
            {lang === "es" ? "Volver a mis bóvedas" : "Back to vaults"}
          </span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 font-semibold ${roleDef.badgeClasses}`}
          >
            {lang === "es" ? roleDef.labelEs : roleDef.labelEn}
          </span>
          <Link
            href={`/login?next=${encodeURIComponent(`/vaults/${vault.id}`)}`}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-vault-border bg-vault-surface px-3 font-semibold text-vault-muted transition hover:text-vault-text"
          >
            <Repeat className="h-3.5 w-3.5" />
            <span>{lang === "es" ? "Cambiar cuenta" : "Switch account"}</span>
          </Link>
        </div>
      </div>

      {/* Main Vault Header Card */}
      <div className="vault-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col items-center gap-6 md:flex-row md:justify-between">
          <div className="flex flex-col items-center gap-6 sm:flex-row">
            <VaultRing
              size={142}
              strokeWidth={11}
              interactive
              centerLabel={`${moneySign(vault.currency)}${vault.totalUsdc.toLocaleString("en-US")}`}
              centerSublabel={vault.currency}
              currency={vault.currency}
              segments={vault.milestones.map((m) => ({
                id: m.id,
                label: m.title,
                amountUsdc: m.amountUsdc,
                state: m.state,
              }))}
            />

            <div className="text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="font-mono text-xs font-bold text-vault-muted">
                  {vault.id}
                </span>
                <StatusChip state={overallState} />
              </div>
              <h1 className="mt-2 font-display text-2xl font-extrabold text-vault-text sm:text-3xl">
                {vault.title}
              </h1>
              <p className="mt-1 text-xs text-vault-muted">
                {lang === "es" ? "Cliente:" : "Client:"}{" "}
                <strong className="text-vault-text">{vault.client.name}</strong>{" "}
                · Freelancer:{" "}
                <strong className="text-vault-text">
                  {vault.freelancer.name}
                </strong>
              </p>
            </div>
          </div>

          {/* Where Is My Money Readout */}
          <div className="grid w-full grid-cols-2 gap-3 md:w-auto">
            <div className="rounded-2xl border border-vault-amber/30 bg-vault-amber/10 px-4 py-3">
              <div className="text-[11px] font-semibold text-vault-amber">
                {lang === "es" ? "Protegido en bóveda" : "Protected in vault"}
              </div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-vault-text">
                {moneySign(vault.currency)}{remainingInVault.toLocaleString("en-US")}{" "}
                <span className="text-xs">{vault.currency}</span>
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-vault-muted">
                {vault.currency === "USDC" ? (
                  <>
                    ≈ {formatReflectorLocalEquivalent(remainingInVault, preferredFiat)} ·{" "}
                    {isReflectorLiveFeed(preferredFiat)
                      ? lang === "es"
                        ? "Ref. Reflector (informativa)"
                        : "Reflector quote (informative)"
                      : lang === "es"
                      ? "Ref. informativa"
                      : "Informative ref."}
                  </>
                ) : lang === "es" ? (
                  `Sin cotización ${vault.currency}/fiat en Reflector Testnet`
                ) : (
                  `No ${vault.currency}/fiat quote on Reflector Testnet`
                )}
              </div>
            </div>
            <div className="rounded-2xl border border-vault-success/30 bg-vault-success/10 px-4 py-3">
              <div className="text-[11px] font-semibold text-vault-success">
                {lang === "es" ? "Ya liberado" : "Already released"}
              </div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums text-vault-text">
                {moneySign(vault.currency)}{vault.releasedUsdc.toLocaleString("en-US")}{" "}
                <span className="text-xs">{vault.currency}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {(vault.refundedUsdc ?? 0) > 0 && <p className="mt-4 font-mono text-sm">{lang === "es" ? "Reembolsado sin comisión:" : "Refunded with no fee:"} {vault.refundedUsdc} {vault.currency}</p>}

      {vault.id === "VLT-500" && (
        <div className="mt-6">
          <LiveChainDealCard initialDealId={1} allowSelector={false} compact />
        </div>
      )}

      {/* 2-Column Content + Sticky "¿Qué sigue?" Action Sidebar */}
      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left 8 Columns: 5 Tabs */}
        <div className="lg:col-span-8">
          <div
            role="tablist"
            className="mb-6 flex flex-wrap gap-1.5 rounded-2xl border border-vault-border bg-vault-surface p-1.5"
          >
            {(
              [
                { id: "milestones", es: "Entregas", en: "Deliveries" },
                {
                  id: "proofs",
                  es: `Comprobantes (${anchoredProofs.length})`,
                  en: `Receipts (${anchoredProofs.length})`,
                },
                { id: "activity", es: "Movimientos", en: "Activity" },
                { id: "rules", es: "Reglas", en: "Rules" },
                {
                  id: "blockchain",
                  es: "Ficha técnica",
                  en: "Technical sheet",
                },
              ] as { id: DetailTab; es: string; en: string }[]
            ).map((tItem) => (
              <button
                key={tItem.id}
                role="tab"
                aria-selected={tab === tItem.id}
                type="button"
                onClick={() => setTab(tItem.id)}
                className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  tab === tItem.id
                    ? "bg-vault-text text-vault-bg"
                    : "text-vault-muted hover:text-vault-text"
                }`}
              >
                {lang === "es" ? tItem.es : tItem.en}
              </button>
            ))}
          </div>

          {/* TAB 1: VERTICAL MILESTONES TIMELINE */}
          {tab === "milestones" && (
            <div className="relative space-y-5 pl-4 before:absolute before:top-6 before:bottom-6 before:left-1.5 before:w-[2px] before:bg-vault-border">
              {vault.milestones.map((ms) => (
                <div
                  key={ms.id}
                  className="vault-card relative rounded-3xl p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-medium text-vault-primary-ink">
                          {lang === "es" ? `N.º ${ms.number}` : `No. ${ms.number}`}
                        </span>
                        <StatusChip state={ms.state} />
                      </div>
                      <h3 className="mt-2 font-display text-lg font-extrabold text-vault-text">
                        {ms.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-vault-muted sm:text-sm">
                        {ms.description}
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="font-mono text-xl font-bold tabular-nums text-vault-text">
                        {moneySign(vault.currency)}{ms.amountUsdc.toLocaleString("en-US")}{" "}
                        <span className="text-xs text-vault-muted">
                          {vault.currency}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-vault-muted">
                        {lang === "es" ? "Meta:" : "Due:"} {ms.dueDate}
                      </div>
                    </div>
                  </div>

                  {/* Anchored Proof Preview inside Milestone */}
                  {ms.proof && (
                    <div className="mt-4">
                      <HashBlock
                        label={`${ms.proof.fileName} · ${t.common.hashExplain}`}
                        value={ms.proof.sha256}
                        showIdenticon
                        truncate
                      />
                    </div>
                  )}

                  {/* Auto-Release Countdown when In Review */}
                  {ms.state === "in_review" && ms.reviewDeadlineIso && (
                    <div className="mt-4">
                      <AutoReleaseCountdown
                        variant={activeRole === "client" ? "client" : "freelancer"}
                        windowSeconds={vault.autoReleaseSeconds ?? vault.autoReleaseDays * 86400}
                        amountUsdc={ms.amountUsdc}
                        currency={vault.currency}
                        deadlineIso={ms.reviewDeadlineIso}
                        onApprove={
                          activeRole === "client"
                            ? () => releaseMilestone(vault.id, ms.id)
                            : undefined
                        }
                        onDispute={
                          activeRole === "client"
                            ? () =>
                                setDisputeModalTarget({
                                  vaultId: vault.id,
                                  milestoneId: ms.id,
                                })
                            : undefined
                        }
                        onSimulateAutoTrigger={
                          activeRole === "freelancer"
                            ? () => releaseMilestone(vault.id, ms.id, true)
                            : undefined
                        }
                      />
                    </div>
                  )}

                  {/* Calm Dispute Card when Disputed */}
                  {ms.state === "disputed" && ms.dispute && (
                    <div className="mt-4 rounded-2xl border border-vault-danger/35 bg-vault-danger/[0.07] p-4 text-xs">
                      <div className="flex items-center justify-between font-semibold text-vault-text">
                        <span className="flex items-center gap-2 text-vault-danger">
                          <Scale className="h-4 w-4" strokeWidth={1.75} />
                          {ms.dispute.reason}
                        </span>
                        <span className="font-mono text-vault-amber">
                          {lang === "es" ? "Propuesta:" : "Proposal:"} {ms.dispute.proposedFreelancerPct}% /{" "}
                          {100 - ms.dispute.proposedFreelancerPct}%
                        </span>
                      </div>
                      <p className="mt-2 leading-relaxed text-vault-muted">
                        {ms.dispute.details}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2.5">
                        <VaultButton
                          variant="success"
                          size="sm"
                          disabled={!canResolve}
                          onClick={() =>
                            resolveDispute(
                              vault.id,
                              ms.id,
                              ms.dispute!.proposedFreelancerPct
                            )
                          }
                        >
                          {lang === "es"
                            ? `Árbitro: resolver reparto (${ms.dispute.proposedFreelancerPct}% / ${
                                100 - ms.dispute.proposedFreelancerPct
                              }%) y liberar`
                            : `Arbiter: settle split (${ms.dispute.proposedFreelancerPct}% / ${100 - ms.dispute.proposedFreelancerPct}%)`}
                        </VaultButton>
                        {activeRole !== "arbiter" && <VaultButton
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            setDisputeModalTarget({
                              vaultId: vault.id,
                              milestoneId: ms.id,
                            })
                          }
                        >
                          {lang === "es"
                            ? "Proponer otro porcentaje"
                            : "Counter-propose split"}
                        </VaultButton>}
                      </div>
                    </div>
                  )}

                  {ms.state === "released" && ms.dispute?.status === "resolved" && (
                    <p className="mt-3 text-xs text-vault-muted">
                      {lang === "es"
                        ? `Disputa resuelta por el árbitro: ${ms.dispute.settledFreelancerPct ?? ms.dispute.proposedFreelancerPct}% al profesional, ${100 - (ms.dispute.settledFreelancerPct ?? ms.dispute.proposedFreelancerPct)}% reembolsado al cliente.`
                        : `Settled by the arbiter: ${ms.dispute.settledFreelancerPct ?? ms.dispute.proposedFreelancerPct}% to the professional, ${100 - (ms.dispute.settledFreelancerPct ?? ms.dispute.proposedFreelancerPct)}% refunded to the client.`}
                    </p>
                  )}

                  {/* Action Triggers for Pending/In Progress Milestones */}
                  {(ms.state === "in_progress" || ms.state === "in_vault") &&
                    activeRole === "freelancer" && (
                      <div className="mt-4 pt-1">
                        <VaultButton
                          variant="secondary"
                          size="sm"
                          onClick={() =>
                            setAnchorModalTarget({
                              vaultId: vault.id,
                              milestoneId: ms.id,
                            })
                          }
                          icon={
                            <FileCheck2
                              className="h-4 w-4 text-vault-cyan"
                              strokeWidth={1.75}
                            />
                          }
                        >
                          {lang === "es"
                            ? "Registrar entrega terminada"
                            : "Log completed delivery"}
                        </VaultButton>
                      </div>
                    )}
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: PROOFS */}
          {tab === "proofs" && (
            <div className="space-y-4">
              {anchoredProofs.length === 0 ? (
                <div className="vault-card rounded-3xl p-10 text-center text-sm text-vault-muted">
                  {lang === "es"
                    ? "Todavía no se han registrado comprobantes de entrega en este acuerdo."
                    : "No delivery receipts have been logged in this agreement yet."}
                </div>
              ) : (
                anchoredProofs.map((prf) => (
                  <div key={prf.id} className="vault-card rounded-3xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-vault-text">
                        {prf.milestoneTitle} · {prf.fileName} ({prf.fileSize})
                      </span>
                      <span className="font-mono text-vault-cyan">
                        {lang === "es" ? "Registro" : "Record"} #{prf.ledgerNumber.toLocaleString("en-US")}
                      </span>
                    </div>
                    <div className="mt-3">
                      <HashBlock value={prf.sha256} showIdenticon />
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: ACTIVITY */}
          {tab === "activity" && (
            <div className="vault-card divide-y divide-vault-border rounded-3xl">
              {vault.activities.map((act) => (
                <div key={act.id} className="p-5 text-xs">
                  <div className="font-semibold text-vault-text">
                    {lang === "es" ? act.titleEs : act.titleEn}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-vault-muted">
                    <span>{act.actor}</span>
                    <span>·</span>
                    <span className="font-mono">
                      {new Date(act.timestamp).toLocaleString(
                        lang === "es" ? "es-LA" : "en-US"
                      )}
                    </span>
                    {act.ledger && (
                      <span className="font-mono text-vault-cyan">
                        Ledger #{act.ledger.toLocaleString("en-US")}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: RULES */}
          {tab === "rules" && (
            <div className="vault-card space-y-4 rounded-3xl p-6 text-sm">
              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-5 w-5 shrink-0 text-vault-cyan"
                  strokeWidth={1.75}
                />
                <div>
                  <div className="font-bold text-vault-text">
                    {lang === "es"
                      ? `Plazo de revisión y solicitud de liberación tras vencimiento: ${vault.autoReleaseSeconds === 60 ? "60 segundos" : `${vault.autoReleaseDays} días`}`
                      : `Review window & post-deadline release: ${vault.autoReleaseSeconds === 60 ? "60 seconds" : `${vault.autoReleaseDays} days`}`}
                  </div>
                  <p className="mt-1 text-xs text-vault-muted">
                    {lang === "es"
                      ? "Si el cliente no aprueba ni abre disputa dentro del plazo tras registrar la huella del archivo, la cuenta del profesional (o un servicio relayer autorizado) envía la transacción claim_auto_release y el contrato Soroban valida el reloj del ledger antes de transferir."
                      : "If the client neither approves nor disputes within this window after proof logging, the professional's account (or an authorized relayer) submits claim_auto_release and the Soroban contract validates the ledger clock before transfer."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-vault-border pt-4">
                <Lock
                  className="mt-0.5 h-5 w-5 shrink-0 text-vault-amber"
                  strokeWidth={1.75}
                />
                <div>
                  <div className="font-bold text-vault-text">
                    {lang === "es"
                      ? "Comprobante de archivo obligatorio en cada entrega: Sí"
                      : "File receipt required on every delivery: Yes"}
                  </div>
                  <p className="mt-1 text-xs text-vault-muted">
                    {t.common.fileNeverLeaves}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: CERTIFICADO DIGITAL VERIFICABLE (Claro y sin jerga de programación) */}
          {tab === "blockchain" && (
            <div className="vault-card space-y-4 rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-sm font-extrabold text-vault-text">
                  {lang === "es"
                    ? "Ficha técnica: contratos de referencia en Testnet"
                    : "Technical sheet: reference contracts on Testnet"}
                </span>
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-vault-success">
                  <a
                    href={`https://stellar.expert/explorer/testnet/contract/${AEGIS_CORE_TESTNET_CONTRACT}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-vault-border px-2.5 py-1 text-vault-text hover:bg-vault-elevated"
                  >
                    <span>Stellar Expert Testnet</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <Link
                    href="/testnet"
                    className="underline decoration-vault-success/60 underline-offset-4 hover:text-vault-text"
                  >
                    {lang === "es" ? "Ver evidencia histórica" : "View historical evidence"}
                  </Link>
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                <div className="rounded-2xl border border-vault-cyan/30 bg-vault-cyan/[0.06] p-3.5">
                  <div className="font-bold text-vault-cyan">
                    {lang === "es"
                      ? "Acceso protegido con huella o rostro"
                      : "Biometric sign-in protection"}
                  </div>
                  <p className="mt-1 leading-relaxed text-vault-muted">
                    {lang === "es"
                      ? "Solo las personas autorizadas en este acuerdo pueden aprobar pagos o registrar entregas."
                      : "Only the authorized people in this agreement can approve payments or log deliveries."}
                  </p>
                </div>
                <div className="rounded-2xl border border-vault-amber/30 bg-vault-amber/[0.06] p-3.5">
                  <div className="font-bold text-vault-amber">
                    {lang === "es"
                      ? "Equivalencia informativa en tu moneda"
                      : "Informative local currency value"}
                  </div>
                  <p className="mt-1 leading-relaxed text-vault-muted">
                    {vault.currency === "USDC" ? (
                      <>
                        {moneySign(vault.currency)}
                        {vault.totalUsdc.toLocaleString("en-US")} {vault.currency} ≈{" "}
                        {formatReflectorLocalEquivalent(
                          vault.totalUsdc,
                          preferredFiat
                        )}
                      </>
                    ) : lang === "es" ? (
                      `Acuerdo en ${vault.currency}: Reflector Testnet solo publica referencia USD/fiat (sin cotización directa ${vault.currency}/fiat).`
                    ) : (
                      `Agreement in ${vault.currency}: Reflector Testnet publishes USD/fiat references only (no direct ${vault.currency}/fiat quote).`
                    )}
                  </p>
                </div>
                <div className="rounded-2xl border border-vault-success/30 bg-vault-success/[0.06] p-3.5">
                  <div className="font-bold text-vault-success">
                    {lang === "es"
                      ? "Reglas claras e imparciales"
                      : "Clear & impartial rules"}
                  </div>
                  <p className="mt-1 leading-relaxed text-vault-muted">
                    {lang === "es"
                      ? "El dinero queda reservado hasta que se revise cada entrega o se cumpla el plazo acordado."
                      : "Funds stay reserved until each delivery is reviewed or the agreed timer completes."}
                  </p>
                </div>
                <div className="rounded-2xl border border-vault-border-strong bg-vault-elevated p-3.5">
                  <div className="font-bold text-vault-text">
                    {lang === "es"
                      ? "Privacidad total de tus archivos"
                      : "Complete file privacy"}
                  </div>
                  <p className="mt-1 leading-relaxed text-vault-muted">
                    {lang === "es"
                      ? "Los archivos entregados nunca se suben ni se exponen públicamente."
                      : "Delivered files are never uploaded or publicly exposed."}
                  </p>
                </div>
              </div>

              <HashBlock
                label={
                  lang === "es"
                    ? "Contrato AegisCore desplegado en Stellar Testnet"
                    : "AegisCore contract deployed on Stellar Testnet"
                }
                value={AEGIS_CORE_TESTNET_CONTRACT}
              />
              <HashBlock
                label={
                  lang === "es"
                    ? "Smart Wallet Passkey (secp256r1) en Testnet"
                    : "Passkey Smart Wallet (secp256r1) on Testnet"
                }
                value={AEGIS_SMART_WALLET_TESTNET_CONTRACT}
              />
              <HashBlock
                label="Oráculo Reflector FX (SEP-0040 · Testnet)"
                value={REFLECTOR_TESTNET_FX_CONTRACT}
              />
              <HashBlock
                label={
                  lang === "es"
                    ? `Cuenta de quien paga (${vault.client.name})`
                    : `Payer account (${vault.client.name})`
                }
                value={vault.client.address}
              />
              <HashBlock
                label={
                  lang === "es"
                    ? `Cuenta del profesional (${vault.freelancer.name})`
                    : `Professional account (${vault.freelancer.name})`
                }
                value={vault.freelancer.address}
              />
            </div>
          )}
        </div>

        {/* Right 4 Columns: Sticky "¿Qué sigue?" Single Recommended Action Panel */}
        <aside className="vault-card rounded-3xl p-6 lg:sticky lg:top-24 lg:col-span-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-vault-text">
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
            <span>{lang === "es" ? "¿Qué sigue?" : "What happens next?"}</span>
          </div>

          {disputedMs ? (
            activeRole === "arbiter" ? (
              <div className="mt-4 space-y-3">
                <h2 className="font-display text-lg font-extrabold text-vault-text">
                  {lang === "es"
                    ? `Resolución arbitral (simulación) · Entrega ${disputedMs.number}`
                    : `Arbiter ruling (simulation) · Delivery ${disputedMs.number}`}
                </h2>
                <p className="text-xs leading-relaxed text-vault-muted">
                  {lang === "es"
                    ? canResolve
                      ? "Como árbitro designado, defines el reparto final. Es una simulación local: no se firma ninguna transacción."
                      : "Tu cuenta no es la del árbitro designado en este acuerdo. Puedes revisarlo, pero no resolverlo."
                    : canResolve
                    ? "As the designated arbiter, you set the final split. Local simulation: no transaction is signed."
                    : "Your account is not the designated arbiter of this agreement. You can review it, not settle it."}
                </p>
                <div className="rounded-xl border border-vault-border bg-vault-bg p-3 text-xs">
                  <div className="flex justify-between font-mono font-semibold">
                    <span>{lang === "es" ? "Profesional" : "Freelancer"}: {rulingPct}%</span>
                    <span>{lang === "es" ? "Cliente" : "Client"}: {100 - rulingPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={rulingPct}
                    disabled={!canResolve}
                    aria-label={lang === "es" ? "Porcentaje para el profesional" : "Freelancer percentage"}
                    onChange={(e) => setArbiterSplitPct(Number(e.target.value))}
                    className="vault-slider mt-2.5 w-full"
                  />
                </div>
                <VaultButton
                  variant="primary"
                  className="w-full"
                  disabled={!canResolve}
                  onClick={() =>
                    resolveDispute(vault.id, disputedMs.id, rulingPct)
                  }
                  icon={<Scale className="h-4 w-4" strokeWidth={1.75} />}
                >
                  {lang === "es"
                    ? `Resolver reparto simulado (${rulingPct}% / ${100 - rulingPct}%)`
                    : `Settle simulated split (${rulingPct}% / ${100 - rulingPct}%)`}
                </VaultButton>
              </div>
            ) : (
              <div className="mt-4">
                <h2 className="font-display text-lg font-extrabold text-vault-text">
                  {lang === "es"
                    ? `Entrega ${disputedMs.number} en disputa`
                    : `Dispute on Delivery ${disputedMs.number}`}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-vault-muted">
                  {lang === "es"
                    ? "El importe simulado queda pausado. Solo el árbitro designado puede resolver; entra con la cuenta de prueba de Árbitro para probarlo."
                    : "The simulated amount stays on hold. Only the designated arbiter can settle; sign in with the Arbiter test account to try it."}
                </p>
                <VaultButton
                  variant="secondary"
                  className="mt-5 w-full"
                  onClick={() =>
                    setDisputeModalTarget({
                      vaultId: vault.id,
                      milestoneId: disputedMs.id,
                    })
                  }
                >
                  {lang === "es" ? "Proponer otro porcentaje" : "Counter-propose split"}
                </VaultButton>
              </div>
            )
          ) : activeRole === "arbiter" ? (
            <div className="mt-4">
              <h2 className="font-display text-lg font-extrabold text-vault-text">
                {lang === "es"
                  ? "Supervisión neutral (sin disputa)"
                  : "Neutral supervision (no dispute)"}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-vault-muted">
                {lang === "es"
                  ? "El árbitro solo interviene si alguna de las partes abre una disputa. Puedes revisar el acuerdo y sus huellas en modo lectura."
                  : "The arbiter only steps in if either party opens a dispute. You can review the agreement and its fingerprints in read-only mode."}
              </p>
              <Link href="/arbiter" className="mt-5 block">
                <VaultButton variant="secondary" className="w-full">
                  {lang === "es" ? "Volver a Mesa Arbitral" : "Back to Arbiter Desk"}
                </VaultButton>
              </Link>
            </div>
          ) : reviewMs ? (
            activeRole === "client" ? (
              <div className="mt-4">
                <h2 className="font-display text-lg font-extrabold text-vault-text">
                  {lang === "es"
                    ? `Revisar Entrega ${reviewMs.number}`
                    : `Review Delivery ${reviewMs.number}`}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-vault-muted">
                  {lang === "es"
                    ? `El comprobante de "${reviewMs.proof?.fileName}" ya quedó registrado. Si todo está bien, libera el pago simulado.`
                    : `The delivery stamp for "${reviewMs.proof?.fileName}" is logged. If everything looks good, release the simulated payment.`}
                </p>
                <VaultButton
                  variant="success"
                  className="mt-5 w-full"
                  onClick={() => releaseMilestone(vault.id, reviewMs.id)}
                  icon={<CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />}
                >
                  {lang === "es"
                    ? `Liberar ${moneySign(vault.currency)}${reviewMs.amountUsdc.toLocaleString("en-US")} ${
                        vault.currency
                      }`
                    : `Release ${moneySign(vault.currency)}${reviewMs.amountUsdc.toLocaleString("en-US")} ${
                        vault.currency
                      }`}
                </VaultButton>
                <button
                  type="button"
                  onClick={() =>
                    setDisputeModalTarget({
                      vaultId: vault.id,
                      milestoneId: reviewMs.id,
                    })
                  }
                  className="mt-2.5 flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-2xl text-xs font-semibold text-vault-muted hover:text-vault-danger"
                >
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {lang === "es"
                    ? "Solicitar ajuste / abrir disputa"
                    : "Request revision / open dispute"}
                </button>
              </div>
            ) : (
              <div className="mt-4">
                <h2 className="font-display text-lg font-extrabold text-vault-text">
                  {lang === "es"
                    ? "Tu entrega está en revisión"
                    : "Your delivery is under review"}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-vault-muted">
                  {lang === "es"
                    ? `Tu prueba ya está sellada y los $${reviewMs.amountUsdc.toLocaleString(
                        "en-US"
                      )} ${
                        vault.currency
                      } podrás cobrarlos si el cliente no responde a tiempo.`
                    : `Your proof is sealed and $${reviewMs.amountUsdc.toLocaleString(
                        "en-US"
                      )} ${
                        vault.currency
                      } can be claimed if the client does not respond in time.`}
                </p>
                <p className="mt-4 text-xs text-vault-muted">
                  {lang === "es"
                    ? "El cobro se habilita en el contador al vencer el plazo."
                    : "Claim becomes available in the countdown after the deadline."}
                </p>
              </div>
            )
          ) : actionableWorkMs ? (
            activeRole === "freelancer" ? (
              <div className="mt-4">
                <h2 className="font-display text-lg font-extrabold text-vault-text">
                  {lang === "es"
                    ? `Registrar Entrega ${actionableWorkMs.number}`
                    : `Log Delivery ${actionableWorkMs.number}`}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-vault-muted">
                  {lang === "es"
                    ? `Hay ${moneySign(vault.currency)}${actionableWorkMs.amountUsdc.toLocaleString(
                        "en-US"
                      )} ${
                        vault.currency
                      } reservados en la bóveda listos para esta entrega.`
                    : `${moneySign(vault.currency)}${actionableWorkMs.amountUsdc.toLocaleString("en-US")} ${
                        vault.currency
                      } is reserved in the vault ready for this delivery.`}
                </p>
                <VaultButton
                  variant="primary"
                  className="mt-5 w-full"
                  onClick={() =>
                    setAnchorModalTarget({
                      vaultId: vault.id,
                      milestoneId: actionableWorkMs.id,
                    })
                  }
                  icon={<FileCheck2 className="h-4 w-4" strokeWidth={1.75} />}
                >
                  {lang === "es" ? "Registrar mi entrega" : "Log my delivery"}
                </VaultButton>
              </div>
            ) : (
              <div className="mt-4">
                <h2 className="font-display text-lg font-extrabold text-vault-text">
                  {lang === "es"
                    ? `Esperando entrega del Hito ${actionableWorkMs.number}`
                    : `Awaiting Milestone ${actionableWorkMs.number} delivery`}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-vault-muted">
                  {lang === "es"
                    ? "Los fondos simulados siguen reservados. Aquí verás la entrega cuando el profesional registre su huella."
                    : "The simulated funds stay reserved. The delivery appears here once the professional logs its fingerprint."}
                </p>
              </div>
            )
          ) : (
            <div className="mt-4">
              <h2 className="font-display text-lg font-extrabold text-vault-success">
                {lang === "es"
                  ? "Proyecto 100% liquidado"
                  : "Project 100% settled"}
              </h2>
              <p className="mt-1.5 text-xs text-vault-muted">
                {lang === "es"
                  ? "Todos los hitos han sido entregados y pagados con éxito. Puedes descargar tus recibos en Historial."
                  : "All milestones have been delivered and settled. Download receipts in History."}
              </p>
              <Link href="/history" className="mt-5 block">
                <VaultButton variant="secondary" className="w-full">
                  {lang === "es" ? "Ver recibos" : "View receipts"}
                </VaultButton>
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function VaultDetailPage() {
  return (
    <AuthGuard>
      <VaultDetailContent />
    </AuthGuard>
  );
}
