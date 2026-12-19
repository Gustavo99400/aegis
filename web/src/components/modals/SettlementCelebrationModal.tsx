"use client";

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
import { useLanguage } from "@/context/LanguageContext";
import VaultRing from "@/components/VaultRing";
import { VaultButton } from "@/components/ui/Primitives";
import { IconReceiptCheck } from "@/components/brand/AegisIcons";

/**
 * Pantalla 10: LIQUIDACIÓN EXITOSA (Momento de deleite ~4.8 s)
 * Live counter 0.0 -> 4.8 s, VaultRing lighting up emerald, subtle orbital star particles,
 * and downloadable/printable Official Settlement Receipt.
 */
export default function SettlementCelebrationModal() {
  const { celebrationReceipt, setCelebrationReceipt } = useMockVaults();
  const { lang } = useLanguage();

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
    const receiptHtml = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Recibo ${celebrationReceipt.id}</title>
<style>body{font-family:system-ui,sans-serif;background:#05070F;color:#EAF0FF;padding:40px}
.box{max-width:580px;margin:0 auto;border:1px solid #22D3EE44;border-radius:20px;padding:32px;background:#0B1020}
.mono{font-family:monospace;font-size:12px;color:#93A0C2;word-break:break-all}
.amt{font-size:32px;font-weight:700;color:#34D399;margin:12px 0}</style></head>
<body><div class="box">
<div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
<svg width="38" height="38" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M32 5L53 13.5V30.5C53 44.4 44.1 54.6 32 59C19.9 54.6 11 44.4 11 30.5V13.5L32 5Z" fill="#0B1020" stroke="#22D3EE" stroke-width="3"/><path d="M32 19L20.5 45.5H25.8L32 30.8L38.2 45.5H43.5L32 19Z" fill="#22D3EE"/><path d="M19.5 36.5C23.5 39.3 27.6 40.6 32 40.6C36.4 40.6 40.5 39.3 44.5 36.5" stroke="#34D399" stroke-width="2.6" stroke-linecap="round"/><path d="M32 12.8L33.7 16.8L37.7 18.5L33.7 20.2L32 24.2L30.3 20.2L26.3 18.5L30.3 16.8L32 12.8Z" fill="#F5B84B"/></svg>
<h2 style="margin:0">AEGIS · Comprobante Oficial de Pago</h2>
</div>
<p>${celebrationReceipt.vaultTitle} — ${celebrationReceipt.milestoneTitle}</p>
<div class="amt">$${celebrationReceipt.amountUsdc.toLocaleString("en-US")} ${celebrationReceipt.currency}</div>
<p>Comisión protocolo (0,5%): $${celebrationReceipt.feeUsdc} · Neto recibido: $${netAmount} ${celebrationReceipt.currency}</p>
<p>Tiempo de liquidación: ${celebrationReceipt.settlementSeconds} segundos · Ledger #${celebrationReceipt.ledgerNumber}</p>
<p class="mono">Desde Bóveda: ${celebrationReceipt.fromAddress}</p>
<p class="mono">Hacia Wallet: ${celebrationReceipt.toAddress}</p>
<p class="mono">Tx Hash: ${celebrationReceipt.txHash}</p>
${celebrationReceipt.sha256Proof ? `<p class="mono">Prueba SHA-256: ${celebrationReceipt.sha256Proof}</p>` : ""}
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
              {["#34D399", "#22D3EE", "#5B6CFF", "#F5B84B", "#34D399"].map(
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
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#34D399]/35 bg-[#34D399]/10 px-4 py-1.5 font-mono text-xs font-bold text-[#34D399]">
              {done ? (
                <>
                  <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                  <span>
                    {lang === "es"
                      ? `Pago confirmado (${String(
                          celebrationReceipt.settlementSeconds
                        ).replace(".", ",")} s observados · sujeto a red)`
                      : `Payment confirmed (${celebrationReceipt.settlementSeconds} s observed · network-dependent)`}
                  </span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 animate-pulse" />
                  <span>
                    {lang === "es"
                      ? "Enviando tu dinero desde la bóveda a tu cuenta..."
                      : "Sending your money from the vault to your account..."}
                  </span>
                </>
              )}
            </div>

            <div className="mt-3 font-display text-3xl font-bold tabular-nums text-vault-text">
              ${celebrationReceipt.amountUsdc.toLocaleString("en-US")}{" "}
              <span className="text-lg text-[#34D399]">
                {celebrationReceipt.currency}
              </span>
            </div>
            <p className="mt-1 text-xs text-vault-muted">
              {celebrationReceipt.vaultTitle} ·{" "}
              {celebrationReceipt.milestoneTitle}
            </p>
          </div>

          {/* Official Printable / Downloadable Receipt Card */}
          <div className="mt-6 rounded-2xl border border-vault-border bg-vault-elevated/65 p-4 text-xs">
            <div className="flex items-center justify-between border-b border-vault-border pb-2.5">
              <span className="flex items-center gap-2 font-display font-bold text-vault-text">
                <IconReceiptCheck size={20} />
                {lang === "es"
                  ? "Recibo Oficial de Pago"
                  : "Official Payment Receipt"}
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
                  ${celebrationReceipt.feeUsdc.toFixed(2)}{" "}
                  {celebrationReceipt.currency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-vault-muted">
                  {lang === "es" ? "Neto acreditado" : "Net credited"}
                </span>
                <span className="font-bold text-[#34D399]">
                  ${netAmount} {celebrationReceipt.currency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-vault-muted">
                  {lang === "es" ? "Registro oficial" : "Official record"}
                </span>
                <span className="text-[#22D3EE]">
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
