"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  Upload,
  Lock,
  ExternalLink,
  Sparkles,
  FileWarning,
  Radio,
  ShieldCheck,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import HashIdenticon from "@/components/HashIdenticon";
import { HashBlock, VaultButton } from "@/components/ui/Primitives";
import { sha256Hex } from "@/lib/crypto";
import type { LiveHashVerifyResult } from "@/lib/soroban-reader";
import { IconBadge, IconVerifyScanner } from "@/components/brand/AegisIcons";

/**
 * Pantalla 7: VERIFICAR PRUEBA (Página pública, sin login)
 * Compara la huella SHA-256 tanto contra el contrato AegisCore en vivo (Soroban Testnet RPC)
 * como contra el registro local de simulación.
 */
export default function VerifyProofPage() {
  const { proofsRegistry } = useMockVaults();
  const { lang, t } = useLanguage();

  const [inputHash, setInputHash] = useState("");
  const [checkedHash, setCheckedHash] = useState<string | null>(null);
  const [sourceFileLabel, setSourceFileLabel] = useState<string | null>(null);
  const [fileError, setFileError] = useState("");

  // Live on-chain verification state via GET /api/chain/verify?hash=...
  const [chainLoading, setChainLoading] = useState(false);
  const [chainResult, setChainResult] = useState<LiveHashVerifyResult | null>(
    null
  );
  const [chainError, setChainError] = useState<string | null>(null);

  const runLiveChainCheck = async (hash: string) => {
    const clean = hash.trim().toLowerCase();
    setChainResult(null);
    setChainError(null);
    if (!/^[0-9a-f]{64}$/.test(clean)) return;

    setChainLoading(true);
    try {
      const res = await fetch(
        `/api/chain/verify?hash=${encodeURIComponent(clean)}`,
        { cache: "no-store" }
      );
      const json = await res.json();
      if (!res.ok) {
        setChainError(
          json?.error ||
            (lang === "es"
              ? "No se pudo consultar el contrato en Testnet."
              : "Could not query the Testnet contract.")
        );
        return;
      }
      setChainResult(json as LiveHashVerifyResult);
    } catch {
      setChainError(
        lang === "es"
          ? "No se pudo conectar con Soroban Testnet RPC en este momento."
          : "Could not reach Soroban Testnet RPC right now."
      );
    } finally {
      setChainLoading(false);
    }
  };

  const triggerVerify = (hash: string, label: string | null) => {
    setSourceFileLabel(label);
    setInputHash(hash);
    setCheckedHash(hash);
    void runLiveChainCheck(hash);
  };

  const matchedProof = checkedHash
    ? proofsRegistry.find(
        (p) => p.sha256.toLowerCase() === checkedHash.trim().toLowerCase()
      )
    : undefined;

  const processFile = async (file?: File) => {
    if (!file) return;
    setFileError("");
    try {
      const buf = await file.arrayBuffer();
      const digest = await sha256Hex(buf);
      triggerVerify(digest, file.name);
    } catch {
      setCheckedHash(null);
      setChainResult(null);
      setFileError(
        lang === "es"
          ? "No se pudo leer el archivo. Vuelve a intentarlo."
          : "The file could not be read. Try again."
      );
    }
  };

  const handleManualVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputHash.trim()) return;
    triggerVerify(inputHash.trim(), null);
  };

  const loadAuthenticSample = () => {
    const sample = proofsRegistry[0];
    if (!sample) return;
    triggerVerify(sample.sha256, sample.fileName);
  };

  const loadTamperedSample = () => {
    const fake =
      "00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff";
    triggerVerify(fake, "Contrato-Modificado-No-Autorizado.pdf");
  };

  const onChainMatch = chainResult?.matched ? chainResult.match : null;
  const hasAnyMatch = Boolean(onChainMatch || matchedProof);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <div className="mb-4 flex justify-center">
          <IconBadge tone="cyan" size="lg">
            <IconVerifyScanner size={30} />
          </IconBadge>
        </div>
        <h1 className="font-display text-4xl font-extrabold text-vault-text sm:text-5xl">
          {lang === "es" ? "Verificar una entrega" : "Verify a delivery"}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-relaxed text-vault-muted">
          {lang === "es"
            ? "Comprueba si el archivo que recibiste coincide con la huella SHA-256 registrada en el contrato AegisCore en Stellar Testnet (consulta RPC en vivo) o en la simulación local. El archivo nunca sale de tu dispositivo."
            : "Check whether the file you received matches the SHA-256 fingerprint stored on the live AegisCore contract on Stellar Testnet (real-time RPC lookup) or in the local simulation. Your file never leaves your device."}
        </p>
        <span className="mt-3 inline-flex items-center gap-1.5 text-sm text-vault-muted">
          <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
          {lang === "es"
            ? "Cualquiera puede verificar, sin iniciar sesión · Acredita coincidencia exacta, no calidad ni autoría"
            : "Anyone can verify, no sign-in needed · Proves exact file match, not quality or authorship"}
        </span>
      </div>

      {fileError && (
        <p role="alert" className="mt-3 text-center text-sm text-vault-danger">
          {fileError}
        </p>
      )}

      {/* Quick Demo Presets */}
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          onClick={loadAuthenticSample}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-vault-success/35 bg-vault-success/10 px-4 py-2 text-xs font-semibold text-vault-success transition hover:bg-vault-success/20"
        >
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
          {lang === "es"
            ? "Probar huella real en Testnet (Deal #1)"
            : "Test live Testnet fingerprint (Deal #1)"}
        </button>
        <button
          type="button"
          onClick={loadTamperedSample}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-vault-danger/35 bg-vault-danger/10 px-4 py-2 text-xs font-semibold text-vault-danger transition hover:bg-vault-danger/20"
        >
          <FileWarning className="h-3.5 w-3.5" strokeWidth={1.75} />
          {lang === "es"
            ? "Probar archivo alterado / no registrado"
            : "Test altered / unregistered file"}
        </button>
      </div>

      {/* Dropzone + Manual Hash Input */}
      <div className="vault-card mt-8 rounded-3xl p-6 sm:p-8">
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void processFile(e.dataTransfer.files[0]);
          }}
          className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-vault-border bg-vault-elevated/45 p-6 text-center transition hover:border-vault-cyan"
        >
          <Upload className="h-7 w-7 text-vault-text" strokeWidth={1.5} />
          <span className="mt-3 font-display text-base font-extrabold text-vault-text">
            {lang === "es"
              ? "Arrastra el archivo recibido para comprobar su huella"
              : "Drop the received file to verify its fingerprint"}
          </span>
          <span className="mt-1 text-xs text-vault-muted">
            {t.common.fileNeverLeaves}
          </span>
          <input
            type="file"
            onChange={(e) => void processFile(e.target.files?.[0])}
            className="hidden"
          />
        </label>

        <form
          onSubmit={handleManualVerify}
          className="mt-5 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={inputHash}
            onChange={(e) => setInputHash(e.target.value)}
            aria-label={
              lang === "es" ? "Huella SHA-256" : "SHA-256 fingerprint"
            }
            placeholder={
              lang === "es"
                ? "O pega aquí la huella SHA-256 de 64 caracteres..."
                : "Or paste the 64-character SHA-256 fingerprint here..."
            }
            className="min-h-[48px] flex-1 rounded-2xl border border-vault-border bg-vault-elevated px-4 font-mono text-xs text-vault-text placeholder-vault-muted/70"
          />
          <VaultButton type="submit" variant="primary">
            {lang === "es" ? "Verificar huella" : "Verify fingerprint"}
          </VaultButton>
        </form>
      </div>

      {/* Big Clear Result Card: Live On-Chain Match OR Local Simulation Match OR No Match */}
      {checkedHash && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 space-y-4"
        >
          {/* Live Soroban RPC Query Banner */}
          <div className="rounded-2xl border border-vault-border bg-vault-surface px-4 py-3 text-xs">
            {chainLoading ? (
              <div className="flex items-center gap-2 text-vault-cyan">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>
                  {lang === "es"
                    ? "Consultando AegisCore en Stellar Testnet vía Soroban RPC…"
                    : "Querying live AegisCore contract on Stellar Testnet via Soroban RPC…"}
                </span>
              </div>
            ) : chainError ? (
              <div className="flex items-center gap-2 text-vault-amber">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  {chainError}{" "}
                  {lang === "es"
                    ? "(Mostrando comparación local.)"
                    : "(Showing local comparison.)"}
                </span>
              </div>
            ) : chainResult ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-vault-muted">
                  <Radio
                    className={`h-4 w-4 ${
                      onChainMatch ? "text-vault-success" : "text-vault-cyan"
                    }`}
                  />
                  <span>
                    {onChainMatch
                      ? lang === "es"
                        ? `Coincide con el contrato AegisCore en Testnet (Deal #${onChainMatch.dealId}, Hito #${onChainMatch.milestoneIndex + 1})`
                        : `Matches live AegisCore contract on Testnet (Deal #${onChainMatch.dealId}, Milestone #${onChainMatch.milestoneIndex + 1})`
                      : lang === "es"
                      ? `Consultados ${chainResult.dealsScanned} acuerdos en AegisCore Testnet: no registrada en cadena`
                      : `Scanned ${chainResult.dealsScanned} deals on AegisCore Testnet: not found on-chain`}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-vault-muted">
                  Ledger #{chainResult.latestLedger.toLocaleString("en-US")} ·{" "}
                  {new Date(chainResult.checkedAt).toLocaleTimeString(
                    lang === "es" ? "es-LA" : "en-US",
                    { hour: "2-digit", minute: "2-digit", second: "2-digit" }
                  )}
                </span>
              </div>
            ) : null}
          </div>

          {hasAnyMatch ? (
            <div className="rounded-3xl border-2 border-vault-success/60 bg-vault-success/[0.08] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <CheckCircle2
                    className="h-11 w-11 shrink-0 text-vault-success"
                    strokeWidth={1.75}
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-2xl font-extrabold tracking-tight text-vault-success sm:text-3xl">
                        {lang === "es" ? "COINCIDE" : "MATCH VERIFIED"}
                      </span>
                      {onChainMatch ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-vault-success/40 bg-vault-success/15 px-3 py-0.5 font-mono text-[11px] font-bold text-vault-success">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {lang === "es"
                            ? "Verificado en Testnet (RPC en vivo)"
                            : "Verified on Testnet (live RPC)"}
                        </span>
                      ) : (
                        <span className="rounded-full border border-vault-amber/40 bg-vault-amber/15 px-3 py-0.5 font-mono text-[11px] font-bold text-vault-amber">
                          {lang === "es"
                            ? "Solo simulación local"
                            : "Local simulation only"}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-medium text-vault-text">
                      {onChainMatch
                        ? lang === "es"
                          ? "Esta huella coincide exactamente con el evidence_hash almacenado en el contrato AegisCore de Stellar Testnet."
                          : "This fingerprint exactly matches the evidence_hash stored on the AegisCore contract on Stellar Testnet."
                        : lang === "es"
                        ? "La huella coincide con un comprobante guardado en la simulación local de este navegador (no está en cadena)."
                        : "The fingerprint matches a receipt stored in this browser's local simulation (not on-chain)."}
                    </p>
                  </div>
                </div>
                <HashIdenticon
                  hash={onChainMatch?.evidenceHash || matchedProof!.sha256}
                  size={64}
                />
              </div>

              {onChainMatch && chainResult && (
                <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-vault-success/35 bg-vault-surface/95 p-4 text-xs sm:grid-cols-2">
                  <div>
                    <span className="text-vault-muted">
                      {lang === "es"
                        ? "Acuerdo en contrato (Testnet)"
                        : "On-chain deal (Testnet)"}
                    </span>
                    <div className="mt-0.5 font-semibold text-vault-text">
                      Deal #{onChainMatch.dealId} · {onChainMatch.dealTitle}
                    </div>
                  </div>
                  <div>
                    <span className="text-vault-muted">
                      {lang === "es"
                        ? "Hito y estado leído en vivo"
                        : "Milestone & live status"}
                    </span>
                    <div className="mt-0.5 font-mono text-vault-text">
                      #{onChainMatch.milestoneIndex + 1} ·{" "}
                      {onChainMatch.milestoneTitle} ({onChainMatch.milestoneStatus})
                    </div>
                  </div>
                  <div>
                    <span className="text-vault-muted">
                      {lang === "es" ? "Nota registrada en cadena" : "On-chain delivery note"}
                    </span>
                    <div className="mt-0.5 font-mono text-vault-text">
                      {onChainMatch.deliveryNote || "—"}
                      {onChainMatch.zkVerified ? " · zk_verified=true" : ""}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-end justify-start gap-2 sm:justify-end">
                    <a
                      href={chainResult.contractExplorerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-vault-elevated px-3.5 py-2 font-semibold text-vault-cyan transition hover:brightness-95"
                    >
                      <span>Stellar Expert</span>
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </a>
                    <Link
                      href="/testnet"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-vault-border bg-vault-surface px-3.5 py-2 font-semibold text-vault-text transition hover:border-vault-border-strong"
                    >
                      <span>{lang === "es" ? "Ver en /testnet" : "Open /testnet"}</span>
                    </Link>
                  </div>
                </div>
              )}

              {matchedProof && !onChainMatch && (
                <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-vault-border bg-vault-surface/90 p-4 text-xs sm:grid-cols-2">
                  <div>
                    <span className="text-vault-muted">
                      {lang === "es" ? "Archivo registrado" : "Registered file"}
                    </span>
                    <div className="mt-0.5 font-semibold text-vault-text">
                      {matchedProof.fileName} ({matchedProof.fileSize})
                    </div>
                  </div>
                  <div>
                    <span className="text-vault-muted">
                      {lang === "es"
                        ? "Fecha y registro (simulación)"
                        : "Date & record (simulation)"}
                    </span>
                    <div className="mt-0.5 font-mono text-vault-text">
                      {new Date(matchedProof.anchoredAt).toLocaleString(
                        lang === "es" ? "es-LA" : "en-US"
                      )}{" "}
                      · #{matchedProof.ledgerNumber.toLocaleString("en-US")}
                    </div>
                  </div>
                  <div>
                    <span className="text-vault-muted">
                      {lang === "es" ? "Acuerdo asociado" : "Associated agreement"}
                    </span>
                    <div className="mt-0.5 font-semibold text-vault-text">
                      {matchedProof.vaultId} · {matchedProof.vaultTitle}
                    </div>
                  </div>
                  <div className="flex items-end justify-start sm:justify-end">
                    <Link
                      href={`/vaults/${matchedProof.vaultId}`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-vault-elevated px-3.5 py-2 font-semibold text-vault-cyan"
                    >
                      <span>
                        {lang === "es"
                          ? "Abrir acuerdo asociado"
                          : "Open associated agreement"}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </Link>
                  </div>
                </div>
              )}

              <div className="mt-4">
                <HashBlock
                  value={onChainMatch?.evidenceHash || matchedProof!.sha256}
                />
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-vault-danger/60 bg-vault-danger/[0.08] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <XCircle
                    className="h-11 w-11 shrink-0 text-vault-danger"
                    strokeWidth={1.75}
                  />
                  <div>
                    <div className="font-display text-2xl font-extrabold tracking-tight text-vault-danger sm:text-3xl">
                      {lang === "es" ? "NO COINCIDE" : "NO MATCH"}
                    </div>
                    <p className="text-sm font-medium text-vault-text">
                      {lang === "es"
                        ? "Esta huella digital no figura en AegisCore (Testnet) ni en la simulación local, o el archivo fue alterado después del registro."
                        : "This fingerprint does not appear on AegisCore (Testnet) or in the local simulation, or the file was modified after logging."}
                    </p>
                  </div>
                </div>
                <HashIdenticon hash={checkedHash} size={64} />
              </div>

              {sourceFileLabel && (
                <p className="mt-4 font-mono text-xs text-vault-muted">
                  {lang === "es" ? "Archivo analizado:" : "Inspected file:"}{" "}
                  {sourceFileLabel}
                </p>
              )}

              <div className="mt-4">
                <HashBlock value={checkedHash} />
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
