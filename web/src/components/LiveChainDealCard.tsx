"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Radio,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { HashBlock, VaultButton } from "@/components/ui/Primitives";
import type { LiveDealQueryResult } from "@/lib/soroban-reader";

interface LiveChainDealCardProps {
  initialDealId?: number;
  allowSelector?: boolean;
  compact?: boolean;
}

const STATUS_ES: Record<string, string> = {
  Draft: "Borrador",
  Active: "Activo en contrato",
  Completed: "Completado",
  Cancelled: "Cancelado",
  Pending: "Pendiente",
  Submitted: "Entrega registrada",
  Approved: "Aprobado y pagado",
  AutoReleased: "Liberado tras plazo",
  Disputed: "En disputa",
  Resolved: "Resuelto por árbitro",
  Refunded: "Reembolsado",
};

export default function LiveChainDealCard({
  initialDealId = 1,
  allowSelector = true,
  compact = false,
}: LiveChainDealCardProps) {
  const { lang } = useLanguage();
  const [dealId, setDealId] = useState(initialDealId);
  const [data, setData] = useState<LiveDealQueryResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDeal = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/chain/deal/${id}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error || "Error consultando Soroban RPC.");
        return;
      }
      setData(json as LiveDealQueryResult);
    } catch {
      setError(
        lang === "es"
          ? "No se pudo conectar con Soroban Testnet RPC en este momento. Puedes revisar la copia histórica abajo."
          : "Could not reach Soroban Testnet RPC right now. You can inspect the historical copy below."
      );
    } finally {
      setLoading(false);
    }
  }, [lang]);

  useEffect(() => {
    setDealId(initialDealId);
  }, [initialDealId]);

  useEffect(() => {
    void loadDeal(dealId);
  }, [dealId, loadDeal]);

  const dealIds = Array.from(
    { length: Math.max(2, Math.min(data?.dealCount ?? 2, 10)) },
    (_, i) => i + 1
  );

  return (
    <div className="vault-card rounded-3xl border-vault-success/35 p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-vault-success/40 bg-vault-success/10 px-3 py-1 font-mono text-[11px] font-bold text-vault-success">
            <Radio className="h-3.5 w-3.5" />
            <span>
              {lang === "es"
                ? "Estado en el contrato ahora · Soroban RPC en vivo"
                : "Live on-chain contract state · Soroban RPC"}
            </span>
          </div>
          <h2 className={`mt-2.5 font-display font-extrabold text-vault-text ${compact ? "text-lg" : "text-xl sm:text-2xl"}`}>
            {lang === "es"
              ? `Lectura en vivo de AegisCore · Deal #${dealId}`
              : `Live read from AegisCore · Deal #${dealId}`}
          </h2>
          <p className="mt-1 text-xs text-vault-muted">
            {data ? (
              <>
                {lang === "es" ? "Consultado en vivo vía" : "Queried live via"}{" "}
                <span className="font-mono">get_deal({dealId})</span> · Ledger #
                {data.latestLedger.toLocaleString("en-US")} ·{" "}
                {new Date(data.checkedAt).toLocaleTimeString(
                  lang === "es" ? "es-LA" : "en-US",
                  { hour: "2-digit", minute: "2-digit", second: "2-digit" }
                )}{" "}
                · {data.dealCount}{" "}
                {lang === "es" ? "acuerdos totales en contrato" : "total deals in contract"}
              </>
            ) : loading ? (
              lang === "es"
                ? "Simulando lectura get_deal() en soroban-testnet.stellar.org…"
                : "Running read-only get_deal() on soroban-testnet.stellar.org…"
            ) : (
              lang === "es"
                ? "Lectura directa sin cartera mediante simulateTransaction."
                : "Direct walletless read via simulateTransaction."
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allowSelector && (
            <div className="flex flex-wrap items-center gap-1 rounded-xl border border-vault-border bg-vault-elevated/60 p-1">
              {dealIds.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setDealId(id)}
                  className={`min-h-[32px] rounded-lg px-2.5 font-mono text-xs font-bold transition ${
                    dealId === id
                      ? "bg-vault-text text-vault-bg"
                      : "text-vault-muted hover:text-vault-text"
                  }`}
                >
                  #{id}
                </button>
              ))}
            </div>
          )}

          <VaultButton
            variant="secondary"
            size="sm"
            loading={loading}
            onClick={() => void loadDeal(dealId)}
            icon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            {lang === "es" ? "Actualizar" : "Refresh"}
          </VaultButton>

          {data && (
            <a
              href={data.contractExplorerUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-vault-cyan/35 bg-vault-cyan/10 px-3 text-xs font-semibold text-vault-cyan hover:bg-vault-cyan/20"
            >
              <span>Stellar Expert</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-2xl border border-vault-danger/40 bg-vault-danger/10 p-3.5 text-xs text-vault-text"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-vault-danger" />
          <div>
            <div className="font-semibold text-vault-danger">{error}</div>
            <p className="mt-0.5 text-vault-muted">
              {lang === "es"
                ? "La evidencia histórica incrustada en esta página sigue disponible como referencia separada."
                : "The embedded historical evidence below remains available as a separate reference."}
            </p>
          </div>
        </div>
      )}

      {data && !error && (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-vault-border bg-vault-elevated/55 p-3.5 text-xs">
              <div className="text-vault-muted">
                {lang === "es" ? "Título en cadena" : "On-chain title"}
              </div>
              <div className="mt-1 font-semibold text-vault-text">
                {data.deal.title}
              </div>
            </div>

            <div className="rounded-2xl border border-vault-border bg-vault-elevated/55 p-3.5 text-xs">
              <div className="text-vault-muted">
                {lang === "es" ? "Estado del acuerdo" : "Deal status"}
              </div>
              <div className="mt-1 inline-flex items-center gap-1.5 font-mono font-bold text-vault-success">
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {lang === "es"
                    ? STATUS_ES[data.deal.status] || data.deal.status
                    : data.deal.status}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-vault-border bg-vault-elevated/55 p-3.5 text-xs">
              <div className="text-vault-muted">
                {lang === "es" ? "Total / Liquidado" : "Total / Settled"}
              </div>
              <div className="mt-1 font-mono font-bold tabular-nums text-vault-text">
                {data.deal.totalAmount.toLocaleString("en-US")}{" "}
                {data.deal.assetSymbol}{" "}
                <span className="text-vault-success">
                  ({data.deal.settledAmount.toLocaleString("en-US")}{" "}
                  {lang === "es" ? "pagado" : "settled"})
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-vault-border bg-vault-elevated/55 p-3.5 text-xs">
              <div className="text-vault-muted">
                {lang === "es" ? "Ventana anti-silencio" : "Auto-release window"}
              </div>
              <div className="mt-1 font-mono font-bold text-vault-cyan">
                {data.deal.autoReleaseSecs} s
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {data.deal.milestones.map((ms) => (
              <div
                key={ms.index}
                className="rounded-2xl border border-vault-border bg-vault-surface p-4 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-vault-elevated px-2.5 py-0.5 font-mono font-bold text-vault-text">
                      #{ms.index + 1}
                    </span>
                    <span className="font-semibold text-vault-text">
                      {ms.title}
                    </span>
                    <span className="rounded-full border border-vault-success/35 bg-vault-success/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-vault-success">
                      {lang === "es"
                        ? STATUS_ES[ms.status] || ms.status
                        : ms.status}
                    </span>
                    {ms.zkVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-vault-cyan/40 bg-vault-cyan/10 px-2.5 py-0.5 font-mono text-[11px] font-bold text-vault-cyan">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        zk_verified = true
                      </span>
                    )}
                  </div>
                  <span className="font-mono font-bold tabular-nums text-vault-text">
                    {ms.amount.toLocaleString("en-US")} {data.deal.assetSymbol}
                  </span>
                </div>

                {ms.deliveryNote && (
                  <p className="mt-1.5 text-vault-muted">
                    {lang === "es" ? "Nota registrada:" : "Logged note:"}{" "}
                    <span className="font-mono text-vault-text">
                      {ms.deliveryNote}
                    </span>
                    {ms.submittedAtIso && (
                      <span>
                        {" "}
                        ·{" "}
                        {new Date(ms.submittedAtIso).toLocaleString(
                          lang === "es" ? "es-LA" : "en-US"
                        )}
                      </span>
                    )}
                  </p>
                )}

                {ms.evidenceHash && (
                  <div className="mt-2.5">
                    <HashBlock
                      label={
                        lang === "es"
                          ? "evidence_hash leído en vivo del contrato"
                          : "Live on-chain evidence_hash"
                      }
                      value={ms.evidenceHash}
                      truncate={compact}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
