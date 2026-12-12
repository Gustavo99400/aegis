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
} from "lucide-react";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import HashIdenticon from "@/components/HashIdenticon";
import { HashBlock, VaultButton } from "@/components/ui/Primitives";
import { sha256Hex } from "@/lib/crypto";
import { IconBadge, IconVerifyScanner } from "@/components/brand/AegisIcons";

/**
 * Pantalla 7: VERIFICAR PRUEBA (Página pública, sin login)
 * Arrastrar archivo o pegar hash -> resultado grande y claro: COINCIDE / NO COINCIDE,
 * con sello, Huella visual, fecha de anclaje y bóveda asociada.
 */
export default function VerifyProofPage() {
  const { proofsRegistry } = useMockVaults();
  const { lang, t } = useLanguage();

  const [inputHash, setInputHash] = useState("");
  const [checkedHash, setCheckedHash] = useState<string | null>(null);
  const [sourceFileLabel, setSourceFileLabel] = useState<string | null>(null);

  const matchedProof = checkedHash
    ? proofsRegistry.find(
        (p) => p.sha256.toLowerCase() === checkedHash.trim().toLowerCase()
      )
    : undefined;

  const handleFileVerify = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    const digest = await sha256Hex(buf);
    setSourceFileLabel(file.name);
    setInputHash(digest);
    setCheckedHash(digest);
  };

  const handleManualVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputHash.trim()) return;
    setSourceFileLabel(null);
    setCheckedHash(inputHash.trim());
  };

  const loadAuthenticSample = () => {
    const sample = proofsRegistry[0];
    if (!sample) return;
    setSourceFileLabel(sample.fileName);
    setInputHash(sample.sha256);
    setCheckedHash(sample.sha256);
  };

  const loadTamperedSample = () => {
    const fake =
      "00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff";
    setSourceFileLabel("Contrato-Modificado-No-Autorizado.pdf");
    setInputHash(fake);
    setCheckedHash(fake);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <div className="mb-4 flex justify-center">
          <IconBadge tone="cyan" size="lg">
            <IconVerifyScanner size={30} />
          </IconBadge>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3.5 py-1 font-mono text-xs font-semibold text-[#22D3EE]">
          <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
          {lang === "es"
            ? "Verificador Público · Sin inicio de sesión"
            : "Public Verifier · No login required"}
        </span>
        <h1 className="mt-4 font-display text-3xl font-bold text-vault-text sm:text-4xl">
          {lang === "es"
            ? "Verificar autenticidad de una entrega"
            : "Verify deliverable authenticity"}
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-vault-muted">
          {lang === "es"
            ? "Comprueba al instante si el archivo que recibiste es exactamente el original registrado en el acuerdo. Todo se revisa en tu dispositivo sin subir el documento."
            : "Instantly check whether a received file matches the exact original registered in the agreement. Everything runs on your device without uploading."}
        </p>
      </div>

      {/* Quick Demo Presets */}
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          onClick={loadAuthenticSample}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#34D399]/35 bg-[#34D399]/10 px-4 py-2 text-xs font-semibold text-[#34D399] transition hover:bg-[#34D399]/20"
        >
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
          {lang === "es"
            ? "Probar prueba registrada válida"
            : "Test valid anchored proof"}
        </button>
        <button
          type="button"
          onClick={loadTamperedSample}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-[#FF6B6B]/35 bg-[#FF6B6B]/10 px-4 py-2 text-xs font-semibold text-[#FF6B6B] transition hover:bg-[#FF6B6B]/20"
        >
          <FileWarning className="h-3.5 w-3.5" strokeWidth={1.75} />
          {lang === "es"
            ? "Probar archivo alterado / no registrado"
            : "Test altered / unregistered file"}
        </button>
      </div>

      {/* Dropzone + Manual Hash Input */}
      <div className="vault-card mt-8 rounded-3xl p-6 sm:p-8">
        <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-vault-border bg-vault-elevated/45 p-6 text-center transition hover:border-[#22D3EE]">
          <Upload className="h-7 w-7 text-[#22D3EE]" strokeWidth={1.5} />
          <span className="mt-3 font-display text-base font-bold text-vault-text">
            {lang === "es"
              ? "Arrastra el archivo recibido para comprobar su huella"
              : "Drop the received file to verify its fingerprint"}
          </span>
          <span className="mt-1 text-xs text-vault-muted">
            {t.common.fileNeverLeaves}
          </span>
          <input type="file" onChange={handleFileVerify} className="hidden" />
        </label>

        <form
          onSubmit={handleManualVerify}
          className="mt-5 flex flex-col gap-3 sm:flex-row"
        >
          <input
            type="text"
            value={inputHash}
            onChange={(e) => setInputHash(e.target.value)}
            placeholder={
              lang === "es"
                ? "O pega aquí el código de verificación del archivo..."
                : "Or paste the file's verification code here..."
            }
            className="min-h-[48px] flex-1 rounded-2xl border border-vault-border bg-vault-elevated px-4 font-mono text-xs text-vault-text placeholder-vault-muted/70"
          />
          <VaultButton type="submit" variant="primary">
            {lang === "es" ? "Verificar huella" : "Verify fingerprint"}
          </VaultButton>
        </form>
      </div>

      {/* Big Clear Result Card: COINCIDE / NO COINCIDE */}
      {checkedHash && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8"
        >
          {matchedProof ? (
            <div className="rounded-3xl border-2 border-[#34D399]/60 bg-[#34D399]/[0.08] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <CheckCircle2
                    className="h-11 w-11 shrink-0 text-[#34D399]"
                    strokeWidth={1.75}
                  />
                  <div>
                    <div className="font-display text-2xl font-bold tracking-tight text-[#34D399] sm:text-3xl">
                      {lang === "es" ? "COINCIDE" : "MATCH VERIFIED"}
                    </div>
                    <p className="text-sm font-medium text-vault-text">
                      {lang === "es"
                        ? "Este archivo es 100% original e idéntico al comprobante registrado en el acuerdo."
                        : "This file is 100% authentic and identical to the receipt logged in the agreement."}
                    </p>
                  </div>
                </div>
                <HashIdenticon hash={matchedProof.sha256} size={64} />
              </div>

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
                    {lang === "es" ? "Fecha y sello on-chain" : "Anchor date & ledger"}
                  </span>
                  <div className="mt-0.5 font-mono text-vault-text">
                    {new Date(matchedProof.anchoredAt).toLocaleString(
                      lang === "es" ? "es-LA" : "en-US"
                    )}{" "}
                    · {lang === "es" ? "Registro" : "Record"} #{matchedProof.ledgerNumber.toLocaleString("en-US")}
                  </div>
                </div>
                <div>
                  <span className="text-vault-muted">
                    {lang === "es" ? "Bóveda asociada" : "Associated vault"}
                  </span>
                  <div className="mt-0.5 font-semibold text-vault-text">
                    {matchedProof.vaultId} · {matchedProof.vaultTitle}
                  </div>
                </div>
                <div className="flex items-end justify-start sm:justify-end">
                  <Link
                    href={`/vaults/${matchedProof.vaultId}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#5B6CFF]/15 px-3.5 py-2 font-semibold text-[#22D3EE] transition hover:bg-[#5B6CFF]/25"
                  >
                    <span>
                      {lang === "es" ? "Abrir bóveda asociada" : "Open associated vault"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                </div>
              </div>

              <div className="mt-4">
                <HashBlock value={matchedProof.sha256} />
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-[#FF6B6B]/60 bg-[#FF6B6B]/[0.08] p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <XCircle
                    className="h-11 w-11 shrink-0 text-[#FF6B6B]"
                    strokeWidth={1.75}
                  />
                  <div>
                    <div className="font-display text-2xl font-bold tracking-tight text-[#FF6B6B] sm:text-3xl">
                      {lang === "es" ? "NO COINCIDE" : "NO MATCH"}
                    </div>
                    <p className="text-sm font-medium text-vault-text">
                      {lang === "es"
                        ? "Esta huella digital no figura en ninguna bóveda o el archivo fue alterado después del anclaje."
                        : "This digital fingerprint does not match any anchored vault proof or the file was modified."}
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
