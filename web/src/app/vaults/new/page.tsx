"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Reorder, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  GripVertical,
  Plus,
  Trash2,
  Lock,
  CheckCircle2,
  ShieldCheck,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import { useAuth } from "@/context/AuthContext";
import { ROLE_DEFINITIONS } from "@/lib/auth";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { VaultButton } from "@/components/ui/Primitives";
import VaultRing from "@/components/VaultRing";

interface DraftMilestone {
  id: string;
  title: string;
  description: string;
  amountUsdc: number;
  dueDate: string;
}

const COLORS = ["var(--vault-primary)", "var(--vault-cyan)", "var(--vault-amber)", "var(--vault-text)", "var(--vault-muted)"];

/**
 * Pantalla 4: CREAR BÓVEDA (Wizard de 4 pasos con barra de progreso + animación de cierre de cerradura)
 */
function CreateVaultWizardContent() {
  const router = useRouter();
  const { user } = useAuth();
  const { createVault } = useMockVaults();
  const { lang, t } = useLanguage();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Role is locked to authenticated user role (Client deposits funds; Freelancer sends proposal)
  const role: "client" | "freelancer" =
    user?.role === "client" ? "client" : "freelancer";
  const roleDef = ROLE_DEFINITIONS[role];
  const [title, setTitle] = useState(
    "Identidad Visual y App Web — Estudio Lima"
  );
  const [inviteMode, setInviteMode] = useState<"email" | "address">("email");
  const [counterpartyName, setCounterpartyName] = useState("Camila Paredes");
  const [counterpartyContact, setCounterpartyContact] = useState(
    "camila@estudiolima.pe"
  );
  const [currency, setCurrency] = useState<"USDC" | "XLM" | "EURC">("USDC");

  // Step 2: Hitos arrastrables (2 entregas x $250 = $500 USDC)
  const [milestones, setMilestones] = useState<DraftMilestone[]>([
    {
      id: "dm-1",
      title: "Entrega 1 · Identidad Visual y Wireframes",
      description: "Sistema gráfico principal y pantallas base listas para revisión.",
      amountUsdc: 250,
      dueDate: "2026-12-22",
    },
    {
      id: "dm-2",
      title: "Entrega 2 · Prototipo Interactivo y Handoff",
      description: "Prototipo responsive y archivos finales listos para desarrollo.",
      amountUsdc: 250,
      dueDate: "2026-12-27",
    },
  ]);

  // Step 3: Reglas (supports 60-second short test mode per Slide 7!)
  const [autoReleaseDays, setAutoReleaseDays] = useState(5);
  const [shortTestWindow, setShortTestWindow] = useState(false);
  const [requireHashProof, setRequireHashProof] = useState(true);
  const [disputePolicy, setDisputePolicy] = useState<
    "split_mediation" | "neutral_panel"
  >("split_mediation");

  // Step 4: Funding lock animation state
  const [fundingPhase, setFundingPhase] = useState<
    "review" | "signing" | "locked"
  >("review");

  const totalAmount = milestones.reduce(
    (acc, m) => acc + (Number(m.amountUsdc) > 0 ? Number(m.amountUsdc) : 0),
    0
  );
  const aegisFee = Number((totalAmount * 0.005).toFixed(2));
  const legacyFee = Math.round(totalAmount * 0.08);

  const addMilestone = () => {
    setMilestones((prev) => [
      ...prev,
      {
        id: `dm-${Date.now()}`,
        title:
          lang === "es"
            ? `Hito ${prev.length + 1} · Entrega adicional`
            : `Milestone ${prev.length + 1} · Deliverable`,
        description: "",
        amountUsdc: 800,
        dueDate: "2026-12-28",
      },
    ]);
  };

  const moveMilestone = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= milestones.length) return;
    const copy = [...milestones];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setMilestones(copy);
  };

  const handleFundAndLock = () => {
    setFundingPhase("signing");
    setTimeout(() => {
      setFundingPhase("locked");
      const created = createVault({
        role,
        title: title.trim() || "Proyecto Global Aegis",
        counterpartyName,
        counterpartyContact,
        currency,
        autoReleaseDays,
        requireHashProof,
        disputePolicy,
        milestones: milestones.map((m) => ({
          title: m.title,
          description: m.description,
          amountUsdc: Number(m.amountUsdc) || 100,
          dueDate: m.dueDate,
        })),
      });
      setTimeout(() => {
        router.push(`/vaults/${created.id}`);
      }, 1450);
    }, 1100);
  };

  const stepLabels =
    lang === "es"
      ? ["1. Participantes", "2. Entregas", "3. Protección", "4. Depositar"]
      : ["1. People", "2. Deliveries", "3. Protection", "4. Deposit"];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {/* Progress Bar Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-semibold text-vault-muted">
          {stepLabels.map((lbl, idx) => {
            const num = (idx + 1) as 1 | 2 | 3 | 4;
            const active = step >= num;
            return (
              <button
                key={lbl}
                type="button"
                disabled={fundingPhase !== "review"}
                onClick={() => setStep(num)}
                className={`min-h-[36px] transition ${
                  active ? "text-vault-cyan font-bold" : "text-vault-muted"
                }`}
              >
                {lbl}
              </button>
            );
          })}
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-vault-elevated">
          <motion.div
            animate={{ width: `${(step / 4) * 100}%` }}
            transition={{ duration: 0.25 }}
            className="h-full rounded-full bg-vault-text"
          />
        </div>
      </div>

      {/* ====================================================================
          PASO 1: PARTES Y MONEDA
          ==================================================================== */}
      {step === 1 && (
        <div className="vault-card rounded-3xl p-6 sm:p-8">
          <h1 className="font-display text-2xl font-extrabold text-vault-text">
            {lang === "es"
              ? "¿Quiénes participan en este acuerdo?"
              : "Who is participating in this agreement?"}
          </h1>
          <p className="mt-1 text-sm text-vault-muted">
            {lang === "es"
              ? "Elige si vas a pagar o a cobrar e invita a la otra persona con su correo electrónico."
              : "Choose whether you are paying or getting paid, and invite the other person by email."}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-vault-border bg-vault-elevated/60 px-4 py-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-vault-muted">
                {lang === "es" ? "Creando como:" : "Creating as:"}
              </span>
              <span
                className={`rounded-full border px-2.5 py-0.5 font-semibold ${roleDef.badgeClasses}`}
              >
                {lang === "es" ? roleDef.labelEs : roleDef.labelEn}
              </span>
            </div>
            <span className="text-vault-muted">
              {role === "client"
                ? lang === "es"
                  ? "Depositarás los fondos en la bóveda"
                  : "You will deposit funds into the vault"
                : lang === "es"
                ? "Generarás una propuesta para que tu cliente la fondee"
                : "You will generate a proposal for your client to fund"}
            </span>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-vault-text">
                {lang === "es" ? "Nombre del proyecto" : "Project title"}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="min-h-[46px] w-full rounded-2xl border border-vault-border bg-vault-elevated px-4 text-sm text-vault-text"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-vault-text">
                  {lang === "es"
                    ? "Nombre de la otra persona"
                    : "Other person's name"}
                </label>
                <input
                  type="text"
                  value={counterpartyName}
                  onChange={(e) => setCounterpartyName(e.target.value)}
                  className="min-h-[46px] w-full rounded-2xl border border-vault-border bg-vault-elevated px-4 text-sm text-vault-text"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-vault-text">
                  {lang === "es"
                    ? "Moneda del acuerdo"
                    : "Agreement currency"}
                </label>
                <select
                  value={currency}
                  onChange={(e) =>
                    setCurrency(e.target.value as "USDC" | "XLM" | "EURC")
                  }
                  className="min-h-[46px] w-full rounded-2xl border border-vault-border bg-vault-elevated px-4 text-sm font-semibold text-vault-text"
                >
                  <option value="USDC">USDC · Dólares digitales (1 a 1 con USD)</option>
                  <option value="EURC">EURC · Euros digitales</option>
                  <option value="XLM">XLM · Moneda Stellar</option>
                </select>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-vault-text">
                  {inviteMode === "email"
                    ? lang === "es"
                      ? "Correo de invitación"
                      : "Invitation email"
                    : lang === "es"
                    ? "Código directo de cuenta"
                    : "Direct account ID"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (inviteMode === "email") {
                      setInviteMode("address");
                      setCounterpartyContact(
                        "GD4VALERIAMENDOZAANDESPAYBOGOTACLIENTSTELLARVAULT441C"
                      );
                    } else {
                      setInviteMode("email");
                      setCounterpartyContact("camila@estudioaustral.cl");
                    }
                  }}
                  className="font-semibold text-vault-cyan underline"
                >
                  {inviteMode === "email"
                    ? lang === "es"
                      ? "Tengo su código de cuenta"
                      : "I have their account ID"
                    : lang === "es"
                    ? "Prefiero invitar por correo"
                    : "Invite via email instead"}
                </button>
              </div>
              <input
                type="text"
                value={counterpartyContact}
                onChange={(e) => setCounterpartyContact(e.target.value)}
                className="min-h-[46px] w-full rounded-2xl border border-vault-border bg-vault-elevated px-4 font-mono text-xs text-vault-text"
              />
            </div>
          </div>

          <div className="mt-8 flex justify-end">
            <VaultButton
              variant="primary"
              onClick={() => setStep(2)}
              icon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
            >
              {t.common.continue}
            </VaultButton>
          </div>
        </div>
      )}

      {/* ====================================================================
          PASO 2: HITOS ARRASTRABLES + BARRA DE REPARTO EN TIEMPO REAL
          ==================================================================== */}
      {step === 2 && (
        <div className="vault-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-vault-text">
                {lang === "es"
                  ? "Divide el pago en entregas claras"
                  : "Split the payment into clear deliveries"}
              </h1>
              <p className="mt-1 text-xs text-vault-muted">
                {lang === "es"
                  ? "El dinero se irá liberando entrega por entrega conforme avance el trabajo."
                  : "Money releases delivery by delivery as work progresses."}
              </p>
            </div>
            <VaultButton
              variant="secondary"
              size="sm"
              onClick={addMilestone}
              icon={<Plus className="h-4 w-4" strokeWidth={1.75} />}
            >
              {lang === "es" ? "Añadir entrega" : "Add delivery"}
            </VaultButton>
          </div>

          {/* Live Proportional Distribution Bar */}
          <div className="mt-6 rounded-2xl border border-vault-border bg-vault-elevated/60 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-vault-muted">
                {lang === "es" ? "Reparto del total" : "Total allocation"}
              </span>
              <span className="font-mono text-xl font-bold tabular-nums text-vault-text">
                ${totalAmount.toLocaleString("en-US")} {currency}
              </span>
            </div>
            <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-full bg-vault-bg p-0.5">
              {milestones.map((m, idx) => {
                const pct =
                  totalAmount > 0 ? (m.amountUsdc / totalAmount) * 100 : 50;
                return (
                  <div
                    key={m.id}
                    style={{
                      width: `${pct}%`,
                      backgroundColor: COLORS[idx % COLORS.length],
                    }}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-[width] duration-300 ease-out-strong"
                  />
                );
              })}
            </div>
          </div>

          {/* Draggable / Keyboard-Reorderable Milestone List */}
          <Reorder.Group
            axis="y"
            values={milestones}
            onReorder={setMilestones}
            className="mt-5 space-y-3"
          >
            {milestones.map((m, idx) => (
              <Reorder.Item
                key={m.id}
                value={m}
                className="rounded-2xl border border-vault-border bg-vault-elevated/45 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GripVertical
                      className="h-4 w-4 cursor-grab text-vault-muted"
                      strokeWidth={1.5}
                    />
                    <span
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold text-vault-on-accent"
                    >
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-vault-muted">
                      {totalAmount > 0
                        ? `${Math.round((m.amountUsdc / totalAmount) * 100)}%`
                        : "0%"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveMilestone(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Subir hito"
                      className="rounded-lg p-1.5 text-vault-muted hover:text-vault-text disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveMilestone(idx, 1)}
                      disabled={idx === milestones.length - 1}
                      aria-label="Bajar hito"
                      className="rounded-lg p-1.5 text-vault-muted hover:text-vault-text disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={milestones.length <= 1}
                      onClick={() =>
                        setMilestones(milestones.filter((x) => x.id !== m.id))
                      }
                      aria-label="Eliminar hito"
                      className="rounded-lg p-1.5 text-vault-muted hover:text-vault-danger disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={m.title}
                    onChange={(e) => {
                      const next = [...milestones];
                      next[idx] = { ...m, title: e.target.value };
                      setMilestones(next);
                    }}
                    placeholder="Título del hito"
                    className="min-h-[44px] rounded-xl border border-vault-border bg-vault-surface px-3 text-sm text-vault-text sm:col-span-2"
                  />
                  <div className="relative">
                    <input
                      type="number"
                      min={1}
                      value={m.amountUsdc}
                      onChange={(e) => {
                        const next = [...milestones];
                        next[idx] = {
                          ...m,
                          amountUsdc: Number(e.target.value),
                        };
                        setMilestones(next);
                      }}
                      className="min-h-[44px] w-full rounded-xl border border-vault-border bg-vault-surface px-3 pr-14 text-right font-mono text-sm font-bold text-vault-text"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 font-mono text-xs text-vault-muted">
                      {currency}
                    </span>
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    type="text"
                    value={m.description}
                    onChange={(e) => {
                      const next = [...milestones];
                      next[idx] = { ...m, description: e.target.value };
                      setMilestones(next);
                    }}
                    placeholder={
                      lang === "es"
                        ? "Entregable esperado..."
                        : "Expected deliverable..."
                    }
                    className="min-h-[42px] rounded-xl border border-vault-border bg-vault-surface px-3 text-xs text-vault-text sm:col-span-2"
                  />
                  <input
                    type="date"
                    value={m.dueDate}
                    onChange={(e) => {
                      const next = [...milestones];
                      next[idx] = { ...m, dueDate: e.target.value };
                      setMilestones(next);
                    }}
                    className="min-h-[42px] rounded-xl border border-vault-border bg-vault-surface px-3 font-mono text-xs text-vault-text"
                  />
                </div>
              </Reorder.Item>
            ))}
          </Reorder.Group>

          <div className="mt-8 flex justify-between">
            <VaultButton
              variant="secondary"
              onClick={() => setStep(1)}
              icon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
            >
              {t.common.back}
            </VaultButton>
            <VaultButton
              variant="primary"
              onClick={() => setStep(3)}
              icon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
            >
              {t.common.continue}
            </VaultButton>
          </div>
        </div>
      )}

      {/* ====================================================================
          PASO 3: REGLAS Y LIBERACIÓN AUTOMÁTICA CON LÍNEA DE TIEMPO
          ==================================================================== */}
      {step === 3 && (
        <div className="vault-card rounded-3xl p-6 sm:p-8">
          <h1 className="font-display text-2xl font-extrabold text-vault-text">
            {lang === "es"
              ? "Plazo de revisión"
              : "Review window"}
          </h1>
          <p className="mt-1 text-sm text-vault-muted">
            {lang === "es"
              ? "Evita el silencio indefinido definiendo cuánto tiempo tiene el cliente para revisar cada entrega."
              : "Prevent indefinite silence by setting how long the client has to review each delivery."}
          </p>

          <div className="mt-6">
            <label className="mb-2 block text-xs font-semibold text-vault-text">
              {lang === "es"
                ? "Plazo de respuesta antes de habilitar solicitud de liberación:"
                : "Review window before post-deadline release can be requested:"}
            </label>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <button
                type="button"
                onClick={() => {
                  setShortTestWindow(true);
                  setAutoReleaseDays(1);
                }}
                className={`min-h-[48px] rounded-2xl border px-2 font-display text-xs font-extrabold transition ${
                  shortTestWindow
                    ? "border-vault-success bg-vault-success/15 text-vault-success"
                    : "border-vault-border bg-vault-elevated/40 text-vault-muted"
                }`}
              >
                {lang === "es" ? "60 seg (Testnet)" : "60 sec (Testnet)"}
              </button>
              {[3, 5, 7, 14].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setShortTestWindow(false);
                    setAutoReleaseDays(d);
                  }}
                  className={`min-h-[48px] rounded-2xl border font-display text-sm font-extrabold transition ${
                    !shortTestWindow && autoReleaseDays === d
                      ? "border-vault-cyan bg-vault-cyan/15 text-vault-cyan"
                      : "border-vault-border bg-vault-elevated/40 text-vault-muted"
                  }`}
                >
                  {d} {lang === "es" ? "días" : "days"}
                </button>
              ))}
            </div>
          </div>

          {/* Visual Timeline Preview + Identifiable Initiator Explanation (Slide 7) */}
          <div className="mt-5 rounded-2xl border border-vault-border bg-vault-elevated/60 p-4 text-xs">
            <div className="font-semibold text-vault-text">
              {lang === "es"
                ? "Cómo funciona el vencimiento del plazo:"
                : "How post-deadline release works:"}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-vault-surface p-2.5">
                <div className="font-mono text-[10px] text-vault-cyan">
                  {shortTestWindow ? "0 s" : "DÍA 0"}
                </div>
                <div className="mt-0.5 font-semibold text-vault-text">
                  {lang === "es" ? "Huella registrada" : "Proof logged"}
                </div>
              </div>
              <div className="rounded-xl bg-vault-surface p-2.5">
                <div className="font-mono text-[10px] text-vault-amber">
                  {shortTestWindow ? "1 – 60 s" : `DÍAS 1 – ${autoReleaseDays}`}
                </div>
                <div className="mt-0.5 font-semibold text-vault-text">
                  {lang === "es" ? "Revisión cliente" : "Client review"}
                </div>
              </div>
              <div className="rounded-xl bg-vault-surface p-2.5">
                <div className="font-mono text-[10px] text-vault-success">
                  {shortTestWindow ? "> 60 s" : `DÍA ${autoReleaseDays}`}
                </div>
                <div className="mt-0.5 font-semibold text-vault-text">
                  {lang === "es" ? "Tx claim_auto_release" : "claim_auto_release tx"}
                </div>
              </div>
            </div>
            <p className="mt-3 leading-relaxed text-vault-muted">
              {lang === "es"
                ? "Iniciador identificable: al vencer el plazo sin disputa, la cuenta del profesional (o un servicio relayer autorizado) envía la transacción claim_auto_release y el contrato Soroban valida el reloj del ledger antes de pagar."
                : "Identifiable initiator: once the deadline expires without dispute, the freelancer's account (or an authorized relayer) submits claim_auto_release and the Soroban contract verifies the ledger timestamp before payout."}
            </p>
          </div>

          {/* Require SHA-256 Toggle & Dispute Policy */}
          <div className="mt-5 space-y-3">
            <label className="flex min-h-[54px] cursor-pointer items-center justify-between rounded-2xl border border-vault-border bg-vault-elevated/45 px-4 py-3">
              <div>
                <div className="text-sm font-semibold text-vault-text">
                  {lang === "es"
                    ? "Pedir comprobante digital del archivo en cada entrega"
                    : "Require a digital file receipt on every delivery"}
                </div>
                <div className="text-xs text-vault-muted">
                  {t.common.fileNeverLeaves}
                </div>
              </div>
              <input
                type="checkbox"
                checked={requireHashProof}
                onChange={(e) => setRequireHashProof(e.target.checked)}
                className="h-5 w-5 rounded accent-vault-primary"
              />
            </label>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-vault-text">
                {lang === "es" ? "Política de resolución" : "Dispute policy"}
              </label>
              <select
                value={disputePolicy}
                onChange={(e) =>
                  setDisputePolicy(
                    e.target.value as "split_mediation" | "neutral_panel"
                  )
                }
                className="min-h-[46px] w-full rounded-2xl border border-vault-border bg-vault-elevated px-4 text-sm text-vault-text"
              >
                <option value="split_mediation">
                  {lang === "es"
                    ? "Acuerdo de reparto porcentual directo (72h) + Mediación neutral"
                    : "Direct percentage split proposal (72h) + Neutral mediation"}
                </option>
                <option value="neutral_panel">
                  {lang === "es"
                    ? "Árbitro técnico neutral designado"
                    : "Designated technical arbiter"}
                </option>
              </select>
            </div>
          </div>

          <div className="mt-8 flex justify-between">
            <VaultButton
              variant="secondary"
              onClick={() => setStep(2)}
              icon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
            >
              {t.common.back}
            </VaultButton>
            <VaultButton
              variant="primary"
              onClick={() => setStep(4)}
              icon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
            >
              {t.common.continue}
            </VaultButton>
          </div>
        </div>
      )}

      {/* ====================================================================
          PASO 4: REVISIÓN, CHECKLIST DE CONFIANZA Y ANIMACIÓN DE CERRADURA
          ==================================================================== */}
      {step === 4 && (
        <div className="vault-card rounded-3xl p-6 sm:p-8">
          {fundingPhase === "review" && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-extrabold text-vault-text">
                    {lang === "es"
                      ? "Confirma y deposita en la bóveda"
                      : "Confirm & deposit into vault"}
                  </h1>
                  <p className="mt-1 text-sm text-vault-muted">{title}</p>
                </div>
                <VaultRing
                  size={84}
                  strokeWidth={8}
                  centerLabel={`${milestones.length}`}
                  centerSublabel="hitos"
                  segments={milestones.map((m) => ({
                    id: m.id,
                    label: m.title,
                    amountUsdc: m.amountUsdc,
                    state: "in_vault",
                  }))}
                />
              </div>

              {/* Fee & Settlement Breakdown */}
              <div className="mt-6 space-y-2.5 rounded-2xl border border-vault-border bg-vault-elevated/60 p-5 text-sm">
                <div className="flex justify-between">
                  <span className="text-vault-muted">
                    {lang === "es"
                      ? `Total protegido (${milestones.length} hitos)`
                      : `Total protected (${milestones.length} milestones)`}
                  </span>
                  <span className="font-mono font-bold text-vault-text">
                    ${totalAmount.toLocaleString("en-US")} {currency}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-vault-muted">
                    {lang === "es"
                      ? "Tarifa propuesta del protocolo (0,5% al liberar)"
                      : "Proposed protocol fee (0.5% on release)"}
                  </span>
                  <span className="font-mono text-vault-success">
                    ${aegisFee} {currency}{" "}
                    <span className="text-xs text-vault-muted line-through">
                      (ref. 8%: ${legacyFee})
                    </span>
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-vault-muted">
                    {lang === "es"
                      ? "Tarifa de red Stellar / conversión bancaria"
                      : "Stellar network / external off-ramp"}
                  </span>
                  <span className="text-xs text-vault-muted">
                    {lang === "es"
                      ? "Separadas (red ~0,00001 XLM; retiro según proveedor)"
                      : "Separate (network ~0.00001 XLM; bank off-ramp external)"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-vault-muted">
                    {lang === "es"
                      ? "Tiempo observado en Testnet"
                      : "Observed finality on Testnet"}
                  </span>
                  <span className="font-mono text-vault-cyan">
                    {lang === "es"
                      ? "~4,85 s (sujeto a condiciones de red)"
                      : "~4.85 s (network-dependent)"}
                  </span>
                </div>
              </div>

              {/* Trust Checklist */}
              <div className="mt-5 space-y-2 rounded-2xl border border-vault-success/30 bg-vault-success/[0.06] p-4 text-xs text-vault-text">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2
                    className="h-4 w-4 text-vault-success"
                    strokeWidth={1.75}
                  />
                  <span>{t.common.smartContractProtected}</span>
                </div>
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2
                    className="h-4 w-4 text-vault-success"
                    strokeWidth={1.75}
                  />
                  <span>
                    {lang === "es"
                      ? `Si no hay respuesta en ${autoReleaseDays} días, podrás cobrar la entrega.`
                      : `With no response in ${autoReleaseDays} days, you can claim the milestone.`}
                  </span>
                </div>
              </div>

              <div className="mt-8 flex justify-between">
                <VaultButton
                  variant="secondary"
                  onClick={() => setStep(3)}
                  icon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
                >
                  {t.common.back}
                </VaultButton>
                <VaultButton
                  variant="primary"
                  size="lg"
                  onClick={handleFundAndLock}
                  icon={<Lock className="h-4 w-4" strokeWidth={1.75} />}
                >
                  {lang === "es"
                    ? `Depositar y proteger ($${totalAmount.toLocaleString("en-US")} ${currency})`
                    : `Deposit & protect ($${totalAmount.toLocaleString("en-US")} ${currency})`}
                </VaultButton>
              </div>
            </>
          )}

          {/* Animated Vault Lock Closing Sequence */}
          {fundingPhase !== "review" && (
            <div className="py-12 text-center">
              <div className="mx-auto flex h-28 w-28 items-center justify-center">
                <svg width="110" height="110" viewBox="0 0 110 110" fill="none">
                  <circle
                    cx="55"
                    cy="55"
                    r="48"
                    stroke={fundingPhase === "locked" ? "var(--vault-amber)" : "var(--vault-primary)"}
                    strokeWidth="3"
                    strokeDasharray={fundingPhase === "locked" ? "none" : "6 6"}
                  />
                  {/* Animated Lock Shackle Closing */}
                  <motion.path
                    d="M41 50V40C41 32.268 47.268 26 55 26C62.732 26 69 32.268 69 40V50"
                    stroke="var(--vault-amber)"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    initial={{ y: -9 }}
                    animate={{ y: fundingPhase === "locked" ? 0 : -7 }}
                    transition={{ duration: 0.35, ease: "easeOut" }}
                  />
                  <rect
                    x="35"
                    y="49"
                    width="40"
                    height="30"
                    rx="7"
                    fill="var(--vault-elevated)"
                    stroke="var(--vault-amber)"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="55"
                    cy="64"
                    r="4"
                    fill={fundingPhase === "locked" ? "var(--vault-success)" : "var(--vault-cyan)"}
                  />
                </svg>
              </div>

              <h2 className="mt-4 font-display text-2xl font-extrabold text-vault-text">
                {fundingPhase === "signing"
                  ? lang === "es"
                    ? "Confirmando tu autorización..."
                    : "Confirming your authorization..."
                  : lang === "es"
                  ? "¡Listo! El dinero ya está resguardado en la bóveda."
                  : "Vault locked! Your funds are safely safeguarded."}
              </h2>
              <p className="mt-1.5 text-xs text-vault-muted">
                {fundingPhase === "locked" && (
                  <span className="inline-flex items-center gap-1.5 text-vault-success">
                    <ShieldCheck className="h-4 w-4" />
                    {lang === "es"
                      ? "Abriendo detalle de tu nueva bóveda..."
                      : "Opening your new vault detail..."}
                  </span>
                )}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function CreateVaultWizardPage() {
  return (
    <AuthGuard allowedRoles={["client", "freelancer"]}>
      <CreateVaultWizardContent />
    </AuthGuard>
  );
}
