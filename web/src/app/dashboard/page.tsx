"use client";

import { moneySign, formatShortAmount } from "@/lib/money";
import React, { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  ArrowRight,
  Scale,
  Repeat,
} from "lucide-react";
import {
  IconBadge,
  IconVaultLock,
  IconInstantBolt,
  IconAutoTimer,
  IconGuideConcierge,
} from "@/components/brand/AegisIcons";
import AuthGuard from "@/components/auth/AuthGuard";
import { useAuth } from "@/context/AuthContext";
import { useMockVaults, type VaultRecord } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { ROLE_DEFINITIONS, type UserRole } from "@/lib/auth";
import {
  formatReflectorLocalEquivalent,
  isReflectorLiveFeed,
  type SupportedFiat,
} from "@/lib/reflector-fx";
import VaultRing from "@/components/VaultRing";
import {
  GeometricVaultIllustration,
  StatusChip,
  VaultButton,
} from "@/components/ui/Primitives";
import type { RingSegmentState } from "@/components/VaultRing";

function getVaultPrimaryState(vault: VaultRecord): RingSegmentState {
  if (vault.milestones.some((m) => m.state === "disputed")) return "disputed";
  if (vault.milestones.some((m) => m.state === "in_review")) return "in_review";
  if (vault.milestones.every((m) => m.state === "released")) return "released";
  return "in_vault";
}

function getNextActionCopy(
  vault: VaultRecord,
  role: UserRole,
  lang: "es" | "en"
): string {
  const disputed = vault.milestones.find((m) => m.state === "disputed");
  if (disputed) {
    if (role === "arbiter") {
      return lang === "es"
        ? `En disputa: el árbitro designado resuelve la Entrega ${disputed.number}`
        : `In dispute: the designated arbiter settles Delivery ${disputed.number}`;
    }
    return lang === "es"
      ? `En manos del árbitro · propuesta ${disputed.dispute?.proposedFreelancerPct ?? 75}%`
      : `With the arbiter · ${disputed.dispute?.proposedFreelancerPct ?? 75}% proposed`;
  }
  if (role === "arbiter") {
    return lang === "es"
      ? "Sin disputa activa · supervisión de solo lectura"
      : "No active dispute · read-only supervision";
  }
  const inReview = vault.milestones.find((m) => m.state === "in_review");
  if (inReview) {
    return role === "client"
      ? lang === "es"
        ? `Tu turno: revisar y liberar ${formatShortAmount(inReview.amountUsdc, vault.currency)}`
        : `Your turn: review & release ${formatShortAmount(inReview.amountUsdc, vault.currency)}`
      : lang === "es"
      ? "Esperando revisión · el plazo corre a tu favor"
      : "Awaiting review · the window runs in your favour";
  }
  const active = vault.milestones.find(
    (m) => m.state === "in_progress" || m.state === "in_vault"
  );
  if (active) {
    return role === "freelancer"
      ? lang === "es"
        ? `Tu turno: registrar Entrega ${active.number}`
        : `Your turn: log Delivery ${active.number}`
      : lang === "es"
      ? `Esperando Entrega ${active.number}`
      : `Waiting for Delivery ${active.number}`;
  }
  return lang === "es" ? "Acuerdo pagado al 100%" : "Agreement 100% paid";
}

