"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Lock,
  Upload,
  ChevronDown,
  Sparkles,
  FileSearch,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useMockVaults } from "@/context/MockVaultContext";
import AegisLogo from "@/components/brand/AegisLogo";
import {
  IconBadge,
  IconVaultLock,
  IconFileSeal,
  IconAutoTimer,
  IconInstantBolt,
  IconFeeShield,
  IconNoGhosting,
  IconFairBalance,
  IconFreelancerCraft,
  IconAgencyStages,
  IconGlobalBuyer,
  IconGuideConcierge,
} from "@/components/brand/AegisIcons";
import VaultRing, { type VaultRingSegment } from "@/components/VaultRing";
import { HashBlock, VaultButton } from "@/components/ui/Primitives";
import AutoReleaseCountdown from "@/components/AutoReleaseCountdown";
import { sha256Hex } from "@/lib/crypto";

const HERO_RING_SEGMENTS: VaultRingSegment[] = [
  {
    id: "h1",
    label: "Hito 1 · Arquitectura",
    amountUsdc: 1400,
    state: "released",
  },
  {
    id: "h2",
    label: "Hito 2 · Diseño UI",
    amountUsdc: 1800,
    state: "proof_anchored",
  },
  {
    id: "h3",
    label: "Hito 3 · Frontend",
    amountUsdc: 1600,
    state: "in_vault",
  },
  {
    id: "h4",
    label: "Hito 4 · QA Final",
    amountUsdc: 1200,
    state: "pending",
  },
];

