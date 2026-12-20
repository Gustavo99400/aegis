"use client";

import { moneySign } from "@/lib/money";
import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Clock, FileCheck2 } from "lucide-react";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { VaultButton } from "@/components/ui/Primitives";
import HashIdenticon from "@/components/HashIdenticon";
import { IconBadge, IconFairBalance } from "@/components/brand/AegisIcons";
import { useEscapeKey } from "@/lib/useEscapeKey";

/**
 * Pantalla 9: DISPUTA (Flujo guiado, sereno y neutral)
 * Motivo estructurado + reutiliza pruebas SHA-256 ancladas + slider de reparto parcial con plazos claros.
 */
export default function DisputeModal() {
  const { disputeModalTarget, setDisputeModalTarget, vaults, openDispute } =
    useMockVaults();
  const { lang, t } = useLanguage();
  useEscapeKey(!!disputeModalTarget, () => setDisputeModalTarget(null));

  const [reason, setReason] = useState(
    "Ajuste parcial sobre criterios acordados"
  );
  const [details, setDetails] = useState("");
  const [freelancerPct, setFreelancerPct] = useState(70);

  if (!disputeModalTarget) return null;

  const vault = vaults.find((v) => v.id === disputeModalTarget.vaultId);
  const milestone = vault?.milestones.find(
    (m) => m.id === disputeModalTarget.milestoneId
  );

  if (!vault || !milestone) return null;

  const freelancerUsd = Number(((milestone.amountUsdc * freelancerPct) / 100).toFixed(7));
  const clientRefundUsd = milestone.amountUsdc - freelancerUsd;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    openDispute(vault.id, milestone.id, {
      reason,
      details:
        details.trim() ||
        (lang === "es"
          ? "Solicitamos revisar los puntos pendientes y cerrar mediante acuerdo proporcional."
          : "Requesting review of remaining items and proportional settlement."),
      proposedFreelancerPct: freelancerPct,
    });
    setDisputeModalTarget(null);
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dispute-modal-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      >
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.97 }}
          className="vault-card max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 sm:p-7"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <IconBadge tone="gold" size="md">
                <IconFairBalance size={24} />
              </IconBadge>
              <div>
                <h2
                  id="dispute-modal-title"
                  className="font-display text-xl font-extrabold text-vault-text"
                >
                  {lang === "es"
                    ? "Pausar reloj y proponer acuerdo"
                    : "Pause timer & propose resolution"}
                </h2>
                <p className="text-xs text-vault-muted">
                  {vault.id} · {milestone.title} ($
                  {milestone.amountUsdc.toLocaleString("en-US")} {vault.currency})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDisputeModalTarget(null)}
              aria-label="Cerrar"
              className="flex h-11 w-11 items-center justify-center rounded-2xl text-vault-muted hover:bg-vault-elevated hover:text-vault-text"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Calm SLA Notice */}
          <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-vault-border bg-vault-elevated/60 px-4 py-3 text-xs text-vault-muted">
            <Clock className="h-4 w-4 shrink-0 text-vault-amber" strokeWidth={1.75} />
            <span>
              {lang === "es"
                ? "El cobro se pausa. Las partes proponen el reparto; solo el árbitro designado lo resuelve (simulación)."
                : "Claiming is paused. Parties may propose a split; only the designated arbiter can settle (simulation)."}
            </span>
          </div>

          {/* 1. Motivo */}
          <div className="mt-5">
            <label className="mb-1.5 block text-xs font-semibold text-vault-text">
              {lang === "es" ? "1. Motivo principal" : "1. Primary reason"}
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="min-h-[44px] w-full rounded-2xl border border-vault-border bg-vault-elevated px-3.5 py-2.5 text-sm text-vault-text"
            >
              <option value="Ajuste parcial sobre criterios acordados">
                {lang === "es"
                  ? "Ajuste parcial sobre criterios acordados"
                  : "Partial mismatch on agreed acceptance criteria"}
              </option>
              <option value="Alcance entregado parcialmente">
                {lang === "es"
                  ? "Alcance entregado parcialmente"
                  : "Scope partially delivered"}
              </option>
              <option value="Cambio de prioridades / cierre anticipado">
                {lang === "es"
                  ? "Cambio de prioridades / cierre anticipado"
                  : "Priority shift / early mutual close"}
              </option>
            </select>
          </div>

          {/* 2. Reused Anchored Evidence */}
          {milestone.proof && (
            <div className="mt-4">
              <div className="mb-1.5 text-xs font-semibold text-vault-text">
                {lang === "es"
                  ? "2. Evidencia vinculada en la bóveda"
                  : "2. Linked anchored proof in vault"}
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-vault-border bg-vault-elevated/50 p-3">
                <HashIdenticon hash={milestone.proof.sha256} size={42} />
                <div className="min-w-0 flex-1 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-vault-text">
                    <FileCheck2
                      className="h-3.5 w-3.5 text-vault-cyan"
                      strokeWidth={1.75}
                    />
                    <span className="truncate">{milestone.proof.fileName}</span>
                  </div>
                  <div className="truncate font-mono text-[11px] text-vault-muted">
                    SHA-256: {milestone.proof.sha256.slice(0, 22)}...
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold text-vault-text">
              {lang === "es"
                ? "Contexto constructivo para tu contraparte"
                : "Constructive context for your counterparty"}
            </label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={
                lang === "es"
                  ? "Describe con claridad qué se completó y qué propones para cerrar este hito..."
                  : "Clearly describe what is complete and your proposed fair closure..."
              }
              className="w-full rounded-2xl border border-vault-border bg-vault-elevated p-3.5 text-sm text-vault-text placeholder-vault-muted/60"
            />
          </div>

          {/* 3. Partial Split Slider */}
          <div className="mt-5 rounded-2xl border border-vault-border bg-vault-elevated/65 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-vault-text">
              <span>
                {lang === "es"
                  ? "3. Propuesta de reparto justo"
                  : "3. Proposed fair split"}
              </span>
              <span className="font-mono text-vault-cyan">
                {freelancerPct}% / {100 - freelancerPct}%
              </span>
            </div>

            <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-vault-bg p-0.5">
              <div
                style={{ width: `${freelancerPct}%` }}
                className="rounded-l-full bg-vault-success transition-[width] duration-200 ease-out-strong"
              />
              <div
                style={{ width: `${100 - freelancerPct}%` }}
                className="rounded-r-full bg-vault-amber transition-[width] duration-200 ease-out-strong"
              />
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={freelancerPct}
              onChange={(e) => setFreelancerPct(Number(e.target.value))}
              className="vault-slider mt-3 w-full"
            />

            <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs">
              <span className="text-vault-muted">
                Freelancer:{" "}
                <strong className="font-mono text-vault-success">
                  {moneySign(vault.currency)}{freelancerUsd.toLocaleString("en-US")} {vault.currency}
                </strong>
              </span>
              <span className="text-vault-muted">
                {lang === "es" ? "Reembolso cliente (0% comisión):" : "Client refund (0% fee):"}{" "}
                <strong className="font-mono text-vault-amber">
                  {moneySign(vault.currency)}{clientRefundUsd.toLocaleString("en-US")} {vault.currency}
                </strong>
              </span>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <VaultButton
              type="button"
              variant="secondary"
              onClick={() => setDisputeModalTarget(null)}
            >
              {t.common.cancel}
            </VaultButton>
            <VaultButton type="submit" variant="primary">
              {lang === "es"
                ? "Enviar propuesta de resolución"
                : "Submit resolution proposal"}
            </VaultButton>
          </div>
        </motion.form>
      </div>
    </AnimatePresence>
  );
}
