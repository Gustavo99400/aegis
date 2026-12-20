"use client";

import { moneySign } from "@/lib/money";
import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, Zap } from "lucide-react";
import { VaultButton } from "@/components/ui/Primitives";
import { useLanguage } from "@/context/LanguageContext";

interface AutoReleaseCountdownProps {
  variant: "client" | "freelancer";
  amountUsdc: number;
  currency?: string;
  deadlineIso: string;
  windowSeconds?: number;
  onApprove?: () => void;
  onDispute?: () => void;
  onSimulateAutoTrigger?: () => void;
}

/**
 * Review window countdown (payer and payee variants). When it expires the payee can
 * claim the milestone (claim_auto_release); the copy never says money moves by itself.
 */
export default function AutoReleaseCountdown({
  variant,
  amountUsdc,
  currency = "USDC",
  windowSeconds = 5 * 86400,
  deadlineIso,
  onApprove,
  onDispute,
  onSimulateAutoTrigger,
}: AutoReleaseCountdownProps) {
  const { lang } = useLanguage();
  // The clock only starts in the browser: rendering it on the server too gave a different
  // time (and deadline) than the client, which broke hydration. Until then a dash shows.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const ready = now !== null;
  const targetMs = new Date(deadlineIso).getTime();
  const totalWindowMs = windowSeconds * 1000;
  const remainingMs = ready ? Math.max(0, targetMs - now) : 0;

  const days = Math.floor(remainingMs / (24 * 3600 * 1000));
  const hours = Math.floor((remainingMs % (24 * 3600 * 1000)) / (3600 * 1000));
  const mins = Math.floor((remainingMs % (3600 * 1000)) / 60000);
  const secs = Math.floor((remainingMs % 60000) / 1000);

  // Share of the review window still left (drawn as a bar, not a ring)
  const remainingShare = Math.min(1, Math.max(0, remainingMs / totalWindowMs));

  const formattedDate = ready
    ? new Date(deadlineIso).toLocaleDateString(lang === "es" ? "es-419" : "en-US", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "…";

  const isClient = variant === "client";
  const amount = `${moneySign(currency)}${amountUsdc.toLocaleString("en-US")} ${currency}`;

  // Accurate to the contract: when the window expires the payee CLAIMS the payment
  // (claim_auto_release); nothing moves on its own.
  return (
    <div className="vault-card rounded-3xl">
      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-[minmax(0,15rem)_1fr] sm:gap-8 sm:p-6">
        <div>
          <p className="text-xs font-medium text-vault-muted">
            {isClient
              ? lang === "es" ? "Tu plazo para revisar" : "Your review window"
              : lang === "es" ? "Plazo de revisión del cliente" : "Client review window"}
          </p>
          <p className="mt-1 font-mono text-[28px] font-medium leading-none tabular-nums text-vault-text">
            {ready ? (
              <>
                {days}d {String(hours).padStart(2, "0")}h{" "}
                <span className="text-vault-muted">
                  {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
                </span>
              </>
            ) : (
              <span className="text-vault-muted">–d ––h ––:––</span>
            )}
          </p>
          <div
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-vault-elevated"
            role="progressbar"
            aria-label={lang === "es" ? "Tiempo restante del plazo" : "Time left in the window"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(remainingShare * 100)}
          >
            <div
              className={`h-full rounded-full ${isClient ? "bg-vault-amber" : "bg-vault-cyan"}`}
              style={{ width: `${remainingShare * 100}%` }}
            />
          </div>
        </div>

        <p className="self-center text-[15px] leading-relaxed text-vault-text">
          {isClient ? (
            lang === "es" ? (
              <>
                Tienes hasta el <span className="font-medium">{formattedDate}</span> para aprobar la entrega o abrir una disputa. Después, quien cobra puede reclamar{" "}
                <strong className="font-mono font-medium">{amount}</strong> sin tu aprobación.
              </>
            ) : (
              <>
                You have until <span className="font-medium">{formattedDate}</span> to approve the delivery or open a dispute. After that, the payee can claim{" "}
                <strong className="font-mono font-medium">{amount}</strong> without your approval.
              </>
            )
          ) : lang === "es" ? (
            <>
              Si el cliente no aprueba ni abre una disputa antes del <span className="font-medium">{formattedDate}</span>, podrás cobrar{" "}
              <strong className="font-mono font-medium">{amount}</strong> sin esperar su respuesta.
            </>
          ) : (
            <>
              If the client neither approves nor disputes before <span className="font-medium">{formattedDate}</span>, you can claim{" "}
              <strong className="font-mono font-medium">{amount}</strong> without waiting for them.
            </>
          )}
        </p>
      </div>

      {/* Role-Specific Actions */}
      {isClient && (onApprove || onDispute) && (
        <div className="flex flex-wrap items-center gap-2.5 border-t border-vault-border px-5 py-4 sm:px-6">
          {onApprove && (
            <VaultButton
              variant="success"
              size="sm"
              onClick={onApprove}
              icon={<CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />}
            >
              {lang === "es"
                ? `Aprobar y pagar ${amountUsdc.toLocaleString("en-US")}`
                : `Approve and pay ${amountUsdc.toLocaleString("en-US")}`}
            </VaultButton>
          )}
          {onDispute && (
            <VaultButton
              variant="danger"
              size="sm"
              onClick={onDispute}
              icon={<AlertTriangle className="h-4 w-4" strokeWidth={1.75} />}
            >
              {lang === "es" ? "Abrir una disputa" : "Open a dispute"}
            </VaultButton>
          )}
        </div>
      )}

      {!isClient && onSimulateAutoTrigger && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-vault-border px-5 py-4 text-xs text-vault-muted sm:px-6">
          <span>
            {lang === "es"
              ? "Iniciador tras vencimiento: tu cuenta (o un relayer autorizado) envía claim_auto_release y el contrato valida la fecha del ledger. La simulación respeta el vencimiento."
              : "Post-deadline initiator: your account (or an authorized relayer) sends claim_auto_release and the contract checks the ledger timestamp. The simulation respects the deadline."}
          </span>
          <button
            type="button"
            disabled={!ready || !Number.isFinite(targetMs) || remainingMs > 0}
            onClick={onSimulateAutoTrigger}
            className="vault-press inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-vault-text px-3.5 text-sm font-semibold text-vault-bg hover:bg-vault-text/85 disabled:cursor-not-allowed disabled:opacity-50"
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
