"use client";

import { moneySign } from "@/lib/money";
import React, { useRef, useState } from "react";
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
  ExternalLink,
  AlertTriangle,
  Wallet,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import { useAuth } from "@/context/AuthContext";
import { ROLE_DEFINITIONS } from "@/lib/auth";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { HashBlock, VaultButton } from "@/components/ui/Primitives";
import NetworkFees from "@/components/NetworkFees";
import VaultRing from "@/components/VaultRing";
import LiveChainDealCard from "@/components/LiveChainDealCard";
import {
  fundDealOnTestnetWithFreighter,
  type FreighterFundPhase,
  type FreighterFundResult,
} from "@/lib/freighter-testnet";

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
  const { createVault, pushToast } = useMockVaults();
  const { lang, t } = useLanguage();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Role is locked to authenticated user role (Client deposits funds; Freelancer sends proposal)
  const role: "client" | "freelancer" =
    user?.role === "client" ? "client" : "freelancer";
  const roleDef = ROLE_DEFINITIONS[role];
  // The sample counterparty is always the other side of the agreement.
  const sampleEmail = role === "client" ? "camila@estudiolima.pe" : "cliente@example.com";

  // Step 1: Partes (Aligned with Slide 9: 500 USDC, 2 deliveries, Peruvian designer + client)
  const [title, setTitle] = useState(
    "Identidad Visual y App Web — Estudio Lima"
  );
  const [inviteMode, setInviteMode] = useState<"email" | "address">("email");
  const [counterpartyName, setCounterpartyName] = useState(
    role === "client" ? "Camila Paredes" : "Cliente de ejemplo"
  );
  const [counterpartyContact, setCounterpartyContact] = useState(sampleEmail);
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
  const requireHashProof = true;
  const disputePolicy = "neutral_panel";

  // Step 4: Funding lock animation state (local simulation)
  const [fundingPhase, setFundingPhase] = useState<
    "review" | "signing" | "locked"
  >("review");

  // Step 4: Real Stellar Testnet funding via Freighter (Fase 1b)
  const [testnetTotalXlm, setTestnetTotalXlm] = useState<number>(2);
  const [freighterBusy, setFreighterBusy] = useState(false);
  const [freighterPhase, setFreighterPhase] =
    useState<FreighterFundPhase | null>(null);
  const [freighterError, setFreighterError] = useState<string | null>(null);
  const [freighterResult, setFreighterResult] =
    useState<FreighterFundResult | null>(null);

  const handleFundOnTestnetFreighter = async () => {
    if (freighterBusy || !validAmounts) return;
    setFreighterError(null);
    setFreighterBusy(true);
    try {
      const safeTotal =
        Number.isFinite(testnetTotalXlm) && testnetTotalXlm >= 0.2
          ? testnetTotalXlm
          : 2;
      const weightSum = milestones.reduce(
        (acc, m) => acc + Math.max(0.01, Number(m.amountUsdc) || 0),
        0
      );
      const scaledMilestones = milestones.map((m) => {
        const share = Math.max(0.01, Number(m.amountUsdc) || 0) / weightSum;
        return {
          title: m.title.trim() || "Entrega",
          amountXlm: Math.max(0.1, Number((safeTotal * share).toFixed(4))),
        };
      });

      const res = await fundDealOnTestnetWithFreighter(
        {
          title: title.trim() || "Acuerdo Aegis Testnet",
          milestones: scaledMilestones,
          autoReleaseSecs: shortTestWindow ? 60 : autoReleaseDays * 86400,
          optionalProviderAddress:
            inviteMode === "address" ? counterpartyContact.trim() : undefined,
        },
        (phase) => setFreighterPhase(phase)
      );
      setFreighterResult(res);
      pushToast(
        lang === "es"
          ? `Acuerdo #${res.dealId ?? "?"} creado y fondeado en Stellar Testnet`
          : `Deal #${res.dealId ?? "?"} created & funded on Stellar Testnet`,
        "success"
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : lang === "es"
          ? "No se pudo completar la firma en Freighter."
          : "Could not complete Freighter signing.";
      setFreighterError(msg);
      pushToast(msg, "error");
    } finally {
      setFreighterBusy(false);
      setFreighterPhase(null);
    }
  };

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

  const validAmounts = milestones.length > 0 && milestones.every(m => Number.isFinite(Number(m.amountUsdc)) && Number(m.amountUsdc) > 0);
  // Set on the first click, so a second click before the next render cannot create a second agreement.
  const fundingStarted = useRef(false);
  const handleFundAndLock = () => {
    if (!validAmounts || fundingPhase !== "review" || fundingStarted.current) return;
    fundingStarted.current = true;
    // Create it now, with the current state; the waits below only pace the animation.
    let created: ReturnType<typeof createVault>;
    try {
      created = createVault({
        role,
        title: title.trim() || "Proyecto Global Aegis",
        counterpartyName,
        counterpartyContact,
        currency,
        autoReleaseDays: shortTestWindow ? 60 / 86400 : autoReleaseDays,
        autoReleaseSeconds: shortTestWindow ? 60 : autoReleaseDays * 86400,
        requireHashProof,
        disputePolicy,
        milestones: milestones.map((m) => ({
          title: m.title,
          description: m.description,
          amountUsdc: Number(m.amountUsdc),
          dueDate: m.dueDate,
        })),
      });
    } catch (err) {
      fundingStarted.current = false;
      pushToast(
        err instanceof Error
          ? err.message
          : lang === "es"
            ? "No se pudo crear el acuerdo."
            : "The agreement could not be created.",
        "error"
      );
      return;
    }
    setFundingPhase("signing");
    setTimeout(() => {
      setFundingPhase("locked");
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
      {!validAmounts && <p role="alert" className="mb-4 text-sm text-vault-danger">{lang === "es" ? "Cada entrega necesita un importe mayor que cero." : "Every delivery needs an amount greater than zero."}</p>}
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
                onClick={() => { if (num < 3 || validAmounts) setStep(num); }}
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
              ? "Tu papel sale de la cuenta con la que entraste. Identifica a la otra persona. Es una simulación: no se envía ninguna invitación."
              : "Your side comes from the account you signed in with. Identify the other person. This is a simulation: no invitation is sent."}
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
                  ? "Simularás el depósito en la bóveda"
                  : "You will simulate the vault deposit"
                : lang === "es"
                ? "La simulación da por hecho el depósito de tu cliente"
                : "The simulation assumes your client's deposit"}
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
                      ? "Correo de contacto"
                      : "Contact email"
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
                      setCounterpartyContact(sampleEmail);
                    }
                  }}
                  className="font-semibold text-vault-cyan underline"
                >
                  {inviteMode === "email"
                    ? lang === "es"
                      ? "Tengo su código de cuenta"
                      : "I have their account ID"
                    : lang === "es"
                    ? "Prefiero usar su correo"
                    : "Use their email instead"}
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
                {moneySign(currency)}{totalAmount.toLocaleString("en-US")} {currency}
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
                      min={0.0000001}
                      step={0.0000001}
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
              disabled={!validAmounts}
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

          <p className="mt-5 text-sm text-vault-muted">{lang === "es" ? "Cada entrega requiere una huella local. Las disputas solo las resuelve el árbitro designado de la simulación; no hay panel ni correos automáticos." : "Every delivery needs a local fingerprint. Only the simulation's designated arbiter settles disputes; there is no panel and no automatic email."}</p>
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
              disabled={!validAmounts}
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
                  currency={currency}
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

              <NetworkFees />
              {/* Fee & Settlement Breakdown */}
              <div className="mt-6 space-y-2.5 rounded-2xl border border-vault-border bg-vault-elevated/60 p-5 text-sm">
                <div className="flex justify-between">
                  <span className="text-vault-muted">
                    {lang === "es"
                      ? `Total protegido (${milestones.length} hitos)`
                      : `Total protected (${milestones.length} milestones)`}
                  </span>
                  <span className="font-mono font-bold text-vault-text">
                    {moneySign(currency)}{totalAmount.toLocaleString("en-US")} {currency}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-vault-muted">
                    {lang === "es"
                      ? "Tarifa propuesta del protocolo (0,5% al liberar)"
                      : "Proposed protocol fee (0.5% on release)"}
                  </span>
                  <span className="font-mono text-vault-success">
                    {moneySign(currency)}{aegisFee} {currency}{" "}
                    <span className="text-xs text-vault-muted line-through">
                      (ref. 8%: {moneySign(currency)}{legacyFee})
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
                      ? "Referencia testnet: depósito 1,5226423 XLM; retiro según proveedor"
                      : "Testnet reference: funding 1.5226423 XLM; bank off-ramp external"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-vault-muted">
                    {lang === "es"
                      ? "Confirmación en esta demo"
                      : "Confirmation in this demo"}
                  </span>
                  <span className="font-mono text-vault-cyan">
                    {lang === "es"
                      ? "Simulación local; sin transacción de red"
                      : "Local simulation; no network transaction"}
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
                      ? `Si no hay respuesta en ${shortTestWindow ? "60 segundos" : `${autoReleaseDays} días`}, podrás cobrar la entrega simulada.`
                      : `With no response in ${shortTestWindow ? "60 seconds" : `${autoReleaseDays} days`}, you can claim the simulated milestone.`}
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <VaultButton
                  variant="secondary"
                  onClick={() => setStep(3)}
                  disabled={freighterBusy}
                  icon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
                >
                  {t.common.back}
                </VaultButton>
                <VaultButton
                  variant="primary"
                  size="lg"
                  disabled={!validAmounts || freighterBusy}
                  onClick={handleFundAndLock}
                  icon={<Lock className="h-4 w-4" strokeWidth={1.75} />}
                >
                  {lang === "es"
                    ? `Depositar en simulación (${moneySign(currency)}${totalAmount.toLocaleString("en-US")} ${currency})`
                    : `Deposit in simulation (${moneySign(currency)}${totalAmount.toLocaleString("en-US")} ${currency})`}
                </VaultButton>
              </div>

              {/* REAL STELLAR TESTNET FUNDING SECTION (FREIGHTER) */}
              <div className="mt-8 rounded-3xl border-2 border-vault-cyan/40 bg-vault-cyan/[0.06] p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-vault-cyan/40 bg-vault-cyan/15 px-3 py-0.5 font-mono text-[11px] font-bold text-vault-cyan">
                      <Wallet className="h-3.5 w-3.5" />
                      {lang === "es"
                        ? "Transacción real en Stellar Testnet"
                        : "Real Stellar Testnet transaction"}
                    </span>
                    <h2 className="mt-2 font-display text-lg font-extrabold text-vault-text">
                      {lang === "es"
                        ? "Fondear este acuerdo en Testnet con Freighter"
                        : "Fund this agreement on Testnet with Freighter"}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-vault-muted">
                      {lang === "es"
                        ? "Llama directamente a AegisCore::create_deal(fund_now=true) en Soroban Testnet usando XLM nativo (SAC). Firma desde tu extensión Freighter en red TESTNET (sin dinero real)."
                        : "Calls AegisCore::create_deal(fund_now=true) directly on Soroban Testnet using native XLM (SAC). Sign from your Freighter extension on TESTNET (no real money)."}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <label
                      htmlFor="testnet-xlm-amount"
                      className="font-semibold text-vault-muted"
                    >
                      {lang === "es" ? "Monto Testnet:" : "Testnet amount:"}
                    </label>
                    <input
                      id="testnet-xlm-amount"
                      type="number"
                      min={0.5}
                      max={1000}
                      step={0.5}
                      value={testnetTotalXlm}
                      onChange={(e) =>
                        setTestnetTotalXlm(Number(e.target.value))
                      }
                      className="min-h-[38px] w-24 rounded-xl border border-vault-border bg-vault-surface px-2.5 text-right font-mono font-bold text-vault-text"
                    />
                    <span className="font-mono font-bold text-vault-cyan">
                      XLM
                    </span>
                  </div>
                </div>

                {freighterError && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2.5 rounded-2xl border border-vault-danger/40 bg-vault-danger/10 p-3.5 text-xs text-vault-text"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-vault-danger" />
                    <div className="space-y-1">
                      <div className="font-semibold text-vault-danger">
                        {freighterError}
                      </div>
                      <div className="flex flex-wrap gap-3 text-[11px] text-vault-muted">
                        <a
                          href="https://www.freighter.app/"
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-vault-cyan underline"
                        >
                          {lang === "es"
                            ? "Instalar Freighter"
                            : "Install Freighter"}
                        </a>
                        <a
                          href="https://laboratory.stellar.org/#account-creator?network=test"
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-vault-cyan underline"
                        >
                          {lang === "es"
                            ? "Obtener XLM gratis en Testnet (Friendbot)"
                            : "Get free Testnet XLM (Friendbot)"}
                        </a>
                      </div>
                    </div>
                  </div>
                )}

                {freighterResult ? (
                  <div className="mt-4 space-y-4 rounded-2xl border border-vault-success/45 bg-vault-surface p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-display text-base font-extrabold text-vault-success">
                        <CheckCircle2 className="h-5 w-5" />
                        <span>
                          {lang === "es"
                            ? `Acuerdo #${freighterResult.dealId ?? "?"} fondeado en Testnet (${freighterResult.totalXlm} XLM)`
                            : `Deal #${freighterResult.dealId ?? "?"} funded on Testnet (${freighterResult.totalXlm} XLM)`}
                        </span>
                      </div>
                      <a
                        href={freighterResult.explorerTxUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-vault-primary px-3 py-1.5 font-mono text-xs font-bold text-vault-on-primary hover:brightness-105"
                      >
                        <span>
                          {lang === "es"
                            ? "Ver transacción en Stellar Expert"
                            : "View tx on Stellar Expert"}
                        </span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>

                    <HashBlock
                      label="Transaction Hash (Stellar Testnet)"
                      value={freighterResult.txHash}
                    />

                    {freighterResult.dealId !== null && (
                      <LiveChainDealCard
                        initialDealId={freighterResult.dealId}
                        allowSelector={false}
                        compact
                      />
                    )}
                  </div>
                ) : (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-[11px] text-vault-muted">
                      {freighterPhase
                        ? freighterPhase === "connecting"
                          ? lang === "es"
                            ? "Conectando con Freighter…"
                            : "Connecting to Freighter…"
                          : freighterPhase === "preparing"
                          ? lang === "es"
                            ? "Simulando create_deal en Soroban Testnet…"
                            : "Simulating create_deal on Soroban Testnet…"
                          : freighterPhase === "signing"
                          ? lang === "es"
                            ? "Confirma la firma en tu ventana de Freighter…"
                            : "Approve the signature in Freighter…"
                          : freighterPhase === "submitting"
                          ? lang === "es"
                            ? "Enviando transacción a Stellar Testnet…"
                            : "Submitting transaction to Stellar Testnet…"
                          : lang === "es"
                          ? "Esperando confirmación del ledger…"
                          : "Waiting for ledger confirmation…"
                        : lang === "es"
                        ? `Se dividirá proporcionalmente en ${milestones.length} hitos · plazo ${shortTestWindow ? "60 s" : `${autoReleaseDays} días`}.`
                        : `Split proportionally across ${milestones.length} milestones · window ${shortTestWindow ? "60 s" : `${autoReleaseDays} days`}.`}
                    </p>
                    <VaultButton
                      variant="secondary"
                      size="md"
                      loading={freighterBusy}
                      disabled={!validAmounts || freighterBusy}
                      onClick={() => void handleFundOnTestnetFreighter()}
                      icon={<Wallet className="h-4 w-4" strokeWidth={1.75} />}
                    >
                      {lang === "es"
                        ? `Fondear ${testnetTotalXlm} XLM en Testnet con Freighter`
                        : `Fund ${testnetTotalXlm} XLM on Testnet with Freighter`}
                    </VaultButton>
                  </div>
                )}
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
