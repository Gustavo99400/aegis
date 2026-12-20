"use client";

import { moneySign } from "@/lib/money";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Download,
  Printer,
  Sparkles,
  X,
} from "lucide-react";
import { useMockVaults } from "@/context/MockVaultContext";
import { WORDMARK } from "@/components/brand/AegisLogo";
import { useLanguage } from "@/context/LanguageContext";
import VaultRing from "@/components/VaultRing";
import { VaultButton } from "@/components/ui/Primitives";
import { IconReceiptCheck } from "@/components/brand/AegisIcons";
import { escapeHtml } from "@/lib/downloads";
import { useEscapeKey } from "@/lib/useEscapeKey";

/**
 * Pantalla 10: LIQUIDACIÓN EXITOSA (Momento de deleite ~4.8 s)
 * Live counter 0.0 -> 4.8 s, VaultRing lighting up emerald, subtle orbital star particles,
 * and downloadable/printable Official Settlement Receipt.
 */
export default function SettlementCelebrationModal() {
  const { celebrationReceipt, setCelebrationReceipt } = useMockVaults();
  const { lang } = useLanguage();
  useEscapeKey(!!celebrationReceipt, () => setCelebrationReceipt(null));

  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!celebrationReceipt) return;
    setElapsed(0);
    setDone(false);

    const target = celebrationReceipt.settlementSeconds || 4.8;
    const start = performance.now();
    // Run a crisp 2.2-second visual choreography representing 4.8s ledger finality so UX feels snappy & delightful
    const visualDurationMs = 2200;

    const timer = setInterval(() => {
      const ratio = Math.min(1, (performance.now() - start) / visualDurationMs);
      setElapsed(Number((ratio * target).toFixed(1)));
      if (ratio >= 1) {
        clearInterval(timer);
        setDone(true);
      }
    }, 60);

    return () => clearInterval(timer);
  }, [celebrationReceipt]);

  if (!celebrationReceipt) return null;

  const netAmount = (
    celebrationReceipt.amountUsdc - celebrationReceipt.feeUsdc
  ).toFixed(2);

  const handleDownloadReceipt = () => {
    // Standalone receipt in the "Talonario" style (Esmeralda palette, current logo).
    const wordmarkSvg = `<svg width="150" height="28" viewBox="${WORDMARK.viewBox}" aria-label="Aegis"><path fill="#0B2620" d="${WORDMARK.solid}"/><path fill="#0A7A55" d="${WORDMARK.arm}"/></svg>`;
    const safeReceipt = Object.fromEntries(Object.entries(celebrationReceipt).map(([key, value]) => [key, typeof value === "string" ? escapeHtml(value) : value])) as typeof celebrationReceipt;
    const receiptHtml = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Recibo ${safeReceipt.id}</title>
<style>body{font-family:Archivo,system-ui,sans-serif;background:#F6F6F3;color:#0B2620;padding:40px}
.box{max-width:580px;margin:0 auto;border:1px solid rgba(11,38,32,.14);border-radius:12px;padding:32px;background:#fff}
.mono{font-family:ui-monospace,monospace;font-size:12px;color:#55605C;word-break:break-all}
.amt{font-family:ui-monospace,monospace;font-size:32px;font-weight:600;color:#0A7A55;margin:12px 0}
.tag{display:inline-block;border:1px solid rgba(10,122,85,.4);background:rgba(10,122,85,.08);color:#086A4A;border-radius:999px;padding:2px 10px;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.perf{border-top:1.5px dashed rgba(11,38,32,.28);margin:18px 0}</style></head>
<body><div class="box">
<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px">${wordmarkSvg}<span class="tag">Simulación / copia histórica</span></div>
<h2 style="margin:0 0 4px;font-size:20px">Comprobante de simulación</h2>
<p style="margin:0;color:#55605C">${safeReceipt.vaultTitle} · ${safeReceipt.milestoneTitle}</p>
<div class="amt">${moneySign(safeReceipt.currency)}${safeReceipt.amountUsdc.toLocaleString("en-US")} ${safeReceipt.currency}</div>
<p>Comisión (0,5%): ${moneySign(safeReceipt.currency)}${safeReceipt.feeUsdc} ${safeReceipt.currency} · Neto recibido: ${moneySign(safeReceipt.currency)}${netAmount} ${safeReceipt.currency}</p>
<p>Referencia de tiempo (no medida en esta sesión): ${safeReceipt.settlementSeconds} s · Ledger #${safeReceipt.ledgerNumber}</p>
<p>No es un comprobante oficial ni mueve fondos. ${safeReceipt.source === "testnet_snapshot" ? "Copia histórica de evidencia Testnet." : "Operación simulada local."}</p>
<p>Comisión de red: ${safeReceipt.networkFeeXlm === undefined ? "sin transacción de red" : safeReceipt.networkFeeXlm.toFixed(7) + " XLM (histórica)"}</p>
<div class="perf"></div>
<p class="mono">Desde el contrato: ${safeReceipt.fromAddress}</p>
<p class="mono">Hacia la billetera: ${safeReceipt.toAddress}</p>
<p class="mono">Transacción: ${safeReceipt.txHash}</p>
${safeReceipt.sha256Proof ? `<p class="mono">Huella SHA-256 de la entrega: ${safeReceipt.sha256Proof}</p>` : ""}
</div></body></html>`;

    const blob = new Blob([receiptHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Recibo-Aegis-${celebrationReceipt.id}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={lang === "es" ? "Recibo de simulación" : "Simulation receipt"}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94 }}
          className="vault-card relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setCelebrationReceipt(null)}
            aria-label="Cerrar"
            className="no-print absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-2xl text-vault-muted hover:bg-vault-elevated hover:text-vault-text"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>

          {/* Subtle Stellar Confetti Particles when Done */}
          {done && (
            <div className="pointer-events-none absolute inset-x-0 top-6 flex justify-center gap-6 overflow-hidden">
              {["var(--vault-primary)", "var(--vault-cyan)", "var(--vault-amber)", "var(--vault-primary)", "var(--vault-text)"].map(
                (col, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 20, scale: 0.4 }}
                    animate={{
                      opacity: [0, 1, 0],
                      y: [-4, -36],
                      scale: [0.5, 1.1, 0.7],
                    }}
                    transition={{ duration: 1.4, delay: i * 0.08 }}
                    style={{ backgroundColor: col }}
                    className="h-2 w-2 rounded-full"
                  />
                )
              )}
            </div>
          )}

          {/* Animated VaultRing Igniting to Released */}
          <div className="flex flex-col items-center text-center">
            <VaultRing
              size={136}
              currency={celebrationReceipt.currency}
              strokeWidth={10}
              centerLabel={`${elapsed.toFixed(1)} s`}
              centerSublabel={
                done
                  ? lang === "es"
                    ? "Completado"
                    : "Completed"
                  : lang === "es"
                  ? "Enviando..."
                  : "Sending..."
              }
              segments={[
                {
                  id: "s1",
                  label: "Hito 1",
                  amountUsdc: celebrationReceipt.amountUsdc,
                  state: "released",
                },
                {
                  id: "s2",
                  label: "Actual",
                  amountUsdc: celebrationReceipt.amountUsdc,
                  state: done ? "released" : "proof_anchored",
                },
                {
                  id: "s3",
                  label: "Bóveda",
                  amountUsdc: celebrationReceipt.amountUsdc,
                  state: done ? "released" : "in_vault",
                },
              ]}
            />

            {/* Animated Traveling Amount Pill */}
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-vault-success/35 bg-vault-success/10 px-4 py-1.5 font-mono text-xs font-bold text-vault-success">
              {done ? (
                <>
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                  <span>
                    {lang === "es"
                      ? "Registro simulado / copia histórica (tiempo de referencia)"
                      : "Simulated record / historical copy (reference timing)"}
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 animate-pulse" />
                  <span>
                    {lang === "es"
                      ? "Simulando el registro del pago..."
                      : "Simulating the payment record..."}
                  </span>
                </>
              )}
            </div>

            <div className="mt-3 font-display text-3xl font-extrabold tabular-nums text-vault-text">
              {moneySign(celebrationReceipt.currency)}{celebrationReceipt.amountUsdc.toLocaleString("en-US")}{" "}
              <span className="text-lg text-vault-success">
                {celebrationReceipt.currency}
              </span>
            </div>
            <p className="mt-1 text-xs text-vault-muted">
              {celebrationReceipt.vaultTitle} ·{" "}
              {celebrationReceipt.milestoneTitle}
            </p>
          </div>

          <p className="mt-4 text-xs text-vault-muted">{celebrationReceipt.source === "testnet_snapshot" ? (lang === "es" ? "Copia histórica de Testnet. No es una nueva transacción." : "Historical Testnet copy. Not a new transaction.") : (lang === "es" ? "Simulación local. No se movieron fondos ni se verificó una transacción." : "Local simulation. No funds moved and no transaction was verified.")}</p>
          <p className="mt-2 text-xs text-vault-muted">{lang === "es" ? "Red:" : "Network:"} {celebrationReceipt.networkFeeXlm === undefined ? (lang === "es" ? "sin transacción de red" : "no network transaction") : `${celebrationReceipt.networkFeeXlm.toFixed(7)} XLM (${lang === "es" ? "histórica" : "historical"})`}</p>
          {/* Official Printable / Downloadable Receipt Card */}
          <div className="mt-6 rounded-2xl border border-vault-border bg-vault-elevated/65 p-4 text-xs">
            <div className="flex items-center justify-between border-b border-vault-border pb-2.5">
              <span className="flex items-center gap-2 font-display font-extrabold text-vault-text">
                <IconReceiptCheck size={20} />
                {lang === "es"
                  ? "Recibo de simulación"
                  : "Simulation Receipt"}
              </span>
              <span className="font-mono text-vault-muted">
                {celebrationReceipt.id}
              </span>
            </div>

            <div className="mt-3 space-y-2 font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-vault-muted">
                  {lang === "es"
                    ? "Tarifa propuesta (0,5% · red aparte)"
                    : "Proposed fee (0.5% · network separate)"}
                </span>
                <span className="text-vault-text">
                  {moneySign(celebrationReceipt.currency)}{celebrationReceipt.feeUsdc.toFixed(2)}{" "}
                  {celebrationReceipt.currency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-vault-muted">
                  {lang === "es" ? "Neto acreditado" : "Net credited"}
                </span>
                <span className="font-bold text-vault-success">
                  {moneySign(celebrationReceipt.currency)}{netAmount} {celebrationReceipt.currency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-vault-muted">
                  {lang === "es" ? "Registro de ejemplo" : "Sample record"}
                </span>
                <span className="text-vault-cyan">
                  #{celebrationReceipt.ledgerNumber.toLocaleString("en-US")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-vault-muted">
                  {lang === "es" ? "Cuenta destino" : "Recipient account"}
                </span>
                <span className="text-vault-text">
                  {celebrationReceipt.toAddress.slice(0, 8)}...
                  {celebrationReceipt.toAddress.slice(-6)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-vault-muted">
                  {lang === "es" ? "Código de operación" : "Operation ID"}
                </span>
                <span className="text-vault-text">
                  {celebrationReceipt.txHash.slice(0, 10)}...
                  {celebrationReceipt.txHash.slice(-8)}
                </span>
              </div>
            </div>
          </div>

          <div className="no-print mt-6 flex flex-wrap justify-end gap-2.5">
            <VaultButton
              variant="secondary"
              size="sm"
              onClick={() => window.print()}
              icon={<Printer className="h-4 w-4" strokeWidth={1.5} />}
            >
              {lang === "es" ? "Imprimir / PDF" : "Print / PDF"}
            </VaultButton>
            <VaultButton
              variant="secondary"
              size="sm"
              onClick={handleDownloadReceipt}
              icon={<Download className="h-4 w-4" strokeWidth={1.5} />}
            >
              {lang === "es" ? "Descargar recibo" : "Download receipt"}
            </VaultButton>
            <VaultButton
              variant="primary"
              size="sm"
              onClick={() => setCelebrationReceipt(null)}
            >
              {lang === "es" ? "Listo" : "Done"}
            </VaultButton>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
