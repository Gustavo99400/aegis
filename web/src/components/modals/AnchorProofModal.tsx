"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Upload,
  Lock,
  CheckCircle2,
  FileCheck2,
  Sparkles,
} from "lucide-react";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { HashBlock, VaultButton } from "@/components/ui/Primitives";
import HashIdenticon from "@/components/HashIdenticon";
import { sha256Hex } from "@/lib/crypto";
import {
  IconBadge,
  IconFileSeal,
  IconPrivacyShield,
} from "@/components/brand/AegisIcons";
import { useEscapeKey } from "@/lib/useEscapeKey";

export default function AnchorProofModal() {
  const { anchorModalTarget, setAnchorModalTarget, vaults, anchorProof, pushToast } =
    useMockVaults();
  const { lang, t } = useLanguage();
  useEscapeKey(!!anchorModalTarget, () => setAnchorModalTarget(null));

  const [phase, setPhase] = useState<
    "drop" | "hashing" | "ready" | "anchoring" | "sealed"
  >("drop");
  const [hashProgress, setHashProgress] = useState(0);
  const [fileInfo, setFileInfo] = useState<{
    name: string;
    size: string;
    sha256: string;
  } | null>(null);
  const [sealedMeta, setSealedMeta] = useState<{
    ledger: number;
    timestamp: string;
  } | null>(null);

  const [fileError, setFileError] = useState("");
  // Milestone whose delivery is being confirmed: a second click before the next render is ignored.
  const confirmingKey = useRef<string | null>(null);
  if (!anchorModalTarget) return null;

  const targetVault = vaults.find((v) => v.id === anchorModalTarget.vaultId);
  const targetMs = targetVault?.milestones.find(
    (m) => m.id === anchorModalTarget.milestoneId
  );

  const resetAndClose = () => {
    setPhase("drop");
    setFileInfo(null);
    setSealedMeta(null);
    setHashProgress(0);
    setAnchorModalTarget(null);
  };

  const processBuffer = async (
    name: string,
    sizeLabel: string,
    content: ArrayBuffer | string
  ) => {
    setPhase("hashing");
    setHashProgress(18);
    const digest = await sha256Hex(content);
    setTimeout(() => setHashProgress(64), 300);
    setTimeout(() => {
      setHashProgress(100);
      setFileInfo({ name, size: sizeLabel, sha256: digest });
      setPhase("ready");
    }, 780);
  };

  const processFile = async (file?: File) => {
    if (!file) return;
    setFileError("");
    try {
    const buf = await file.arrayBuffer();
    const mb =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    await processBuffer(file.name, mb, buf);
    } catch { setPhase("drop"); setFileError(lang === "es" ? "No se pudo leer el archivo. Vuelve a elegirlo." : "The file could not be read. Choose it again."); }
  };

  const handleSampleFile = async () => {
    const sampleName = "Entrega-Final-Proyecto.pdf";
    await processBuffer(
      sampleName,
      "Ejemplo de texto generado",
      `${sampleName}-${targetMs?.id || "entrega"}-${Date.now()}`
    );
  };

  const handleConfirmDelivery = () => {
    if (!fileInfo || phase !== "ready") return;
    const key = anchorModalTarget.vaultId + "/" + anchorModalTarget.milestoneId;
    if (confirmingKey.current === key) return;
    confirmingKey.current = key;
    // Register now, with the current state; the short wait below only paces the animation.
    let created: ReturnType<typeof anchorProof>;
    try {
      created = anchorProof(
        anchorModalTarget.vaultId,
        anchorModalTarget.milestoneId,
        {
          fileName: fileInfo.name,
          fileSize: fileInfo.size,
          sha256: fileInfo.sha256,
          zkVerified: false,
        }
      );
    } catch (err) {
      confirmingKey.current = null;
      pushToast(
        err instanceof Error
          ? err.message
          : lang === "es"
            ? "No se pudo registrar la entrega."
            : "The delivery could not be logged.",
        "error"
      );
      return;
    }
    setPhase("anchoring");
    setTimeout(() => {
      confirmingKey.current = null;
      setSealedMeta({
        ledger: created.ledgerNumber,
        timestamp: created.anchoredAt,
      });
      setPhase("sealed");
    }, 1150);
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="anchor-proof-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.97 }}
          transition={{ duration: 0.24 }}
          className="vault-card w-full max-w-xl rounded-3xl p-6 sm:p-7"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <IconBadge tone="cyan" size="md">
                    <IconFileSeal size={24} />
                  </IconBadge>
                  <div>
                    <div className="text-xs font-medium text-vault-muted">
                      {targetVault?.title} ·{" "}
                      {lang === "es"
                        ? `Entrega ${targetMs?.number || 1}`
                        : `Delivery ${targetMs?.number || 1}`}
                    </div>
                    <h2
                      id="anchor-proof-title"
                      className="mt-0.5 font-display text-xl font-extrabold text-vault-text"
                    >
                      {lang === "es"
                        ? "Registrar tu entrega terminada"
                        : "Log your completed delivery"}
                    </h2>
                  </div>
                </div>
            <button
              type="button"
              onClick={resetAndClose}
              aria-label="Cerrar"
              className="flex h-11 w-11 items-center justify-center rounded-2xl text-vault-muted transition hover:bg-vault-elevated hover:text-vault-text"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          {/* Privacy Guarantee Banner */}
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-vault-success/30 bg-vault-success/10 px-4 py-2.5 text-xs font-semibold text-vault-success">
            <Lock className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{t.common.fileNeverLeaves}</span>
          </div>

          <p className="mt-3 text-xs text-vault-muted">{lang === "es" ? "Simulación de registro y ZK. Solo se calcula SHA-256 localmente; no se genera ni verifica una prueba ZK." : "Simulated record and ZK. Only SHA-256 is computed locally; no ZK proof is generated or verified."}</p>
          {fileError && <p role="alert" className="mt-3 text-sm text-vault-danger">{fileError}</p>}
          {/* Phase 1: Dropzone */}
          {phase === "drop" && (
            <div className="mt-5">
              <label onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void processFile(e.dataTransfer.files[0]); }} className="group flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-vault-border bg-vault-elevated/45 p-6 text-center transition hover:border-vault-cyan hover:bg-vault-elevated/80">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-vault-cyan/15 text-vault-cyan transition group-hover:scale-105">
                  <Upload className="h-6 w-6" strokeWidth={1.5} />
                </div>
                <span className="mt-3 font-display text-base font-extrabold text-vault-text">
                  {lang === "es"
                    ? "Selecciona o arrastra aquí el archivo que entregaste"
                    : "Choose or drop the file you delivered here"}
                </span>
                <span className="mt-1 max-w-md text-xs leading-relaxed text-vault-muted">
                  {lang === "es"
                    ? "Puede ser un PDF, diseño, video o carpeta ZIP. Crearemos su sello único de autenticidad en segundos."
                    : "Any PDF, design, video, or ZIP folder. We create its unique authenticity stamp in seconds."}
                </span>
                <input
                  type="file"
                  onChange={e => void processFile(e.target.files?.[0])}
                  className="hidden"
                />
              </label>

              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={handleSampleFile}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl border border-vault-border bg-vault-elevated px-4 py-2 text-xs font-semibold text-vault-cyan transition hover:border-vault-cyan"
                >
                  <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {lang === "es"
                    ? "Probar rápido con un archivo de ejemplo"
                    : "Quick test with an example file"}
                </button>
              </div>
            </div>
          )}

          {/* Phase 2: Local Fingerprint Creation */}
          {phase === "hashing" && (
            <div className="mt-6 rounded-3xl border border-vault-border bg-vault-elevated/55 p-8 text-center">
              <div className="relative mx-auto flex h-16 w-16 items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
                  className="absolute inset-0 rounded-full border-2 border-dashed border-vault-cyan"
                />
                <FileCheck2 className="h-7 w-7 text-vault-text" strokeWidth={1.5} />
              </div>
              <div className="mt-4 font-display text-base font-extrabold text-vault-text">
                {lang === "es"
                  ? "Creando el sello único de tu archivo..."
                  : "Creating your file's unique digital stamp..."}
              </div>
              <div className="mx-auto mt-4 h-2 max-w-xs overflow-hidden rounded-full bg-vault-bg">
                <motion.div
                  animate={{ width: `${hashProgress}%` }}
                  className="h-full rounded-full bg-vault-cyan"
                />
              </div>
            </div>
          )}

          {/* Phase 3: Ready to Confirm */}
          {phase === "ready" && fileInfo && (
            <div className="mt-5 space-y-4">
              <div className="flex items-center gap-4 rounded-2xl border border-vault-border bg-vault-elevated/40 p-4">
                <HashIdenticon hash={fileInfo.sha256} size={64} />
                <div className="min-w-0 flex-1">
                  <span className="rounded-full bg-vault-cyan/15 px-2.5 py-0.5 text-[10px] font-semibold text-vault-cyan">
                    {lang === "es"
                      ? "Sello Visual de Autenticidad"
                      : "Visual Authenticity Stamp"}
                  </span>
                  <div className="mt-1 truncate font-display text-base font-extrabold text-vault-text">
                    {fileInfo.name}
                  </div>
                  <div className="text-xs text-vault-muted">{fileInfo.size}</div>
                </div>
              </div>

              <HashBlock
                label={
                  lang === "es"
                    ? "Código de verificación del documento"
                    : "Document verification code"
                }
                value={fileInfo.sha256}
              />

              {/* Plain-language Confidential Mode */}
              <div className="flex items-start justify-between gap-3 rounded-2xl border border-vault-border-strong bg-vault-elevated p-3.5 text-xs">
                <div className="flex items-start gap-2.5">
                  <IconPrivacyShield size={22} className="mt-0.5 shrink-0" />
                  <div>
                    <div className="font-semibold text-vault-text">
                      {lang === "es"
                        ? "Vista de ZK simulada (sin verificación)"
                        : "Simulated ZK preview (no verification)"}
                    </div>
                    <p className="mt-0.5 leading-relaxed text-vault-muted">
                      {lang === "es"
                        ? "Esta demo no genera ni valida una prueba ZK y no certifica la entrega."
                        : "This demo does not generate or validate a ZK proof or certify the delivery."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <VaultButton
                  variant="secondary"
                  onClick={() => setPhase("drop")}
                >
                  {lang === "es" ? "Elegir otro archivo" : "Choose another file"}
                </VaultButton>
                <VaultButton
                  variant="primary"
                  onClick={handleConfirmDelivery}
                  icon={<FileCheck2 className="h-4 w-4" strokeWidth={1.75} />}
                >
                  {lang === "es"
                    ? "Confirmar entrega e iniciar revisión"
                    : "Confirm delivery & start review"}
                </VaultButton>
              </div>
            </div>
          )}

          {/* Phase 4: Confirming */}
          {phase === "anchoring" && (
            <div className="py-10 text-center">
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ repeat: Infinity, duration: 1.1 }}
                className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-vault-elevated text-vault-text"
              >
                <FileCheck2 className="h-7 w-7" strokeWidth={1.75} />
              </motion.div>
              <div className="mt-4 font-display text-lg font-extrabold text-vault-text">
                {lang === "es"
                  ? "Guardando tu comprobante de entrega..."
                  : "Saving your delivery receipt..."}
              </div>
              <p className="mt-1 text-xs text-vault-muted">
                {lang === "es"
                  ? "Abriendo el plazo de revisión simulado"
                  : "Opening the simulated review window"}
              </p>
            </div>
          )}

          {/* Phase 5: Official Seal */}
          {phase === "sealed" && fileInfo && sealedMeta && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-5 space-y-4"
            >
              <div className="rounded-3xl border border-vault-success/40 bg-vault-success/10 p-5 text-center">
                <CheckCircle2
                  className="mx-auto h-11 w-11 text-vault-success"
                  strokeWidth={1.75}
                />
                <h3 className="mt-2.5 font-display text-xl font-extrabold text-vault-text">
                  {lang === "es"
                    ? "¡Entrega registrada! Tu reloj de cobro ya empezó."
                    : "Delivery logged! Your payout countdown has started."}
                </h3>
                <p className="mt-1 text-xs text-vault-cyan">
                  {lang === "es" ? "Comprobante" : "Receipt"} #
                  {sealedMeta.ledger.toLocaleString("en-US")} ·{" "}
                  {new Date(sealedMeta.timestamp).toLocaleString(
                    lang === "es" ? "es-LA" : "en-US"
                  )}
                </p>
              </div>

              <HashBlock
                label={
                  lang === "es"
                    ? "Código de verificación sellado"
                    : "Sealed verification code"
                }
                value={fileInfo.sha256}
                showIdenticon
              />

              <div className="flex justify-end">
                <VaultButton variant="primary" onClick={resetAndClose}>
                  {lang === "es" ? "Volver a mi acuerdo" : "Back to agreement"}
                </VaultButton>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
