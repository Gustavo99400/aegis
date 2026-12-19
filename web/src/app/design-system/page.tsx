"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Upload,
  WifiOff,
  Wallet,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Sun,
  Moon,
} from "lucide-react";
import VaultRing, { type RingSegmentState } from "@/components/VaultRing";
import HashIdenticon from "@/components/HashIdenticon";
import AutoReleaseCountdown from "@/components/AutoReleaseCountdown";
import {
  GeometricVaultIllustration,
  HashBlock,
  StatusChip,
  VaultButton,
  VaultSkeletonCard,
} from "@/components/ui/Primitives";
import { useMockVaults } from "@/context/MockVaultContext";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";

// "Talonario" palette, light theme (see /DESIGN.md for the dark values)
const COLOR_TOKENS = [
  { name: "Papel (fondo)", hex: "#F6F6F3" },
  { name: "Superficie", hex: "#FFFFFF" },
  { name: "Superficie hundida", hex: "#EEEEEA" },
  { name: "Tinta (texto)", hex: "#0B2620" },
  { name: "Tinta secundaria", hex: "#55605C" },
  { name: "Esmeralda (marca, acción y pagado)", hex: "#0A7A55" },
  { name: "Azul tinta (entregado / enlaces)", hex: "#1D4ED8" },
  { name: "Ocre (resguardado)", hex: "#9A5800" },
  { name: "Rojo (disputa)", hex: "#C0262D" },
];

const ALL_STATES: RingSegmentState[] = [
  "pending",
  "in_vault",
  "in_progress",
  "proof_anchored",
  "in_review",
  "released",
  "disputed",
];

/**
 * Sección 5: SISTEMA DE DISEÑO (/design-system)
 * Showcase completo e interactivo de tokens, botones, inputs, selectores, Anillo de Bóveda,
 * Huella Visual, cuenta regresiva, chips, línea de tiempo, dropzone, hash block, toasts,
 * modales, tablas, skeletons y estados del sistema.
 */
