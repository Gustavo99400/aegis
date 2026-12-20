"use client";

import { moneySign, formatShortAmount } from "@/lib/money";
import React, { useState } from "react";
import Link from "next/link";
import {
  Scale,
  ShieldCheck,
  CheckCircle2,
  FileCheck2,
  ExternalLink,
  KeyRound,
  AlertTriangle,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { AEGIS_SMART_WALLET_TESTNET_CONTRACT } from "@/lib/reflector-fx";
import HashIdenticon from "@/components/HashIdenticon";
import { StatusChip, VaultButton } from "@/components/ui/Primitives";

function ArbiterDeskContent() {
  const { vaults, canResolveDispute, resolveDispute, pushToast } = useMockVaults();
  const { lang } = useLanguage();

  // Per-milestone arbiter ruling slider state (percentage for freelancer)
  const [splitMap, setSplitMap] = useState<Record<string, number>>({});
  const [guardianApproved, setGuardianApproved] = useState(false);

  const disputedItems = vaults.flatMap((v) =>
    v.milestones
      .filter((m) => m.state === "disputed")
      .map((ms) => ({ vault: v, milestone: ms }))
  );

  // Only USDC agreements are added up; XLM and EURC are not worth the same.
  const frozenTotal = disputedItems
    .filter((item) => item.vault.currency === "USDC")
    .reduce((sum, item) => sum + item.milestone.amountUsdc, 0);

  const resolvedCount = vaults.reduce(
    (acc, v) => acc + v.milestones.filter((m) => m.dispute?.status === "resolved").length,
    0
  );

  const handleGuardianRotate = () => {
    setGuardianApproved(true);
    pushToast(
      lang === "es"
        ? "Rotación de Passkey simulada. No se llamó a ningún contrato."
        : "Passkey rotation simulated. No contract was called.",
      "success"
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-vault-border pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-vault-amber/40 bg-vault-amber/12 px-3 py-1 font-mono text-xs font-semibold text-vault-amber">
            <Scale className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>
              {lang === "es"
                ? "Simulación local · Árbitro y guardián"
                : "Local simulation · Arbiter and guardian"}
            </span>
          </div>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-vault-text">
            {lang === "es"
              ? "Mesa arbitral"
              : "Arbitration desk"}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-vault-muted">
            {lang === "es"
              ? "Solo el árbitro designado resuelve las entregas en disputa. Las decisiones se guardan en este navegador: no mueven fondos ni llaman al contrato."
              : "Only the designated arbiter settles disputed deliveries. Decisions are saved in this browser: they move no funds and call no contract."}
          </p>
        </div>

        <Link href="/dashboard">
          <VaultButton variant="secondary" size="sm">
            {lang === "es"
              ? "Ver todos los acuerdos (solo lectura)"
              : "View all agreements (read-only)"}
          </VaultButton>
        </Link>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="vault-card rounded-2xl p-5">
          <div className="text-xs font-medium text-vault-muted">
            {lang === "es" ? "Disputas activas" : "Open disputes"}
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold tabular-nums text-vault-danger">
            {disputedItems.length}
          </div>
          <div className="mt-1 font-mono text-xs text-vault-muted">
            ${frozenTotal.toLocaleString("en-US")} USDC{" "}
            {lang === "es" ? "bajo arbitraje" : "under arbitration"}
          </div>
        </div>

        <div className="vault-card rounded-2xl p-5">
          <div className="text-xs font-medium text-vault-muted">
            {lang === "es" ? "Resoluciones dictadas" : "Rulings issued"}
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold tabular-nums text-vault-success">
            {resolvedCount}
          </div>
          <div className="mt-1 text-xs text-vault-muted">
            {lang === "es"
              ? "Reembolsos al cliente: 0 % tarifa propuesta"
              : "Client refunds: 0% proposed fee"}
          </div>
        </div>

        <div className="vault-card rounded-2xl p-5">
          <div className="text-xs font-medium text-vault-muted">
            {lang === "es"
              ? "Guardián de Passkey (simulación)"
              : "Passkey guardian (simulation)"}
          </div>
          <div className="mt-2 font-display text-xl font-extrabold text-vault-text">
            {guardianApproved
              ? lang === "es"
                ? "0 pendientes"
                : "0 pending"
              : lang === "es"
              ? "1 solicitud de ejemplo"
              : "1 sample request"}
          </div>
          <a
            href={`https://stellar.expert/explorer/testnet/contract/${AEGIS_SMART_WALLET_TESTNET_CONTRACT}`}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1 font-mono text-xs text-vault-cyan hover:underline"
          >
            <span>{lang === "es" ? "Contrato de referencia" : "Reference contract"} {AEGIS_SMART_WALLET_TESTNET_CONTRACT.slice(0, 10)}…</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* SECTION 1: Disputed Milestones Arbitration Queue */}
      <section className="mt-8">
        <h2 className="font-display text-xl font-extrabold text-vault-text">
          {lang === "es"
            ? "1. Casos en disputa pendientes de resolución"
            : "1. Disputed milestones awaiting ruling"}
        </h2>

        {disputedItems.length === 0 ? (
          <div className="vault-card mt-4 rounded-2xl p-8 text-center">
            <CheckCircle2 className="mx-auto h-9 w-9 text-vault-success" />
            <h3 className="mt-3 font-display text-lg font-extrabold text-vault-text">
              {lang === "es"
                ? "No hay disputas abiertas en este momento"
                : "No open disputes right now"}
            </h3>
            <p className="mt-1 text-sm text-vault-muted">
              {lang === "es"
                ? "Cuando un cliente o profesional abra una disputa, aparecerá aquí con su huella SHA-256."
                : "Any dispute opened by a client or freelancer will appear here with its SHA-256 fingerprint."}
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-5">
            {disputedItems.map(({ vault, milestone }) => {
              const canResolve = canResolveDispute(vault);
              const pct =
                splitMap[milestone.id] ??
                milestone.dispute?.proposedFreelancerPct ??
                75;
              const bps = Math.round(pct * 100);
              // Same rounding as resolveDispute, so the preview matches the receipt.
              const grossProvider = Number(((milestone.amountUsdc * pct) / 100).toFixed(7));
              const protocolFee = Number((grossProvider * 0.005).toFixed(2));
              const netProvider = Number((grossProvider - protocolFee).toFixed(7));
              const clientRefund = Number((milestone.amountUsdc - grossProvider).toFixed(7));

              return (
                <div
                  key={milestone.id}
                  className="vault-card rounded-2xl p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-vault-border pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-vault-primary-ink">
                          {vault.id} · N.º {milestone.number}
                        </span>
                        <StatusChip state="disputed" />
                      </div>
                      <h3 className="mt-2 font-display text-lg font-extrabold text-vault-text">
                        {vault.title} — {milestone.title}
                      </h3>
                      <p className="mt-1 text-xs text-vault-muted">
                        {lang === "es" ? "Cliente:" : "Client:"}{" "}
                        <strong className="text-vault-text">
                          {vault.client.name}
                        </strong>{" "}
                        · {lang === "es" ? "Profesional:" : "Freelancer:"}{" "}
                        <strong className="text-vault-text">
                          {vault.freelancer.name}
                        </strong>
                      </p>
                    </div>

                    <div className="text-right">
                      <div className="font-mono text-2xl font-bold tabular-nums text-vault-text">
                        {moneySign(vault.currency)}{milestone.amountUsdc.toLocaleString("en-US")}{" "}
                        <span className="text-xs text-vault-muted">
                          {vault.currency}
                        </span>
                      </div>
                      <Link
                        href={`/vaults/${vault.id}`}
                        className="mt-1 inline-block text-xs font-semibold text-vault-cyan hover:underline"
                      >
                        {lang === "es" ? "Ver expediente completo →" : "Open full vault →"}
                      </Link>
                    </div>
                  </div>

                  {/* Dispute Context + Evidence */}
                  <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="space-y-3 lg:col-span-6">
                      <div className="rounded-xl border border-vault-danger/30 bg-vault-danger/8 p-4 text-xs">
                        <div className="flex items-center gap-2 font-semibold text-vault-danger">
                          <AlertTriangle className="h-4 w-4 shrink-0" />
                          <span>{milestone.dispute?.reason}</span>
                        </div>
                        <p className="mt-1.5 leading-relaxed text-vault-muted">
                          {milestone.dispute?.details}
                        </p>
                      </div>

                      {milestone.proof && (
                        <div className="flex items-center gap-3 rounded-xl border border-vault-border bg-vault-elevated/55 p-3.5">
                          <HashIdenticon hash={milestone.proof.sha256} size={46} />
                          <div className="min-w-0 flex-1 text-xs">
                            <div className="flex items-center gap-1.5 font-semibold text-vault-text">
                              <FileCheck2 className="h-3.5 w-3.5 text-vault-cyan" />
                              <span className="truncate">
                                {milestone.proof.fileName}
                              </span>
                            </div>
                            <div className="mt-0.5 truncate font-mono text-[11px] text-vault-muted">
                              SHA-256: {milestone.proof.sha256}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Basis-Point Impartial Ruling Controls */}
                    <div className="rounded-xl border border-vault-border bg-vault-bg p-4 lg:col-span-6">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-vault-text">
                          {lang === "es"
                            ? "Reparto arbitral (puntos base)"
                            : "Arbitration split (basis points)"}
                        </span>
                        <span className="font-mono text-vault-primary-ink">
                          provider_bps = {bps} ({pct}% / {100 - pct}%)
                        </span>
                      </div>

                      <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-vault-elevated">
                        <div
                          style={{ width: `${pct}%` }}
                          className="bg-vault-success transition-all"
                        />
                        <div
                          style={{ width: `${100 - pct}%` }}
                          className="bg-vault-amber transition-all"
                        />
                      </div>

                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        value={pct}
                        disabled={!canResolve}
                        onChange={(e) =>
                          setSplitMap((prev) => ({
                            ...prev,
                            [milestone.id]: Number(e.target.value),
                          }))
                        }
                        aria-label={lang === "es" ? "Porcentaje para el profesional" : "Freelancer percentage"}
                        className="vault-slider mt-3 w-full"
                      />

                      <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                        <div className="rounded-lg border border-vault-border bg-vault-surface p-2.5">
                          <div className="text-vault-muted">
                            {vault.freelancer.name} ({pct}%)
                          </div>
                          <div className="mt-0.5 font-mono font-bold text-vault-success">
                            {moneySign(vault.currency)}{netProvider.toLocaleString("en-US")} {vault.currency} {lang === "es" ? "neto" : "net"}
                          </div>
                          <div className="font-mono text-[10px] text-vault-muted">
                            {lang === "es" ? "comisión 0,5%:" : "0.5% fee:"} {formatShortAmount(protocolFee, vault.currency)}
                          </div>
                        </div>
                        <div className="rounded-lg border border-vault-border bg-vault-surface p-2.5">
                          <div className="text-vault-muted">
                            {vault.client.name} ({100 - pct}%)
                          </div>
                          <div className="mt-0.5 font-mono font-bold text-vault-amber">
                            {moneySign(vault.currency)}{clientRefund.toLocaleString("en-US")} {vault.currency} {lang === "es" ? "reembolso" : "refund"}
                          </div>
                          <div className="font-mono text-[10px] text-vault-muted">
                            {lang === "es" ? "sin comisión" : "no fee"}
                          </div>
                        </div>
                      </div>

                      <VaultButton
                        variant="primary"
                        className="mt-4 w-full"
                        disabled={!canResolve}
                        onClick={() =>
                          resolveDispute(vault.id, milestone.id, pct)
                        }
                        icon={<Scale className="h-4 w-4" strokeWidth={1.75} />}
                      >
                        {lang === "es"
                          ? `Resolver reparto simulado (${pct}% / ${100 - pct}%)`
                          : `Settle simulated split (${pct}% / ${100 - pct}%)`}
                      </VaultButton>
                      {!canResolve && (
                        <p className="mt-2 text-xs text-vault-muted">
                          {lang === "es"
                            ? "Tu cuenta no es la del árbitro designado en este acuerdo. Puedes revisarlo, pero no resolverlo."
                            : "Your account is not the designated arbiter of this agreement. You can review it, not settle it."}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 2: Social Recovery Guardian Desk (Passkey secp256r1) */}
      <section className="mt-10">
        <h2 className="font-display text-xl font-extrabold text-vault-text">
          {lang === "es"
            ? "2. Recuperación de Passkey (ejemplo simulado)"
            : "2. Passkey recovery (simulated example)"}
        </h2>
        <div className="vault-card mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-vault-border bg-vault-elevated text-vault-text">
              <KeyRound className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display text-base font-extrabold text-vault-text">
                  {lang === "es"
                    ? "Solicitud de ejemplo · cuenta de prueba de Profesional"
                    : "Sample request · Freelancer test account"}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                    guardianApproved
                      ? "border-vault-success/40 bg-vault-success/12 text-vault-primary-ink"
                      : "border-vault-amber/40 bg-vault-amber/12 text-vault-amber"
                  }`}
                >
                  {guardianApproved
                    ? lang === "es"
                      ? "Simulada"
                      : "Simulated"
                    : lang === "es"
                    ? "Pendiente (ejemplo)"
                    : "Pending (sample)"}
                </span>
              </div>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-vault-muted">
                {lang === "es"
                  ? "En el contrato AegisSmartWallet, el guardián puede llamar a recover_passkey para cambiar la passkey de quien perdió su dispositivo. Aquí solo se muestra el paso: no se cambia ninguna llave."
                  : "In the AegisSmartWallet contract, the guardian can call recover_passkey to replace the passkey of someone who lost their device. This only shows the step: no key changes."}
              </p>
            </div>
          </div>

          <VaultButton
            variant={guardianApproved ? "secondary" : "primary"}
            disabled={guardianApproved}
            onClick={handleGuardianRotate}
            icon={<ShieldCheck className="h-4 w-4" strokeWidth={1.75} />}
          >
            {guardianApproved
              ? lang === "es"
                ? "Rotación simulada"
                : "Rotation simulated"
              : lang === "es"
              ? "Simular autorización"
              : "Simulate authorization"}
          </VaultButton>
        </div>
      </section>
    </div>
  );
}

export default function ArbiterPage() {
  return (
    <AuthGuard allowedRoles={["arbiter"]}>
      <ArbiterDeskContent />
    </AuthGuard>
  );
}
