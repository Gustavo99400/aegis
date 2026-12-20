"use client";
import React, { useEffect, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { formatMoney } from "@/lib/money";
import { Icono } from "@/components/brand/Iconos";
interface Props {
  variant: "client" | "freelancer"; amountUsdc: number; currency?: string; deadlineIso: string;
  windowSeconds?: number; onApprove?: () => void; onDispute?: () => void; onSimulateAutoTrigger?: () => void;
}
export default function AutoReleaseCountdown({ variant, amountUsdc, currency = "USDC", deadlineIso, windowSeconds = 5 * 86400, onApprove, onDispute, onSimulateAutoTrigger }: Props) {
  const { lang } = useLanguage(); const es = lang === "es";
  const [now, setNow] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const deadline = Date.parse(deadlineIso), valid = Number.isFinite(deadline);
  const remaining = now === null || !valid ? null : Math.max(0, Math.ceil((deadline - now) / 1000));
  const days = Math.floor((remaining ?? 0) / 86400), h = Math.floor(((remaining ?? 0) % 86400) / 3600), m = Math.floor(((remaining ?? 0) % 3600) / 60), s = (remaining ?? 0) % 60;
  const percent = remaining === null || windowSeconds <= 0 ? 0 : Math.min(100, remaining / windowSeconds * 100);
  const act = (fn?: () => void) => { if (busy || !fn) return; setBusy(true); fn(); };
  return <div className="p-clock"><h3>{es ? "Plazo de revisión" : "Review window"}</h3>
    <div className="p-clock-time"><Icono nombre="reloj" /><span role="timer" aria-live="off">{remaining === null ? "—" : remaining === 0 ? (es ? "Plazo vencido" : "Window closed") : `${days ? days + "d " : ""}${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`}</span></div>
    <div className="p-timebar" role="progressbar" aria-label={es ? "Tiempo restante" : "Time remaining"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)}><div style={{ width: `${percent}%` }} /></div>
    <p className="p-note">{valid ? <time dateTime={deadlineIso}>{new Date(deadlineIso).toLocaleString(es ? "es-PE" : "en-US")}</time> : (es ? "Falta una fecha válida. No se puede solicitar el cobro." : "A valid date is missing. Claiming is unavailable.")}</p>
    <p>{variant === "client" ? (es ? "Aprueba la entrega o abre una disputa. Al vencer, el profesional puede pedir el cobro." : "Approve the delivery or open a dispute. After expiry, the professional can request payment.") : (es ? "Si el cliente no responde ni abre una disputa, podrás pedir el cobro al vencer el plazo." : "If the client neither responds nor disputes, you can request payment after the deadline.")}</p>
    {(onApprove || onSimulateAutoTrigger) && <p className="p-note">{es ? "Pago al profesional" : "Payment to professional"}: {formatMoney(amountUsdc, currency, lang)}. {es ? "Comisión 0,5 %, red aparte." : "0.5% fee, network separate."}</p>}
    <div className="p-actions">{onApprove && <button type="button" className="p-button" disabled={busy} onClick={() => act(onApprove)}>{es ? "Aprobar y pagar" : "Approve and pay"}</button>}{onSimulateAutoTrigger && <button type="button" className="p-button" disabled={busy || remaining !== 0} onClick={() => act(onSimulateAutoTrigger)}>{es ? "Cobrar tras plazo" : "Claim after deadline"}</button>}{onDispute && <button type="button" className="p-button secondary" onClick={onDispute} disabled={busy}>{es ? "Abrir disputa" : "Open dispute"}</button>}</div>
  </div>;
}