function DashboardContent() {
  const { user } = useAuth();
  const {
    vaults,
    preferredFiat,
    setPreferredFiat,
    setGuideOpen,
  } = useMockVaults();
  const { lang, t } = useLanguage();
  const activeRole: UserRole = user?.role || "freelancer";
  const roleDef = ROLE_DEFINITIONS[activeRole];

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<
    "all" | "active" | "in_review" | "disputed" | "released"
  >("all");

  // The cards show dollars, so XLM and EURC agreements are left out instead of being added 1:1.
  const usdcVaults = vaults.filter((v) => v.currency === "USDC");
  const nextDeadline = vaults
    .flatMap((vault) => vault.milestones.map((ms) => ({ vault, ms, at: Date.parse(ms.reviewDeadlineIso ?? "") })))
    .filter((item) => item.ms.state === "in_review" && Number.isFinite(item.at))
    .sort((a, b) => a.at - b.at)[0];
  const minutesLeft = nextDeadline ? Math.max(0, Math.ceil((nextDeadline.at - Date.now()) / 60000)) : 0;
  const timeLeft =
    minutesLeft === 0
      ? lang === "es" ? "plazo vencido" : "window closed"
      : minutesLeft < 60
      ? lang === "es" ? `en ${minutesLeft} min` : `in ${minutesLeft} min`
      : minutesLeft < 1440
      ? lang === "es" ? `en ${Math.floor(minutesLeft / 60)} h` : `in ${Math.floor(minutesLeft / 60)}h`
      : lang === "es"
      ? `en ${Math.floor(minutesLeft / 1440)} d ${Math.floor((minutesLeft % 1440) / 60)} h`
      : `in ${Math.floor(minutesLeft / 1440)}d ${Math.floor((minutesLeft % 1440) / 60)}h`;

  const totalProtected = usdcVaults.reduce(
    (acc, v) => acc + Math.max(0, v.totalUsdc - v.releasedUsdc - (v.refundedUsdc ?? 0)),
    0
  );
  const totalReleased = usdcVaults.reduce((acc, v) => acc + v.releasedUsdc, 0);

  const filtered = vaults.filter((v) => {
    const primary = getVaultPrimaryState(v);
    const matchesText =
      !query.trim() ||
      v.title.toLowerCase().includes(query.toLowerCase()) ||
      v.id.toLowerCase().includes(query.toLowerCase()) ||
      v.client.name.toLowerCase().includes(query.toLowerCase()) ||
      v.freelancer.name.toLowerCase().includes(query.toLowerCase());

    if (!matchesText) return false;
    if (filter === "in_review") return primary === "in_review";
    if (filter === "disputed") return primary === "disputed";
    if (filter === "released") return primary === "released";
    if (filter === "active")
      return primary === "in_vault" || primary === "in_review";
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Arbiter Quick Shortcut Banner */}
      {activeRole === "arbiter" && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-vault-amber/40 bg-vault-amber/10 px-5 py-3.5 text-sm">
          <span className="flex items-center gap-2 font-semibold text-vault-amber">
            <Scale className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            {lang === "es"
              ? "Vista de supervisión arbitral (solo lectura). Resuelve disputas desde tu Mesa Arbitral."
              : "Arbiter supervision view (read-only). Resolve disputes from your Arbiter Desk."}
          </span>
          <Link href="/arbiter">
            <VaultButton variant="primary" size="sm">
              {lang === "es" ? "Abrir Mesa Arbitral" : "Open Arbiter Desk"}
            </VaultButton>
          </Link>
        </div>
      )}

      {/* Role-Specific Header (Locked to Authenticated Account Role) */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold ${roleDef.badgeClasses}`}
            >
              {lang === "es" ? roleDef.labelEs : roleDef.labelEn}
            </span>
            <Link
              href="/login"
              className="inline-flex items-center gap-1 text-xs font-medium text-vault-muted hover:text-vault-text"
            >
              <Repeat className="h-3.5 w-3.5" />
              <span>{lang === "es" ? "Cambiar de cuenta" : "Switch account"}</span>
            </Link>
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-vault-text">
            {activeRole === "freelancer"
              ? lang === "es"
                ? `Mis cobros y entregas · ${user?.name.split(" ")[0] || ""}`
                : `My payouts & deliveries · ${user?.name.split(" ")[0] || ""}`
              : activeRole === "client"
              ? lang === "es"
                ? `Mis acuerdos y pagos · ${user?.name.split(" ")[0] || ""}`
                : `My agreements & payouts · ${user?.name.split(" ")[0] || ""}`
              : lang === "es"
              ? "Acuerdos bajo supervisión neutral"
              : "Agreements under neutral supervision"}
          </h1>
          <p className="mt-1 text-sm text-vault-muted">
            {activeRole === "freelancer"
              ? lang === "es"
                ? "Registra huellas de entregas terminadas y revisa los plazos de cobro activos."
                : "Log completed delivery proofs and monitor active payout windows."
              : activeRole === "client"
              ? lang === "es"
                ? "Controla el capital resguardado en bóveda y aprueba cada entrega recibida."
                : "Monitor safeguarded funds in escrow and approve each verified delivery."
              : lang === "es"
              ? "Consulta expedientes y pruebas ancladas; interviene solo en hitos en disputa."
              : "Inspect agreements and anchored proofs; intervene only on disputed milestones."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Local Currency Selector */}
          <select
            aria-label={lang === "es" ? "Cotización informativa local" : "Informative local currency"}
            value={preferredFiat}
            onChange={(e) => setPreferredFiat(e.target.value as SupportedFiat)}
            className="min-h-[42px] rounded-2xl border border-vault-border bg-vault-elevated px-3 text-xs font-bold text-vault-cyan"
          >
            <option value="BRL">BRL · Real brasileño (Reflector Testnet)</option>
            <option value="MXN">MXN · Peso mexicano (Reflector Testnet)</option>
            <option value="ARS">ARS · Peso argentino (Reflector Testnet)</option>
            <option value="EUR">EUR · Euro (Reflector Testnet)</option>
            <option value="PEN">PEN · Sol peruano (Ref. informativa)</option>
            <option value="COP">COP · Peso colombiano (Ref. informativa)</option>
          </select>

          {activeRole !== "arbiter" && (
            <Link href="/vaults/new">
              <VaultButton
                variant="primary"
                icon={<Plus className="h-4 w-4" strokeWidth={1.75} />}
              >
                {activeRole === "freelancer"
                  ? lang === "es"
                    ? "Nueva propuesta"
                    : "New proposal"
                  : t.common.newVault}
              </VaultButton>
            </Link>
          )}
        </div>
      </div>

      {/* 3 Clear Financial Summary Cards with Custom Aegis Duotone Icons */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="vault-card rounded-3xl p-5">
          <div className="flex items-center gap-3">
            <IconBadge tone="gold" size="sm">
              <IconVaultLock size={20} />
            </IconBadge>
            <span className="text-xs font-medium text-vault-muted">
              {lang === "es"
                ? "Resguardado (acuerdos en USDC)"
                : "Safeguarded (USDC agreements)"}
            </span>
          </div>
          <div className="mt-3 font-display text-3xl font-extrabold tabular-nums text-vault-text">
            ${totalProtected.toLocaleString("en-US")}{" "}
            <span className="text-sm font-normal text-vault-muted">USD</span>
          </div>
          <p className="mt-1 text-xs font-medium text-vault-cyan">
            ≈ {formatReflectorLocalEquivalent(totalProtected, preferredFiat)}{" "}
            <span className="text-vault-muted">
              ·{" "}
              {isReflectorLiveFeed(preferredFiat)
                ? lang === "es"
                  ? "cotización informativa Reflector Testnet (no equivale a retiro bancario)"
                  : "informative Reflector Testnet quote (not a bank withdrawal)"
                : lang === "es"
                ? "referencia informativa local (no equivale a retiro bancario)"
                : "informative local reference (not a bank withdrawal)"}
            </span>
          </p>
        </div>

        <div className="vault-card rounded-3xl p-5">
          <div className="flex items-center gap-3">
            <IconBadge tone="emerald" size="sm">
              <IconInstantBolt size={20} />
            </IconBadge>
            <span className="text-xs font-medium text-vault-muted">
              {lang === "es"
                ? "Pagos completados (acuerdos en USDC)"
                : "Payments completed (USDC agreements)"}
            </span>
          </div>
          <div className="mt-3 font-display text-3xl font-extrabold tabular-nums text-vault-text">
            ${totalReleased.toLocaleString("en-US")}{" "}
            <span className="text-sm font-normal text-vault-muted">USD</span>
          </div>
          <p className="mt-1 text-xs text-vault-muted">
            {lang === "es"
              ? "Simulación local · tiempos de ejemplo"
              : "Local simulation · sample timings"}
          </p>
        </div>

        <div className="vault-card rounded-3xl p-5">
          <div className="flex items-center gap-3">
            <IconBadge tone="cyan" size="sm">
              <IconAutoTimer size={20} />
            </IconBadge>
            <span className="text-xs font-medium text-vault-muted">
              {lang === "es"
                ? "Próximo plazo que vence"
                : "Next review window to close"}
            </span>
          </div>
          <div className="mt-3 font-display text-2xl font-extrabold tabular-nums text-vault-text">
            {nextDeadline ? (
              <>
                {moneySign(nextDeadline.vault.currency)}{nextDeadline.ms.amountUsdc.toLocaleString("en-US")}{" "}
                <span className="text-sm font-normal text-vault-muted">{nextDeadline.vault.currency}</span>{" "}
                <span className="font-mono text-sm font-semibold text-vault-cyan">· {timeLeft}</span>
              </>
            ) : lang === "es" ? "Ninguno" : "None"}
          </div>
          <p className="mt-1 text-xs text-vault-muted">
            {nextDeadline
              ? `${nextDeadline.vault.title} · ${lang === "es" ? "Entrega" : "Delivery"} ${nextDeadline.ms.number}`
              : lang === "es" ? "No hay entregas en revisión" : "No deliveries under review"}
          </p>
        </div>
      </div>

      {/* Search, Filters & Step-by-Step Help */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-vault-muted"
              strokeWidth={1.5}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === "es"
                  ? "Buscar proyecto o persona..."
                  : "Search project or person..."
              }
              className="min-h-[44px] w-64 rounded-2xl border border-vault-border bg-vault-surface pl-10 pr-4 text-xs text-vault-text placeholder-vault-muted"
            />
          </div>

          <div className="flex flex-wrap gap-1 rounded-2xl border border-vault-border bg-vault-surface p-1 text-xs">
            {(
              [
                { id: "all", es: "Todos", en: "All" },
                { id: "active", es: "Activos", en: "Active" },
                { id: "in_review", es: "Por revisar", en: "Awaiting review" },
                { id: "disputed", es: "En conversación", en: "In discussion" },
                { id: "released", es: "Pagados", en: "Paid" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`min-h-[36px] rounded-xl px-3 font-semibold transition ${
                  filter === f.id
                    ? "bg-vault-elevated text-vault-cyan"
                    : "text-vault-muted hover:text-vault-text"
                }`}
              >
                {lang === "es" ? f.es : f.en}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setGuideOpen(true)}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-2xl border border-vault-border px-3.5 py-2 text-xs font-semibold text-vault-text transition hover:bg-vault-elevated"
        >
          <IconGuideConcierge size={18} />
          <span>
            {lang === "es"
              ? "¿Qué hago aquí? Guía paso a paso"
              : "What do I do here? Step-by-step guide"}
          </span>
        </button>
      </div>

      {/* Agreements List or Empty State */}
      <div className="mt-6">
        {filtered.length === 0 ? (
          <div className="vault-card rounded-3xl p-12 text-center">
            <GeometricVaultIllustration size={116} />
            <h2 className="mt-4 font-display text-xl font-extrabold text-vault-text">
              {lang === "es"
                ? "No encontramos acuerdos con ese filtro"
                : "No agreements match that filter"}
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-vault-muted">
              {lang === "es"
                ? "Crea un nuevo acuerdo protegido por entregas o cambia el filtro para ver todos tus proyectos."
                : "Create a new milestone-protected agreement or clear the filter to view all projects."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {filter !== "all" || query ? (
                <VaultButton
                  variant="secondary"
                  onClick={() => {
                    setFilter("all");
                    setQuery("");
                  }}
                >
                  {lang === "es" ? "Ver todos mis acuerdos" : "Show all agreements"}
                </VaultButton>
              ) : null}
              {activeRole !== "arbiter" && <Link href="/vaults/new">
                <VaultButton variant="primary">
                  {t.common.createVault}
                </VaultButton>
              </Link>}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filtered.map((vault) => {
              const primaryState = getVaultPrimaryState(vault);
              const counterparty =
                activeRole === "freelancer" ? vault.client : vault.freelancer;
              const nextAction = getNextActionCopy(vault, activeRole, lang);

              return (
                <Link
                  key={vault.id}
                  href={`/vaults/${vault.id}`}
                  className="vault-card group flex flex-col justify-between rounded-3xl p-6 transition hover:-translate-y-0.5 hover:border-vault-border-strong"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <VaultRing
                          size={76}
                          currency={vault.currency}
                          strokeWidth={7}
                          centerLabel={`${
                            vault.milestones.filter((m) => m.state === "released")
                              .length
                          }/${vault.milestones.length}`}
                          segments={vault.milestones.map((m) => ({
                            id: m.id,
                            label: m.title,
                            amountUsdc: m.amountUsdc,
                            state: m.state,
                          }))}
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-vault-muted">
                              {vault.id}
                            </span>
                            <StatusChip state={primaryState} />
                          </div>
                          <h2 className="mt-1.5 font-display text-lg font-extrabold text-vault-text transition-colors group-hover:text-vault-cyan">
                            {vault.title}
                          </h2>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-vault-border bg-vault-elevated/50 p-3.5 text-xs sm:grid-cols-3">
                      <div>
                        <span className="text-vault-muted">
                          {activeRole === "freelancer"
                            ? lang === "es"
                              ? "Quien paga"
                              : "Client"
                            : lang === "es"
                            ? "Profesional"
                            : "Professional"}
                        </span>
                        <div className="mt-0.5 truncate font-semibold text-vault-text">
                          {counterparty.name}
                        </div>
                      </div>
                      <div>
                        <span className="text-vault-muted">
                          {lang === "es" ? "Resguardado" : "Safeguarded"}
                        </span>
                        <div className="mt-0.5 font-mono font-bold tabular-nums text-vault-amber">
                          {moneySign(vault.currency)}
                          {(vault.totalUsdc - vault.releasedUsdc - (vault.refundedUsdc ?? 0)).toLocaleString(
                            "en-US"
                          )}{" "}
                          {vault.currency}
                        </div>
                      </div>
                      <div>
                        <span className="text-vault-muted">
                          {lang === "es" ? "Valor total" : "Total value"}
                        </span>
                        <div className="mt-0.5 font-mono font-bold tabular-nums text-vault-text">
                          {moneySign(vault.currency)}{vault.totalUsdc.toLocaleString("en-US")}{" "}
                          {vault.currency}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 pt-1 text-xs">
                    <span className="font-medium text-vault-cyan">
                      {nextAction}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-vault-text transition-transform group-hover:translate-x-1">
                      {lang === "es" ? "Ver detalle" : "Open"}
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AuthGuard>
      <DashboardContent />
    </AuthGuard>
  );
}