export default function LandingPage() {
  const { lang, t } = useLanguage();
  const { setGuideOpen } = useMockVaults();

  // Interactive Fee Comparator state (editable reference scenario per Slide 13)
  const [amount, setAmount] = useState(500);
  const [refRatePct, setRefRatePct] = useState<5 | 8 | 10>(8);
  const traditionalFee = Number(((amount * refRatePct) / 100).toFixed(2));
  const aegisFee = Number((amount * 0.005).toFixed(2));
  const extraKept = Number((traditionalFee - aegisFee).toFixed(2));

  // Live SHA-256 Demo state
  const [demoHash, setDemoHash] = useState(
    "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
  );
  const [demoFileName, setDemoFileName] = useState(
    "Design-System-Boveda-v2.fig (18.6 MB)"
  );

  // Auto-release preview role toggle
  const [previewRole, setPreviewRole] = useState<"freelancer" | "client">(
    "freelancer"
  );

  // FAQ accordion
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleDemoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    const digest = await sha256Hex(buf);
    const sizeStr =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    setDemoFileName(`${file.name} (${sizeStr})`);
    setDemoHash(digest);
  };

  const handleSampleClick = async () => {
    const stamp = `Entrega-Sprint-${Date.now()}.fig`;
    const digest = await sha256Hex(stamp);
    setDemoFileName(`${stamp} (12.4 MB)`);
    setDemoHash(digest);
  };

  return (
    <div className="overflow-x-hidden">
      {/* ====================================================================
          1. HERO — Comprehensible in <10s, Single Primary CTA, VaultRing
          ==================================================================== */}
      <section className="relative mx-auto max-w-7xl px-4 pt-12 pb-20 sm:px-6 sm:pt-20 sm:pb-28">
        {/* Subtle Spatial Indigo/Cyan Radial Glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[780px] -translate-x-1/2 rounded-full bg-[#5B6CFF]/15 blur-[130px]" />

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left Copy */}
          <div className="lg:col-span-7">
            <div className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-[#5B6CFF]/35 bg-vault-elevated/80 px-3.5 py-1.5 text-xs font-semibold text-[#22D3EE]">
              <span className="h-2 w-2 rounded-full bg-[#34D399]" />
              <span className="font-mono tracking-wide">
                {t.landing.heroEyebrow}
              </span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-vault-text sm:text-6xl">
              {t.landing.heroTitle}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-vault-muted sm:text-lg">
              {t.landing.heroSubtitle}
            </p>

            {/* Single Primary CTA + Subtle Secondary Link */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/vaults/new">
                <VaultButton
                  variant="primary"
                  size="lg"
                  icon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
                >
                  {t.landing.ctaPrimary}
                </VaultButton>
              </Link>

              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-vault-border bg-vault-surface/80 px-4 py-2.5 text-sm font-semibold text-[#22D3EE] transition hover:border-[#22D3EE]"
              >
                <IconGuideConcierge size={20} />
                <span>{t.landing.ctaSecondary}</span>
              </button>
            </div>

            {/* Micro-animated ~5s Settlement Counter Badge */}
            <div className="mt-8 inline-flex items-center gap-3 rounded-2xl border border-vault-border bg-vault-surface/85 px-4 py-2.5 text-xs">
              <motion.span
                animate={{ scale: [1, 1.12, 1] }}
                transition={{ repeat: Infinity, duration: 2.2 }}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#34D399]/15"
              >
                <IconInstantBolt size={20} />
              </motion.span>
              <div>
                <span className="font-semibold text-vault-text">
                  {t.landing.settlementTicker}
                </span>
                <span className="ml-2 text-vault-muted">
                  {lang === "es"
                    ? "· Tarifa propuesta 0,5% · "
                    : "· 0.5% proposed fee · "}
                </span>
                <Link
                  href="/testnet"
                  className="font-mono font-semibold text-[#22D3EE] underline decoration-[#22D3EE]/50 underline-offset-4 hover:text-white"
                >
                  {lang === "es" ? "Ver pruebas en Testnet →" : "Verify on Testnet →"}
                </Link>
              </div>
            </div>
          </div>

          {/* Right Signature VaultRing Centerpiece */}
          <div className="flex flex-col items-center lg:col-span-5">
            <div className="vault-card relative flex w-full max-w-md flex-col items-center rounded-3xl p-8">
              <VaultRing
                segments={HERO_RING_SEGMENTS}
                size={240}
                strokeWidth={14}
                interactive
                centerLabel="$6,000"
                centerSublabel={lang === "es" ? "Resguardados" : "Safeguarded"}
              />

              <p className="mt-5 text-center text-xs font-medium text-vault-muted">
                {t.landing.ringCaption}
              </p>

              {/* Ring Legend (Icon/Dot + Text) */}
              <div className="mt-4 grid w-full grid-cols-2 gap-2 text-[11px] font-medium text-vault-muted">
                <div className="flex items-center gap-2 rounded-xl bg-vault-elevated/60 px-2.5 py-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#34D399]" />
                  <span>{t.status.released}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-vault-elevated/60 px-2.5 py-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#22D3EE]" />
                  <span>{t.status.proof_anchored}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-vault-elevated/60 px-2.5 py-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#F5B84B]" />
                  <span>{t.status.in_vault}</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-vault-elevated/60 px-2.5 py-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-500" />
                  <span>{t.status.pending}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          2. EL PROBLEMA (~8% fees, ghosting, chargebacks)
          ==================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-bold text-vault-text sm:text-4xl">
            {t.landing.problemsTitle}
          </h2>
          <p className="mt-2 text-sm text-vault-muted sm:text-base">
            {t.landing.problemsSubtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {t.landing.problems.map((p, idx) => {
            const ProblemIcon =
              idx === 0
                ? IconFeeShield
                : idx === 1
                ? IconNoGhosting
                : IconFairBalance;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.3, delay: idx * 0.08 }}
                className="vault-card rounded-3xl p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <IconBadge tone={idx === 2 ? "indigo" : "coral"} size="md">
                    <ProblemIcon size={24} />
                  </IconBadge>
                  <span className="inline-block rounded-xl bg-[#FF6B6B]/15 px-3 py-1 font-mono text-xs font-bold text-[#FF6B6B]">
                    {p.stat}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-vault-text">
                  {p.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-vault-muted">
                  {p.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          3. CÓMO FUNCIONA EN 4 PASOS ANIMADOS CON SCROLL
          ==================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-3xl font-bold text-vault-text sm:text-4xl">
          {t.landing.stepsTitle}
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {t.landing.steps.map((step, idx) => {
            const StepIcon =
              idx === 0
                ? IconVaultLock
                : idx === 1
                ? IconFileSeal
                : idx === 2
                ? IconAutoTimer
                : IconInstantBolt;
            const stepTone =
              idx === 0
                ? "gold"
                : idx === 1
                ? "cyan"
                : idx === 2
                ? "indigo"
                : "emerald";
            return (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.32, delay: idx * 0.07 }}
                className="vault-card relative flex flex-col justify-between rounded-3xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <IconBadge tone={stepTone} size="md">
                      <StepIcon size={24} />
                    </IconBadge>
                    <span className="font-mono text-xs font-bold text-[#22D3EE]">
                      {lang === "es" ? `PASO ${step.num}` : `STEP ${step.num}`}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-vault-text">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-vault-muted sm:text-sm">
                    {step.desc}
                  </p>
                </div>
                <div className="mt-6 h-1 w-12 rounded-full bg-gradient-to-r from-[#5B6CFF] to-[#22D3EE]" />
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          4. COMPARADOR INTERACTIVO DE COMISIONES (0.5% vs ~8%)
          ==================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="vault-card rounded-3xl p-6 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="font-display text-2xl font-bold text-vault-text sm:text-3xl">
                {t.landing.comparatorTitle}
              </h2>
              <p className="mt-2 text-sm text-vault-muted">
                {t.landing.comparatorSub}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-vault-muted">
                  {lang === "es" ? "Escenario de referencia:" : "Reference rate:"}
                </span>
                {([5, 8, 10] as const).map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setRefRatePct(rate)}
                    className={`min-h-[34px] rounded-xl border px-3 font-mono font-bold transition ${
                      refRatePct === rate
                        ? "border-[#FF6B6B] bg-[#FF6B6B]/15 text-[#FF6B6B]"
                        : "border-vault-border bg-vault-elevated text-vault-muted hover:text-vault-text"
                    }`}
                  >
                    {rate}%
                  </button>
                ))}
              </div>

              <div className="mt-5">
                <div className="mb-2 flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-vault-muted">
                    {t.landing.projectAmount}
                  </span>
                  <span className="font-mono text-3xl font-bold tabular-nums text-vault-text">
                    ${amount.toLocaleString("en-US")}{" "}
                    <span className="text-sm text-[#22D3EE]">USDC</span>
                  </span>
                </div>
                <input
                  type="range"
                  min={250}
                  max={10000}
                  step={250}
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  aria-label={t.landing.projectAmount}
                  className="vault-slider w-full"
                />
                <div className="mt-2 flex justify-between font-mono text-[11px] text-vault-muted">
                  <span>$250</span>
                  <span>$500</span>
                  <span>$5,000</span>
                  <span>$10,000</span>
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-6">
              <div className="rounded-2xl border border-[#FF6B6B]/30 bg-[#FF6B6B]/[0.07] p-5">
                <div className="flex items-center justify-between text-sm font-semibold text-vault-text">
                  <span>
                    {t.landing.traditionalPlatform} ({refRatePct}%)
                  </span>
                  <span className="font-mono text-lg font-bold text-[#FF6B6B]">
                    -${traditionalFee.toLocaleString("en-US")} USDC
                  </span>
                </div>
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-vault-bg">
                  <div
                    style={{ width: `${Math.min(100, refRatePct * 9)}%` }}
                    className="h-full rounded-full bg-[#FF6B6B] transition-all"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-[#34D399]/40 bg-[#34D399]/[0.08] p-5">
                <div className="flex items-center justify-between text-sm font-semibold text-vault-text">
                  <span>{t.landing.aegisVault}</span>
                  <span className="font-mono text-lg font-bold text-[#34D399]">
                    ${aegisFee.toLocaleString("en-US")} USDC
                  </span>
                </div>
                <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-vault-bg">
                  <div className="h-full w-[6%] rounded-full bg-[#34D399]" />
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#34D399]/20 px-3 py-1 font-mono text-xs font-bold text-[#34D399]">
                    {t.landing.youKeepExtra}: +$
                    {extraKept.toLocaleString("en-US")} USDC
                  </span>
                  <span className="text-[11px] text-vault-muted">
                    {lang === "es"
                      ? "* Aparte de comisión mínima de red Stellar y retiro bancario externo."
                      : "* Excludes minimal Stellar network fee and external fiat off-ramp."}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. PRUEBA CRIPTOGRÁFICA EN VIVO (Arrastrar archivo -> SHA-256 + Huella Visual)
          ==================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="vault-card rounded-3xl p-6 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22D3EE]/15 px-3 py-1 font-mono text-xs font-semibold text-[#22D3EE]">
                <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
                {t.common.fileNeverLeaves}
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold text-vault-text sm:text-3xl">
                {t.landing.proofDemoTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-vault-muted">
                {t.landing.proofDemoSub}
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleSampleClick}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-vault-border bg-vault-elevated px-4 py-2 text-xs font-semibold text-[#22D3EE] transition hover:border-[#22D3EE]"
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {t.landing.trySampleFile}
                </button>
                <Link
                  href="/verify"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-vault-border bg-vault-surface px-4 py-2 text-xs font-semibold text-vault-text transition hover:border-[#5B6CFF]"
                >
                  <FileSearch className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {t.nav.verify}
                </Link>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <label className="flex min-h-[136px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-vault-border bg-vault-elevated/45 p-6 text-center transition hover:border-[#22D3EE]">
                <Upload
                  className="h-6 w-6 text-[#22D3EE]"
                  strokeWidth={1.5}
                />
                <span className="mt-2 font-display text-sm font-bold text-vault-text">
                  {lang === "es"
                    ? "Arrastra cualquier archivo aquí para ver su Huella Visual"
                    : "Drop any file here to generate its Visual Fingerprint"}
                </span>
                <span className="mt-1 font-mono text-xs text-vault-muted">
                  {demoFileName}
                </span>
                <input
                  type="file"
                  onChange={handleDemoFile}
                  className="hidden"
                />
              </label>

              <HashBlock value={demoHash} showIdenticon />
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          6. PAGO AUTOMÁTICO POR TIEMPO (Interactive Preview)
          ==================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-vault-text sm:text-3xl">
              {t.landing.autoPayTitle}
            </h2>
            <p className="mt-2 text-sm text-vault-muted">
              {t.landing.autoPaySub}
            </p>
          </div>

          <div className="flex rounded-2xl border border-vault-border bg-vault-elevated p-1 text-xs">
            <button
              type="button"
              onClick={() => setPreviewRole("freelancer")}
              className={`min-h-[38px] rounded-xl px-3.5 font-semibold transition ${
                previewRole === "freelancer"
                  ? "bg-[#5B6CFF] text-white"
                  : "text-vault-muted hover:text-vault-text"
              }`}
            >
              {t.common.freelancerRole}
            </button>
            <button
              type="button"
              onClick={() => setPreviewRole("client")}
              className={`min-h-[38px] rounded-xl px-3.5 font-semibold transition ${
                previewRole === "client"
                  ? "bg-[#5B6CFF] text-white"
                  : "text-vault-muted hover:text-vault-text"
              }`}
            >
              {t.common.clientRole}
            </button>
          </div>
        </div>

        <AutoReleaseCountdown
          variant={previewRole}
          amountUsdc={1800}
          deadlineIso={new Date(Date.now() + 62 * 3600 * 1000).toISOString()}
        />
      </section>

      {/* ====================================================================
          7. CASOS DE USO
          ==================================================================== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-3xl font-bold text-vault-text">
          {t.landing.useCasesTitle}
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {t.landing.useCases.map((uc, i) => {
            const RoleIcon =
              i === 0
                ? IconFreelancerCraft
                : i === 1
                ? IconAgencyStages
                : IconGlobalBuyer;
            const roleTone = i === 0 ? "indigo" : i === 1 ? "cyan" : "emerald";
            return (
              <div key={i} className="vault-card rounded-3xl p-6">
                <div className="flex items-center gap-3">
                  <IconBadge tone={roleTone} size="md">
                    <RoleIcon size={24} />
                  </IconBadge>
                  <span className="font-mono text-xs font-semibold text-[#F5B84B]">
                    {uc.role}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-vault-text">
                  {uc.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-vault-muted">
                  {uc.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          8. PREGUNTAS FRECUENTES
          ==================================================================== */}
      <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <h2 className="text-center font-display text-3xl font-bold text-vault-text">
          {t.landing.faqTitle}
        </h2>
        <div className="mt-8 space-y-3">
          {t.landing.faqs.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="vault-card rounded-2xl">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-sm font-bold text-vault-text sm:text-base"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-vault-muted transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-vault-border px-5 py-4 text-sm leading-relaxed text-vault-muted">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ====================================================================
          9. CTA FINAL + FOOTER
          ==================================================================== */}
      <section className="mx-auto max-w-5xl px-4 pt-8 pb-20 sm:px-6">
        <div className="vault-card rounded-3xl border border-[#5B6CFF]/40 p-8 text-center sm:p-12">
          <div className="flex justify-center">
            <AegisLogo variant="mark" size="lg" animated />
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold text-vault-text sm:text-4xl">
            {t.landing.finalCtaTitle}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-vault-muted sm:text-base">
            {t.landing.finalCtaSub}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/vaults/new">
              <VaultButton
                variant="primary"
                size="lg"
                icon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
              >
                {t.landing.ctaPrimary}
              </VaultButton>
            </Link>
            <VaultButton
              variant="secondary"
              size="lg"
              onClick={() => setGuideOpen(true)}
              icon={<IconGuideConcierge size={20} />}
            >
              {t.common.guideBtn}
            </VaultButton>
          </div>
        </div>
      </section>
    </div>
  );
}
