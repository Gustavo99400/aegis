"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Clock,
  ShieldCheck,
  Info,
} from "lucide-react";
import NetworkFees from "@/components/NetworkFees";
import LiveChainDealCard from "@/components/LiveChainDealCard";
import { TESTNET_EVIDENCE } from "@/lib/testnet-evidence";
import { useLanguage } from "@/context/LanguageContext";
import { HashBlock, VaultButton } from "@/components/ui/Primitives";
import {
  IconBadge,
  IconVaultLock,
  IconBiometricKey,
  IconLocalCurrency,
  IconPrivacyShield,
  IconInstantBolt,
} from "@/components/brand/AegisIcons";

interface LiveApiState {
  checkedAt: string;
  rpcHealthy: boolean;
  latestLedger: number | null;
  protocolVersion: number | null;
  liveBalances: {
    clientXlm: string | null;
    freelancerXlm: string | null;
  };
  verifiedTxCount: number;
}

export default function TestnetVerificationPage() {
  const { lang } = useLanguage();
  const [live, setLive] = useState<LiveApiState | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchLive = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/testnet/live", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setLive(data);
      }
    } catch {
      // fallback to embedded verified snapshot
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLive();
  }, []);

  const ev = TESTNET_EVIDENCE;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-vault-success/40 bg-vault-success/10 px-3.5 py-1 font-mono text-xs font-bold text-vault-success">
            <span className="h-2 w-2 rounded-full bg-vault-success" />
            {lang === "es"
              ? "Evidencia Verificable en Stellar Testnet"
              : "Verifiable Evidence on Stellar Testnet"}
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-vault-text sm:text-4xl">
            {lang === "es"
              ? "Contratos en vivo (Soroban RPC) y evidencia verificable en Testnet"
              : "Live contract state (Soroban RPC) & verifiable Testnet evidence"}
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-vault-muted">
            {lang === "es"
              ? "Esta pantalla lee el estado actual de AegisCore en tiempo real vía Soroban Testnet RPC y muestra la evidencia histórica de las transacciones ejecutadas, auditables directamente en Stellar Expert."
              : "This screen queries live AegisCore state over Soroban Testnet RPC right now and displays the historical transaction evidence, independently auditable on Stellar Expert."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <VaultButton
            variant="secondary"
            size="sm"
            onClick={fetchLive}
            loading={loading}
            icon={<RefreshCw className="h-4 w-4" strokeWidth={1.75} />}
          >
            {lang === "es" ? "Consultar RPC Testnet" : "Refresh Testnet RPC"}
          </VaultButton>
          <Link href="/vaults/VLT-500">
            <VaultButton
              variant="primary"
              size="sm"
              icon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
            >
              {lang === "es" ? "Ver demo de 500" : "Open 500 demo"}
            </VaultButton>
          </Link>
        </div>
      </div>

      <NetworkFees />
      {/* Live Soroban RPC Telemetry Bar */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="vault-card rounded-2xl p-4 text-xs">
          <div className="text-vault-muted">
            {lang === "es" ? "Estado Soroban Testnet RPC" : "Soroban Testnet RPC"}
          </div>
          <div className="mt-1.5 flex items-center gap-2 font-mono text-base font-bold text-vault-success">
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {live?.rpcHealthy
                ? `Online · Protocol ${live.protocolVersion || 25}`
                : "Testnet Snapshot"}
            </span>
          </div>
          <div className="mt-1 font-mono text-[11px] text-vault-muted">
            {live?.latestLedger
              ? `Ledger #${live.latestLedger.toLocaleString("en-US")}`
              : "soroban-testnet.stellar.org"}
          </div>
        </div>

        <div className="vault-card rounded-2xl p-4 text-xs">
          <div className="text-vault-muted">
            {lang === "es" ? "Tiempo observado (aprobación)" : "Observed finality (approval)"}
          </div>
          <div className="mt-1.5 font-mono text-base font-bold text-vault-cyan">
            4,85 s{" "}
            <span className="text-[11px] font-normal text-vault-muted">
              (Testnet)
            </span>
          </div>
          <div className="mt-1 text-[11px] text-vault-muted">
            {lang === "es"
              ? "Medido en tx d4431b93… (sujeto a condiciones de red)"
              : "Measured on tx d4431b93… (network-dependent)"}
          </div>
        </div>

        <div className="vault-card rounded-2xl p-4 text-xs">
          <div className="text-vault-muted">
            {lang === "es" ? "Balance cliente (Testnet)" : "Client balance (Testnet)"}
          </div>
          <div className="mt-1.5 font-mono text-base font-bold text-vault-text">
            {live?.liveBalances?.clientXlm
              ? `${live.liveBalances.clientXlm} XLM`
              : "GAHVK…IHQP"}
          </div>
          <a
            href={`${ev.explorerBaseUrl}/account/${ev.accounts.client}`}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-vault-cyan hover:underline"
          >
            <span>Stellar Expert</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="vault-card rounded-2xl p-4 text-xs">
          <div className="text-vault-muted">
            {lang === "es"
              ? "Balance profesional (Testnet)"
              : "Freelancer balance (Testnet)"}
          </div>
          <div className="mt-1.5 font-mono text-base font-bold text-vault-success">
            {live?.liveBalances?.freelancerXlm
              ? `${live.liveBalances.freelancerXlm} XLM`
              : "GA3XI…X6LE"}
          </div>
          <a
            href={`${ev.explorerBaseUrl}/account/${ev.accounts.freelancer}`}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-vault-cyan hover:underline"
          >
            <span>Stellar Expert</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* SECTION 0: LIVE ON-CHAIN CONTRACT STATE (Soroban RPC simulateTransaction) */}
      <section className="mt-8">
        <LiveChainDealCard initialDealId={1} allowSelector />
      </section>

      {/* SECTION 1: 3 Live-Verified Contracts & Integrations */}
      <section className="mt-8">
        <h2 className="font-display text-2xl font-extrabold text-vault-text">
          {lang === "es"
            ? "1. Contratos desplegados e integraciones acreditadas en Testnet"
            : "1. Deployed contracts & verified Testnet integrations"}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* AegisCore */}
          <div className="vault-card rounded-3xl p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <IconBadge tone="gold" size="sm">
                  <IconVaultLock size={20} />
                </IconBadge>
                <div>
                  <h3 className="font-display text-base font-extrabold text-vault-text">
                    AegisCore (SEP-41)
                  </h3>
                  <span className="text-[11px] text-vault-success font-semibold">
                    {lang === "es" ? "Desplegado y activo" : "Deployed & live"}
                  </span>
                </div>
              </div>
              <a
                href={ev.contracts.aegisCore.explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-vault-cyan/35 bg-vault-cyan/10 px-2.5 py-1 text-[11px] font-semibold text-vault-cyan hover:bg-vault-cyan/20"
              >
                <span>Explorer</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="mt-4">
              <HashBlock
                label="Contract ID (Stellar Testnet)"
                value={ev.contracts.aegisCore.id}
                truncate
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-vault-muted">
              {lang === "es"
                ? "Gestiona bóvedas multi-hito, huellas SHA-256, liberación tras vencimiento (claim_auto_release), consultas Reflector y verificación ZK BN254. Tarifa propuesta: 0,5% (50 bps)."
                : "Manages multi-milestone vaults, SHA-256 proofs, post-deadline release (claim_auto_release), Reflector quotes, and BN254 ZK verification. Proposed protocol fee: 0.5% (50 bps)."}
            </p>
          </div>

          {/* AegisSmartWallet */}
          <div className="vault-card rounded-3xl p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <IconBadge tone="cyan" size="sm">
                  <IconBiometricKey size={20} />
                </IconBadge>
                <div>
                  <h3 className="font-display text-base font-extrabold text-vault-text">
                    AegisSmartWallet (Passkey)
                  </h3>
                  <span className="text-[11px] text-vault-success font-semibold">
                    secp256r1 + Guardián
                  </span>
                </div>
              </div>
              <a
                href={ev.contracts.aegisSmartWallet.explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-vault-cyan/35 bg-vault-cyan/10 px-2.5 py-1 text-[11px] font-semibold text-vault-cyan hover:bg-vault-cyan/20"
              >
                <span>Explorer</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="mt-4">
              <HashBlock
                label="Smart Wallet Contract ID (Testnet)"
                value={ev.contracts.aegisSmartWallet.id}
                truncate
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-vault-muted">
              {lang === "es"
                ? "CustomAccountInterface (__check_auth) con verificación nativa secp256r1_verify (WebAuthn P-256) y Guardián de recuperación social inicializado en Testnet."
                : "CustomAccountInterface (__check_auth) with native secp256r1_verify (WebAuthn P-256) and live Social Recovery Guardian initialized on Testnet."}
            </p>
          </div>

          {/* Reflector SEP-0040 */}
          <div className="vault-card rounded-3xl p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <IconBadge tone="emerald" size="sm">
                  <IconLocalCurrency size={20} />
                </IconBadge>
                <div>
                  <h3 className="font-display text-base font-extrabold text-vault-text">
                    Reflector FX (SEP-0040)
                  </h3>
                  <span className="text-[11px] text-vault-success font-semibold">
                    {lang === "es"
                      ? "Consulta registrada en Testnet"
                      : "Recorded Testnet query"}
                  </span>
                </div>
              </div>
              <a
                href={ev.contracts.reflectorFxOracle.explorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-xl border border-vault-cyan/35 bg-vault-cyan/10 px-2.5 py-1 text-[11px] font-semibold text-vault-cyan hover:bg-vault-cyan/20"
              >
                <span>Explorer</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="mt-4">
              <HashBlock
                label="Reflector Testnet Oracle (decimals = 14)"
                value={ev.contracts.reflectorFxOracle.id}
                truncate
              />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-vault-muted">
              {lang === "es"
                ? "Invocado cross-contract desde AegisCore::quote_milestone_fx para pares activos BRL, MXN, ARS y EUR. Cotización informativa; no equivale a retiro bancario."
                : "Called cross-contract via AegisCore::quote_milestone_fx for live pairs BRL, MXN, ARS, and EUR. Informative quote only—not a direct bank payout."}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: Complete 5-Transaction End-to-End 500 XLM Payment & 60s Timelock Table */}
      <section className="mt-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-vault-text">
              {lang === "es"
                ? "2. Flujo completo en Testnet: Deal #1 (500 XLM en 2 entregas)"
                : "2. Complete Testnet flow: Deal #1 (500 XLM in 2 deliveries)"}
            </h2>
            <p className="mt-1 text-xs text-vault-muted sm:text-sm">
              {lang === "es"
                ? "Incluye aprobación directa en la Entrega 1 y vencimiento real de 60 segundos en la Entrega 2 con transacción iniciada por la cuenta del profesional."
                : "Includes direct client approval on Delivery 1 and a real 60-second deadline expiration on Delivery 2 initiated by the professional's account."}
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-vault-success/40 bg-vault-success/10 px-3 py-1 font-mono text-xs font-bold text-vault-success">
            <IconInstantBolt size={16} />
            Deal #1 Status: Completed
          </span>
        </div>

        <div className="vault-card mt-4 overflow-x-auto rounded-3xl">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-vault-border text-[11px] uppercase tracking-wider text-vault-muted">
              <tr>
                <th className="px-5 py-3.5">
                  {lang === "es" ? "Paso y función" : "Step & function"}
                </th>
                <th className="px-5 py-3.5">
                  {lang === "es" ? "Iniciador" : "Initiator"}
                </th>
                <th className="px-5 py-3.5">Ledger / UTC</th>
                <th className="px-5 py-3.5">
                  {lang === "es" ? "Tiempo observado" : "Observed"}
                </th>
                <th className="px-5 py-3.5">
                  {lang === "es" ? "Explorador" : "Explorer"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vault-border">
              {ev.endToEndFlow.steps.map((s) => (
                <tr key={s.id} className="hover:bg-vault-elevated/40">
                  <td className="px-5 py-4">
                    <div className="font-semibold text-vault-text">
                      {lang === "es" ? s.labelEs : s.labelEn}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-vault-cyan">
                      {s.fnName}
                    </div>
                  </td>
                  <td className="px-5 py-4 text-vault-muted">
                    {lang === "es" ? s.initiatorEs : s.initiatorEn}
                  </td>
                  <td className="px-5 py-4 font-mono text-vault-muted">
                    <div>#{s.ledger.toLocaleString("en-US")}</div>
                    <div className="text-[10px]">{s.createdAt}</div>
                  </td>
                  <td className="px-5 py-4 font-mono font-bold text-vault-success">
                    {s.observedSecs.toFixed(2)} s
                  </td>
                  <td className="px-5 py-4">
                    <a
                      href={s.explorerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-vault-border bg-vault-elevated px-3 py-1.5 font-mono text-[11px] font-semibold text-vault-cyan hover:border-vault-cyan"
                    >
                      <span>{s.hash.slice(0, 10)}…</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 3: Reflector Live Quotes + ZK BN254 Groth16 Honest Scope */}
      <section className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Reflector Live Quotes Table */}
        <div className="vault-card rounded-3xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold text-vault-text">
              {lang === "es"
                ? "3. Consulta histórica a Reflector Testnet"
                : "3. Historical Reflector Testnet oracle query"}
            </h2>
            <span className="font-mono text-[11px] text-vault-cyan">
              decimals = 14
            </span>
          </div>
          <p className="mt-1 text-xs text-vault-muted">
            {lang === "es"
              ? "Resultado devuelto por AegisCore::quote_milestone_fx para un hito de 250 unidades (fecha del precio: 2026-12-19 18:00 UTC)."
              : "Returned by AegisCore::quote_milestone_fx for a 250-unit milestone (price timestamp: 2026-12-19 18:00 UTC)."}
          </p>

          <div className="mt-4 overflow-x-auto rounded-2xl border border-vault-border">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-vault-border bg-vault-elevated/60 text-[11px] text-vault-muted">
                <tr>
                  <th className="px-3.5 py-2.5">Par</th>
                  <th className="px-3.5 py-2.5">1 unidad (USD)</th>
                  <th className="px-3.5 py-2.5">250 eq.</th>
                  <th className="px-3.5 py-2.5">Fecha Oracle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-vault-border font-mono">
                {ev.contracts.reflectorFxOracle.verifiedQuotes.map((q) => (
                  <tr key={q.symbol}>
                    <td className="px-3.5 py-2.5 font-bold text-vault-cyan">
                      {q.pair}
                    </td>
                    <td className="px-3.5 py-2.5 text-vault-text">
                      ${q.unitPriceUsd}
                    </td>
                    <td className="px-3.5 py-2.5 font-bold text-vault-success">
                      {q.localEquivalent.toLocaleString("en-US")} {q.symbol}
                    </td>
                    <td className="px-3.5 py-2.5 text-[10px] text-vault-muted">
                      {q.oracleDateIso.replace("T", " ").replace(".000Z", " UTC")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-vault-amber/30 bg-vault-amber/10 p-3 text-[11px] text-vault-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-vault-amber" />
            <span>
              {lang === "es"
                ? "Nota de precisión: esta es una cotización informativa on-chain. No equivale a un retiro bancario directo ni incluye comisiones de conversión externa."
                : "Accuracy note: this is an informative on-chain quote. It does not represent a direct bank withdrawal or external conversion fees."}
            </span>
          </div>
        </div>

        {/* ZK BN254 Groth16 Real Proof & Honest Scope */}
        <div className="vault-card rounded-3xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <IconBadge tone="indigo" size="sm">
                <IconPrivacyShield size={20} />
              </IconBadge>
              <h2 className="font-display text-xl font-extrabold text-vault-text">
                {lang === "es"
                  ? "4. Prueba ZK BN254 verificada en Testnet"
                  : "4. BN254 Groth16 ZK proof verified on Testnet"}
              </h2>
            </div>
            <span className="rounded-full bg-vault-success/15 px-2.5 py-1 font-mono text-[11px] font-bold text-vault-success">
              zk_verified = true
            </span>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-vault-muted">
            {lang === "es"
              ? ev.zkVerificationFlow.statementEs
              : ev.zkVerificationFlow.statementEn}
          </p>

          <div className="mt-4 space-y-2.5 text-xs">
            <div className="rounded-2xl border border-vault-border bg-vault-elevated/55 p-3 font-mono text-[11px]">
              <div className="text-vault-muted">
                {lang === "es" ? "Datos públicos del circuito:" : "Circuit public inputs:"}
              </div>
              <div className="mt-1 break-all text-vault-text">
                {ev.zkVerificationFlow.publicInputs}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-vault-success/35 bg-vault-success/[0.07] p-3.5">
              <div>
                <div className="font-semibold text-vault-text">
                  submit_zk_milestone · Deal #{ev.zkVerificationFlow.dealId}
                </div>
                <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-vault-muted">
                  <Clock className="h-3.5 w-3.5 text-vault-success" />
                  <span>
                    Ledger #{ev.zkVerificationFlow.submitZkLedger.toLocaleString("en-US")} ·{" "}
                    {ev.zkVerificationFlow.submitZkObservedSecs} s observados
                  </span>
                </div>
              </div>
              <a
                href={ev.zkVerificationFlow.submitZkExplorerUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-vault-primary px-3 py-2 font-mono text-xs font-bold text-vault-on-primary hover:brightness-105"
              >
                <span>{ev.zkVerificationFlow.submitZkHash.slice(0, 10)}…</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="flex items-start gap-2 rounded-2xl border border-vault-border bg-vault-elevated/40 p-3 text-[11px] text-vault-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-vault-cyan" />
              <span>
                {lang === "es"
                  ? "Transparencia sobre Trustless Work: AegisCore exporta un esquema de 5 roles compatible mediante get_trustless_work_view, pero no utiliza la API externa de Trustless Work; las 3 integraciones registradas en la evidencia histórica de Testnet son Reflector SEP-0040, Smart Wallet Passkey secp256r1 y ZK BN254 Groth16."
                  : "Transparency on Trustless Work: AegisCore exports a 5-role compatible projection via get_trustless_work_view, without calling Trustless Work's external API; our 3 historically recorded Testnet integrations are Reflector SEP-0040, Passkey Smart Wallet secp256r1, and BN254 Groth16 ZK."}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
