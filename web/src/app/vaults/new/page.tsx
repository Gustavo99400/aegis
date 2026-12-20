"use client";
import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/auth/AuthGuard";
import { useAuth } from "@/context/AuthContext";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatMoney } from "@/lib/money";
import { Icono, Pinza } from "@/components/brand/Iconos";
import "@/components/panel/panel.css";

type Draft = { id: number; title: string; description: string; amountUsdc: number; dueDate: string };
function CreateContent() {
  const router = useRouter(), { user } = useAuth();
  const { createVault } = useMockVaults();
  const { lang } = useLanguage(); const es = lang === "es";
  const role = user?.role === "client" ? "client" : "freelancer";
  const [step, setStep] = useState(1), [error, setError] = useState("");
  const [busy, setBusy] = useState(false), started = useRef(false), nextId = useRef(3);
  const [title, setTitle] = useState("Identidad visual y app web — Estudio Lima");
  const [name, setName] = useState(role === "client" ? "Camila Paredes" : "Cliente de ejemplo");
  const [contact, setContact] = useState(role === "client" ? "camila@estudiolima.pe" : "cliente@example.com");
  const [contactMode, setContactMode] = useState("email");
  const [currency, setCurrency] = useState<"USDC" | "XLM" | "EURC">("USDC");
  const [seconds, setSeconds] = useState(5 * 86400);
  const [milestones, setMilestones] = useState<Draft[]>([
    { id: 1, title: "Identidad visual y wireframes", description: "Sistema gráfico y pantallas para revisión.", amountUsdc: 250, dueDate: "2026-12-22" },
    { id: 2, title: "Prototipo y archivos finales", description: "Prototipo adaptable y archivos de entrega.", amountUsdc: 250, dueDate: "2026-12-27" },
  ]);
  const total = milestones.reduce((n, m) => n + (Number.isFinite(m.amountUsdc) && m.amountUsdc > 0 ? m.amountUsdc : 0), 0);
  const fee = milestones.reduce((n, m) => n + Number((Math.max(0, m.amountUsdc || 0) * .005).toFixed(2)), 0);
  function validation() {
    if (!title.trim() || !name.trim() || !contact.trim()) return es ? "Completa el proyecto, la otra persona y su contacto." : "Complete the project, other person and contact.";
    if (contactMode === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) return es ? "Escribe un correo válido." : "Enter a valid email address.";
    if (!milestones.length || milestones.some(m => !m.title.trim() || !m.dueDate || !Number.isFinite(m.amountUsdc) || m.amountUsdc <= 0)) return es ? "Cada entrega necesita título, fecha e importe mayor que cero." : "Every delivery needs a title, date and amount greater than zero.";
    return "";
  }
  function go(n: number) { const issue = n > step ? validation() : ""; setError(issue); if (!issue) setStep(n); }
  function update(id: number, patch: Partial<Draft>) { setMilestones(prev => prev.map(m => m.id === id ? { ...m, ...patch } : m)); }
  function move(i: number, direction: number) {
    const target = i + direction; if (target < 0 || target >= milestones.length) return;
    const copy = [...milestones]; [copy[i], copy[target]] = [copy[target], copy[i]]; setMilestones(copy);
  }
  function submit(e: React.FormEvent) {
    e.preventDefault(); if (started.current) return;
    const issue = validation(); setError(issue); if (issue) return;
    if (step < 4) { setStep(step + 1); return; }
    started.current = true; setBusy(true);
    try {
      const created = createVault({ role, title: title.trim(), counterpartyName: name.trim(), counterpartyContact: contact.trim(), currency,
        autoReleaseDays: seconds / 86400, autoReleaseSeconds: seconds, requireHashProof: true, disputePolicy: "neutral_panel",
        milestones: milestones.map(m => ({ title: m.title.trim(), description: m.description, amountUsdc: m.amountUsdc, dueDate: m.dueDate })) });
      router.push(`/vaults/${created.id}`);
    } catch (err) { started.current = false; setBusy(false); setError(err instanceof Error ? err.message : (es ? "No se pudo crear. Tus datos siguen aquí; vuelve a intentarlo." : "Could not create. Your data is still here; try again.")); }
  }
  const labels = es ? ["Participantes", "Entregas", "Revisión", "Confirmar"] : ["People", "Deliveries", "Review", "Confirm"];
  return <div className="producto p-page"><header className="p-head"><div><h1>{es ? "Crear un acuerdo" : "Create an agreement"}</h1><p>{es ? "Define las entregas y cuándo se paga cada una." : "Define the deliveries and when each is paid."}</p></div></header>
    <nav className="p-steps" aria-label={es ? "Pasos del acuerdo" : "Agreement steps"}>{labels.map((label, i) => <button type="button" key={label} disabled={busy} aria-current={step === i + 1 ? "step" : undefined} onClick={() => go(i + 1)}><span>{i + 1}</span>{label}</button>)}</nav>
    <div className="p-layout"><form className="p-form" onSubmit={submit} noValidate>
      {error && <p id="create-error" role="alert" className="p-error">{error}</p>}
      {step === 1 && <><h2>{es ? "Quiénes participan" : "Who is involved"}</h2><p className="suave">{es ? `Creas como ${role === "client" ? "cliente" : "profesional"}. Los datos iniciales son un ejemplo.` : `Creating as ${role === "client" ? "client" : "professional"}. The initial values are examples.`}</p><div className="p-fields">
        <label className="full" htmlFor="project-title">{es ? "Nombre del proyecto" : "Project name"}<input id="project-title" aria-invalid={!!error && !title.trim()} aria-describedby={error ? "create-error" : undefined} value={title} onChange={e => setTitle(e.target.value)} autoComplete="off" required /></label>
        <label htmlFor="counterparty-name">{es ? "Nombre de la otra persona" : "Other person's name"}<input id="counterparty-name" aria-invalid={!!error && !name.trim()} aria-describedby={error ? "create-error" : undefined} value={name} onChange={e => setName(e.target.value)} required /></label>
        <label htmlFor="agreement-currency">{es ? "Moneda" : "Currency"}<select id="agreement-currency" value={currency} onChange={e => setCurrency(e.target.value as typeof currency)}><option>USDC</option><option>XLM</option><option>EURC</option></select></label>
        <label htmlFor="contact-mode">{es ? "Tipo de contacto" : "Contact type"}<select id="contact-mode" value={contactMode} onChange={e => setContactMode(e.target.value)}><option value="email">{es ? "Correo" : "Email"}</option><option value="address">{es ? "Cuenta" : "Account"}</option></select></label>
        <label htmlFor="counterparty-contact">{contactMode === "email" ? (es ? "Correo de contacto" : "Contact email") : (es ? "Código de cuenta" : "Account ID")}<input id="counterparty-contact" aria-invalid={!!error && (!contact.trim() || (contactMode === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)))} aria-describedby={error ? "create-error" : undefined} type={contactMode === "email" ? "email" : "text"} value={contact} onChange={e => setContact(e.target.value)} required /></label>
      </div><p className="p-note">{es ? "No se envía una invitación: este acuerdo se guarda en tu navegador." : "No invitation is sent: this agreement is saved in your browser."}</p></>}
      {step === 2 && <><div className="p-head"><h2>{es ? "Una entrega, un pago" : "One delivery, one payment"}</h2><button className="p-button secondary" type="button" onClick={() => setMilestones(prev => [...prev, { id: nextId.current++, title: "", description: "", amountUsdc: 0, dueDate: "" }])}>{es ? "Añadir entrega" : "Add delivery"}</button></div>
        {milestones.map((m, i) => <section className="p-section p-form" key={m.id} aria-label={`${es ? "Entrega" : "Delivery"} ${i + 1}`}><div className="p-milestone-head"><h3>{es ? "Entrega" : "Delivery"} {i + 1}</h3><div className="p-actions"><button type="button" className="p-icon-button" disabled={i === 0} aria-label={`${es ? "Subir entrega" : "Move delivery up"} ${i + 1}`} onClick={() => move(i, -1)}>↑</button><button type="button" className="p-icon-button" disabled={i === milestones.length - 1} aria-label={`${es ? "Bajar entrega" : "Move delivery down"} ${i + 1}`} onClick={() => move(i, 1)}>↓</button><button type="button" className="p-icon-button" disabled={milestones.length === 1} aria-label={`${es ? "Eliminar entrega" : "Remove delivery"} ${i + 1}`} onClick={() => setMilestones(prev => prev.filter(x => x.id !== m.id))}>×</button></div></div><div className="p-fields">
          <label className="full">{es ? "Título" : "Title"}<input value={m.title} aria-invalid={!!error && !m.title.trim()} onChange={e => update(m.id, { title: e.target.value })} required /></label>
          <label>{es ? "Importe" : "Amount"} ({currency})<input type="number" min="0.0000001" step="0.0000001" value={Number.isNaN(m.amountUsdc) ? "" : m.amountUsdc} aria-invalid={!Number.isFinite(m.amountUsdc) || m.amountUsdc <= 0} onChange={e => update(m.id, { amountUsdc: e.target.valueAsNumber })} required /></label>
          <label>{es ? "Fecha de entrega" : "Due date"}<input type="date" value={m.dueDate} aria-invalid={!!error && !m.dueDate} onChange={e => update(m.id, { dueDate: e.target.value })} required /></label>
          <label className="full">{es ? "Qué se entrega" : "What is delivered"}<input value={m.description} onChange={e => update(m.id, { description: e.target.value })} /></label>
        </div></section>)}</>}
      {step === 3 && <><h2>{es ? "Cuánto tiempo hay para revisar" : "How long the review takes"}</h2><p>{es ? "El plazo comienza al registrar la entrega. Una disputa pausa el cobro." : "The window starts when a delivery is logged. A dispute pauses claiming."}</p><label>{es ? "Plazo de revisión" : "Review window"}<select value={seconds} onChange={e => setSeconds(Number(e.target.value))}><option value={60}>{es ? "60 segundos" : "60 seconds"}</option>{[3, 5, 7, 14].map(n => <option key={n} value={n * 86400}>{n} {es ? "días" : "days"}</option>)}</select></label><div className="p-notice"><Icono nombre="reloj" /><h3>{es ? "Al vencer, el profesional pide el cobro" : "After expiry, the professional requests payment"}</h3><p>{es ? "Si no hay aprobación ni disputa, se habilita el botón de cobrar. El dinero no se libera solo." : "If there is no approval or dispute, the claim button becomes available. Payment does not happen on its own."}</p></div><p className="p-note">{es ? "Cada entrega registra una huella de archivo. Solo el árbitro designado resuelve las disputas." : "Each delivery records a file fingerprint. Only the designated arbiter settles disputes."}</p></>}
      {step === 4 && <><h2>{es ? "Revisa antes de crear" : "Review before creating"}</h2><dl className="p-facts"><div><dt>{es ? "Proyecto" : "Project"}</dt><dd>{title}</dd></div><div><dt>{es ? "Otra persona" : "Other person"}</dt><dd>{name}<br />{contact}</dd></div><div><dt>{es ? "Revisión" : "Review"}</dt><dd>{seconds === 60 ? (es ? "60 segundos" : "60 seconds") : `${seconds / 86400} ${es ? "días" : "days"}`}</dd></div></dl><ul className="p-list">{milestones.map((m, i) => <li key={m.id} className="p-row"><span>{i + 1}. {m.title}<br /><span className="suave">{m.dueDate}</span></span><strong>{formatMoney(m.amountUsdc, currency, lang)}</strong></li>)}</ul><div className="p-notice"><p>{es ? "Simulación local. El depósito se da por hecho; no se solicita una firma ni se mueve dinero real." : "Local simulation. Funding is assumed; no signature is requested and no real money moves."}</p></div></>}
      <div className="p-actions end">{step > 1 && <button type="button" className="p-button secondary" disabled={busy} onClick={() => go(step - 1)}>{es ? "Atrás" : "Back"}</button>}<button type="submit" className="p-button" disabled={busy} aria-busy={busy}>{busy ? (es ? "Creando…" : "Creating…") : step === 4 ? (es ? "Crear acuerdo" : "Create agreement") : (es ? `Ir a ${labels[step].toLowerCase()}` : `Go to ${labels[step].toLowerCase()}`)}</button></div>
    </form>
    <aside className="p-side"><Pinza size={40} /><h2>{es ? "Resumen del acuerdo" : "Agreement summary"}</h2><p className="p-total">{formatMoney(total, currency, lang)}</p><dl><div><dt>{es ? "Entregas" : "Deliveries"}</dt><dd>{milestones.length}</dd></div><div><dt>{es ? "Comisión (0,5 %)" : "Fee (0.5%)"}</dt><dd>{formatMoney(fee, currency, lang)}</dd></div><div><dt>{es ? "Neto del profesional" : "Professional net"}</dt><dd>{formatMoney(total - fee, currency, lang)}</dd></div></dl><hr /><p>{es ? "La comisión se descuenta de cada pago al profesional. Reembolsos: 0 %." : "The fee is deducted from each payment to the professional. Refunds: 0%."}</p><p className="p-note" style={{ marginTop: 12 }}>{es ? "Sin transacción de red. Las comisiones de Stellar y retiro van aparte cuando se usa la red." : "No network transaction. Stellar and withdrawal fees are separate when using the network."}</p></aside>
    </div></div>;
}
export default function CreateVaultPage() { return <AuthGuard allowedRoles={["client", "freelancer"]}><CreateContent /></AuthGuard>; }