export default function DesignSystemPage() {
  const { theme, toggleTheme } = useTheme();
  const { lang } = useLanguage();
  const {
    vaults,
    transactions,
    pushToast,
    setWalletModalOpen,
    setAnchorModalTarget,
    setDisputeModalTarget,
    setCelebrationReceipt,
  } = useMockVaults();

  const [sampleAmount, setSampleAmount] = useState("2500");
  const [sampleCurrency, setSampleCurrency] = useState("USDC");
  const [sampleDays, setSampleDays] = useState(5);
  const [identiconSeed, setIdenticonSeed] = useState(
    "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
  );
  const [playgroundState, setPlaygroundState] =
    useState<RingSegmentState>("proof_anchored");

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-vault-border pb-6">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-widest text-vault-cyan">
            AEGIS · BÓVEDA ESTELAR UI KIT
          </span>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-vault-text sm:text-4xl">
            Sistema de Diseño &amp; Componentes
          </h1>
          <p className="mt-1 text-sm text-vault-muted">
            Tokens semánticos, elementos firma, accesibilidad WCAG AA (44px+ touch) y estados completos.
          </p>
        </div>

        <VaultButton
          variant="secondary"
          onClick={toggleTheme}
          icon={
            theme === "dark" ? (
              <Sun className="h-4 w-4 text-vault-amber" />
            ) : (
              <Moon className="h-4 w-4 text-vault-text" />
            )
          }
        >
          {theme === "dark" ? "Previsualizar Modo Claro" : "Previsualizar Modo Oscuro"}
        </VaultButton>
      </div>

      {/* 1. PALETA DE COLORES & TOKENS */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-extrabold text-vault-text">
          1. Tokens de Color, Espaciado (4/8 px) y Radios (16–24 px)
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {COLOR_TOKENS.map((tok) => (
            <div key={tok.hex} className="vault-card rounded-2xl p-3">
              <div
                style={{ backgroundColor: tok.hex }}
                className="h-14 w-full rounded-xl border border-white/15"
              />
              <div className="mt-2.5 text-xs font-semibold text-vault-text">
                {tok.name}
              </div>
              <div className="font-mono text-[11px] text-vault-muted">
                {tok.hex}
              </div>
            </div>
          ))}
        </div>

        {/* Typography & Spacing Scale */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="vault-card rounded-3xl p-5">
            <span className="font-mono text-xs text-vault-cyan">
              Space Grotesk · Títulos
            </span>
            <div className="mt-2 font-display text-2xl font-extrabold text-vault-text">
              El escudo programable
            </div>
          </div>
          <div className="vault-card rounded-3xl p-5">
            <span className="font-mono text-xs text-vault-cyan">
              Inter · Interfaz y Lectura
            </span>
            <p className="mt-2 font-sans text-sm text-vault-text">
              Tu dinero está protegido en la bóveda. Cero jerga sin explicación.
            </p>
          </div>
          <div className="vault-card rounded-3xl p-5">
            <span className="font-mono text-xs text-vault-cyan">
              JetBrains Mono · Hashes y Montos
            </span>
            <div className="mt-2 font-mono text-sm text-vault-text">
              $4,800.00 USDC · GA3ABE...883B
            </div>
          </div>
        </div>
      </section>

      {/* 2. ELEMENTOS FIRMA: ANILLO DE BÓVEDA & HUELLA VISUAL */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-extrabold text-vault-text">
          2. Elementos Firma: Anillo de Bóveda y Huella Visual
        </h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* VaultRing Playground */}
          <div className="vault-card flex flex-col items-center rounded-3xl p-6 text-center">
            <VaultRing
              size={168}
              strokeWidth={12}
              interactive
              centerLabel="$4,800"
              centerSublabel="USDC"
              segments={[
                { id: "p1", label: "Hito 1", amountUsdc: 1400, state: "released" },
                {
                  id: "p2",
                  label: "Hito 2 (Interactivo)",
                  amountUsdc: 1800,
                  state: playgroundState,
                },
                { id: "p3", label: "Hito 3", amountUsdc: 1600, state: "in_vault" },
                { id: "p4", label: "Hito 4", amountUsdc: 1000, state: "pending" },
              ]}
            />
            <p className="mt-3 text-xs text-vault-muted">
              Cambia el estado del Hito 2 en vivo:
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              {ALL_STATES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setPlaygroundState(st)}
                  className={`rounded-xl border px-2.5 py-1 font-mono text-[11px] transition ${
                    playgroundState === st
                      ? "border-vault-cyan bg-vault-cyan/15 text-vault-cyan"
                      : "border-vault-border text-vault-muted"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* HashIdenticon Live Generator */}
          <div className="vault-card flex flex-col justify-between rounded-3xl p-6">
            <div className="flex items-center gap-4">
              <HashIdenticon hash={identiconSeed} size={84} />
              <div>
                <h3 className="font-display text-lg font-extrabold text-vault-text">
                  Huella Visual Determinista
                </h3>
                <p className="mt-1 text-xs text-vault-muted">
                  Edita el hash debajo para comprobar cómo cualquier cambio altera la geometría al instante:
                </p>
              </div>
            </div>
            <input
              type="text"
              value={identiconSeed}
              onChange={(e) => setIdenticonSeed(e.target.value)}
              aria-label="Semilla hash SHA-256"
              className="mt-4 min-h-[46px] w-full rounded-2xl border border-vault-border bg-vault-elevated px-4 font-mono text-xs text-vault-text"
            />
            <div className="mt-3">
              <HashBlock value={identiconSeed} />
            </div>
          </div>
        </div>
      </section>

      {/* 3. BOTONES, INPUTS Y SELECTORES */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-extrabold text-vault-text">
          3. Botones (44px+ Touch Target) y Controles de Formulario
        </h2>
        <div className="vault-card space-y-6 rounded-3xl p-6">
          <div className="flex flex-wrap gap-3">
            <VaultButton variant="primary">Primario</VaultButton>
            <VaultButton variant="secondary">Secundario</VaultButton>
            <VaultButton variant="ghost">Fantasma</VaultButton>
            <VaultButton variant="danger">Peligro / Disputa</VaultButton>
            <VaultButton variant="success">Liberar Pago</VaultButton>
            <VaultButton variant="primary" loading>
              Firmando...
            </VaultButton>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Amount + Currency Selector */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-vault-muted">
                Selector de Monto
              </label>
              <div className="flex overflow-hidden rounded-2xl border border-vault-border bg-vault-elevated">
                <input
                  type="number"
                  value={sampleAmount}
                  onChange={(e) => setSampleAmount(e.target.value)}
                  className="min-h-[46px] w-full bg-transparent px-4 font-mono text-sm font-bold text-vault-text outline-none"
                />
                <select
                  value={sampleCurrency}
                  onChange={(e) => setSampleCurrency(e.target.value)}
                  aria-label="Moneda"
                  className="border-l border-vault-border bg-vault-surface px-3 font-mono text-xs font-bold text-vault-cyan"
                >
                  <option value="USDC">USDC</option>
                  <option value="EURC">EURC</option>
                  <option value="XLM">XLM</option>
                </select>
              </div>
            </div>

            {/* Time Window Selector */}
            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-vault-muted">
                Selector Visual de Tiempo (Auto-liberación)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[3, 5, 7, 14].map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSampleDays(d)}
                    className={`min-h-[46px] rounded-2xl border font-mono text-xs font-bold transition ${
                      sampleDays === d
                        ? "border-vault-cyan bg-vault-cyan/15 text-vault-cyan"
                        : "border-vault-border bg-vault-elevated text-vault-muted"
                    }`}
                  >
                    {d} días
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. CHIPS DE ESTADO (Siempre Icono + Texto) */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-extrabold text-vault-text">
          4. Chips Semánticos de Estado (Icono + Texto)
        </h2>
        <div className="vault-card flex flex-wrap gap-3 rounded-3xl p-6">
          {ALL_STATES.map((st) => (
            <StatusChip key={st} state={st} />
          ))}
        </div>
      </section>

      {/* 5. LIBERACIÓN AUTOMÁTICA (Variante Cliente vs Freelancer) */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-extrabold text-vault-text">
          5. Cuenta Regresiva de Liberación Automática (2 Variantes)
        </h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <AutoReleaseCountdown
            variant="client"
            amountUsdc={1800}
            deadlineIso={new Date(Date.now() + 54 * 3600 * 1000).toISOString()}
            onApprove={() =>
              pushToast("Aprobación simulada desde Design System", "success")
            }
            onDispute={() =>
              pushToast("Apertura de disputa simulada", "warning")
            }
          />
          <AutoReleaseCountdown
            variant="freelancer"
            amountUsdc={1800}
            deadlineIso={new Date(Date.now() + 54 * 3600 * 1000).toISOString()}
            onSimulateAutoTrigger={() =>
              setCelebrationReceipt(transactions[1] || transactions[0])
            }
          />
        </div>
      </section>

      {/* 6. MODALES, DRAWERS, TOASTS & DROPZONE */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-extrabold text-vault-text">
          6. Lanzadores de Modales, Toasts y Dropzone
        </h2>
        <div className="vault-card space-y-5 rounded-3xl p-6">
          <div className="flex flex-wrap gap-2.5">
            <VaultButton
              variant="secondary"
              size="sm"
              onClick={() => setWalletModalOpen(true)}
            >
              Abrir Modal Wallet
            </VaultButton>
            <VaultButton
              variant="secondary"
              size="sm"
              onClick={() =>
                setAnchorModalTarget({
                  vaultId: vaults[0].id,
                  milestoneId: vaults[0].milestones[2].id,
                })
              }
            >
              Abrir Modal Anclar Prueba
            </VaultButton>
            <VaultButton
              variant="secondary"
              size="sm"
              onClick={() =>
                setDisputeModalTarget({
                  vaultId: vaults[0].id,
                  milestoneId: vaults[0].milestones[1].id,
                })
              }
            >
              Abrir Modal Disputa
            </VaultButton>
            <VaultButton
              variant="success"
              size="sm"
              onClick={() =>
                setCelebrationReceipt(transactions[1] || transactions[0])
              }
              icon={<Sparkles className="h-4 w-4" />}
            >
              Probar Liquidación ~4,8 s
            </VaultButton>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-vault-border pt-4">
            <VaultButton
              variant="ghost"
              size="sm"
              onClick={() =>
                pushToast("Tu dinero está protegido en la bóveda", "success")
              }
            >
              Toast Éxito
            </VaultButton>
            <VaultButton
              variant="ghost"
              size="sm"
              onClick={() =>
                pushToast("Prueba anclada. Nadie puede alterarla.", "info")
              }
            >
              Toast Info
            </VaultButton>
            <VaultButton
              variant="ghost"
              size="sm"
              onClick={() =>
                pushToast("Quedan 24 horas en la ventana de revisión", "warning")
              }
            >
              Toast Aviso
            </VaultButton>
            <VaultButton
              variant="ghost"
              size="sm"
              onClick={() =>
                pushToast("Firma cancelada por el usuario", "error")
              }
            >
              Toast Error
            </VaultButton>
          </div>

          {/* Dropzone specimen */}
          <div className="flex min-h-[110px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-vault-border bg-vault-elevated/40 p-4 text-center text-xs text-vault-muted">
            <Upload className="h-5 w-5 text-vault-text" strokeWidth={1.5} />
            <span className="mt-1.5 font-semibold text-vault-text">
              Componente Dropzone · Cálculo SHA-256 en el navegador
            </span>
          </div>
        </div>
      </section>

      {/* 7. SKELETONS, ESTADOS VACÍOS Y ESTADOS DE RED / TRANSACCIÓN */}
      <section className="space-y-4 pb-10">
        <h2 className="font-display text-2xl font-extrabold text-vault-text">
          7. Estados de Sistema: Skeleton, Vacío, Sin Conexión y Fallo Humano
        </h2>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <VaultSkeletonCard />

          <div className="vault-card flex flex-col items-center justify-center rounded-3xl p-6 text-center">
            <GeometricVaultIllustration size={88} />
            <div className="mt-3 font-display text-base font-extrabold text-vault-text">
              Estado vacío con ilustración geométrica propia
            </div>
            <p className="mt-1 text-xs text-vault-muted">
              Cero fotos de stock · Llamado claro a una sola acción principal.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-vault-amber/35 bg-vault-amber/10 p-4 text-xs">
            <div className="flex items-center gap-2 font-bold text-vault-amber">
              <WifiOff className="h-4 w-4" />
              <span>Sin conexión / Wallet desconectada</span>
            </div>
            <p className="mt-1 text-vault-muted">
              Tus fondos siguen protegidos por contrato inteligente en la bóveda. Reconecta tu red o wallet para firmar cambios.
            </p>
          </div>

          <div className="rounded-2xl border border-vault-border-strong bg-vault-elevated p-4 text-xs">
            <div className="flex items-center gap-2 font-bold text-vault-cyan">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Transacción pendiente (~4,8 s)</span>
            </div>
            <p className="mt-1 text-vault-muted">
              Confirmando operación en el ledger de Stellar. No cierres ni vuelvas a enviar el pago.
            </p>
          </div>

          <div className="rounded-2xl border border-vault-danger/40 bg-vault-danger/10 p-4 text-xs md:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-vault-danger">
                <AlertTriangle className="h-4 w-4" />
                <span>Transacción fallida · Explicación clara</span>
              </div>
              <span className="inline-flex items-center gap-1 text-vault-success">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {lang === "es" ? "Fondos intactos" : "Funds untouched"}
              </span>
            </div>
            <p className="mt-1 text-vault-muted">
              La red tardó demasiado en confirmar tu firma y la operación se canceló por seguridad. Tu saldo en USDC sigue intacto; haz clic en Reintentar.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
