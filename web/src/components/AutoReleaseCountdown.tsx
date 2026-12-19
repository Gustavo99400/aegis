"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, ShieldCheck, AlertTriangle, Zap } from "lucide-react";
import { VaultButton } from "@/components/ui/Primitives";
import { useLanguage } from "@/context/LanguageContext";

interface AutoReleaseCountdownProps {
  variant: "client" | "freelancer";
  amountUsdc: number;
  currency?: string;
  deadlineIso: string;
  onApprove?: () => void;
  onDispute?: () => void;
  onSimulateAutoTrigger?: () => void;
}

/**
 * Pantalla / Componente 8: LIBERACIÓN AUTOMÁTICA
 * Reusable countdown ring + plain-language guarantee with distinct Client vs Freelancer variants.
 */
export default function AutoReleaseCountdown({
  variant,
  amountUsdc,
  currency = "USDC",
  deadlineIso,
  onApprove,
  onDispute,
  onSimulateAutoTrigger,
}: AutoReleaseCountdownProps) {
  const { lang } = useLanguage();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const targetMs = new Date(deadlineIso).getTime();
  const totalWindowMs = 5 * 24 * 3600 * 1000;
  const remainingMs = Math.max(0, targetMs - now);

  const days = Math.floor(remainingMs / (24 * 3600 * 1000));
  const hours = Math.floor((remainingMs % (24 * 3600 * 1000)) / (3600 * 1000));
  const mins = Math.floor((remainingMs % (3600 * 1000)) / 60000);
  const secs = Math.floor((remainingMs % 60000) / 1000);

  const progress = Math.min(1, Math.max(0.08, remainingMs / totalWindowMs));
  const r = 30;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - progress);

  const formattedDate = new Date(deadlineIso).toLocaleDateString(
    lang === "es" ? "es-LA" : "en-US",
    { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }
  );

  const isClient = variant === "client";
  const ringColor = isClient ? "#F5B84B" : "#22D3EE";

  return (
    <div
      className={`rounded-3xl border p-5 ${
        isClient
          ? "border-[#F5B84B]/35 bg-[#F5B84B]/[0.07]"
          : "border-[#22D3EE]/35 bg-[#22D3EE]/[0.06]"
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* Countdown Ring */}
        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
          <svg width="80" height="80" viewBox="0 0 76 76" className="-rotate-90">
            <circle
              cx="38"
              cy="38"
              r={r}
              fill="none"
              stroke="currentColor"
              className="text-vault-muted/20"
              strokeWidth="6"
            />
            <circle
              cx="38"
              cy="38"
              r={r}
              fill="none"
              stroke={ringColor}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-xs font-bold tabular-nums text-vault-text">
              {days}d {hours}h
            </span>
            <span className="font-mono text-[10px] tabular-nums text-vault-muted">
              {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
            </span>
          </div>
        </div>

        {/* Plain-Language Copy */}
        <div className="flex-1">
          <div className="flex items-center gap-2 text-xs font-semibold">
            {isClient ? (
              <span className="inline-flex items-center gap-1.5 text-[#F5B84B]">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                {lang === "es"
                  ? "Ventana de revisión activa"
                  : "Client review window active"}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[#22D3EE]">
                <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                {lang === "es"
                  ? "Tu pago está protegido automáticamente salvo reclamo"
                  : "Your payout is automatically protected unless disputed"}
              </span>
            )}
          </div>

          <p className="mt-1.5 text-sm font-medium leading-relaxed text-vault-text">
            {lang === "es" ? (
              <>
                Si no hay respuesta, se liberarán{" "}
                <strong className="font-mono text-vault-text">
                  ${amountUsdc.toLocaleString("en-US")} {currency}
                </strong>{" "}
                {isClient ? "al profesional el " : "a tu cuenta el "}
                <span className="underline decoration-vault-border underline-offset-4">
                  {formattedDate}
                </span>
                .
              </>
            ) : (
              <>
                If there is no response,{" "}
                <strong className="font-mono text-vault-text">
                  ${amountUsdc.toLocaleString("en-US")} {currency}
                </strong>{" "}
                will automatically release{" "}
                {isClient ? "to the professional on " : "to your account on "}
                <span className="underline decoration-vault-border underline-offset-4">
                  {formattedDate}
                </span>
                .
              </>
            )}
          </p>
        </div>
      </div>

      {/* Role-Specific Actions */}
      {isClient && (onApprove || onDispute) && (
        <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-vault-border pt-4">
          {onApprove && (
            <VaultButton
              variant="success"
              size="sm"
              onClick={onApprove}
              icon={<CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />}
            >
              {lang === "es"
                ? `Aprobar y liberar $${amountUsdc.toLocaleString("en-US")}`
                : `Approve & release $${amountUsdc.toLocaleString("en-US")}`}
            </VaultButton>
          )}
          {onDispute && (
            <VaultButton
              variant="danger"
              size="sm"
              onClick={onDispute}
              icon={<AlertTriangle className="h-4 w-4" strokeWidth={1.75} />}
            >
              {lang === "es" ? "Pedir cambios / pausar" : "Request changes / pause"}
            </VaultButton>
          )}
        </div>
      )}

      {!isClient && onSimulateAutoTrigger && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-vault-border pt-3.5 text-xs text-vault-muted">
          <span>
            {lang === "es"
              ? "Iniciador tras vencimiento: tu cuenta (o un relayer autorizado) envía claim_auto_release y el contrato valida la fecha del ledger."
              : "Post-deadline initiator: your account (or an authorized relayer) sends claim_auto_release and the contract checks the ledger timestamp."}
          </span>
          <button
            type="button"
            onClick={onSimulateAutoTrigger}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3 py-1.5 font-semibold text-[#22D3EE] transition hover:bg-[#22D3EE]/20"
          >
            <Zap className="h-3.5 w-3.5" strokeWidth={1.75} />
            {lang === "es"
              ? "Solicitar liberación tras plazo (claim_auto_release)"
              : "Request post-deadline release (claim_auto_release)"}
          </button>
        </div>
      )}
    </div>
  );
}
