"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { X, ShieldCheck, CheckCircle2, Loader2 } from "lucide-react";
import {
  useMockVaults,
  type WalletProviderName,
} from "@/context/MockVaultContext";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { ROLE_DEFINITIONS, type UserRole } from "@/lib/auth";
import AegisLogo from "@/components/brand/AegisLogo";
import { IconBadge, IconBiometricKey } from "@/components/brand/AegisIcons";

const WALLETS: {
  id: WalletProviderName;
  taglineEs: string;
  taglineEn: string;
  badgeEs: string;
  badgeEn: string;
}[] = [
  {
    id: "Freighter",
    taglineEs: "Billetera oficial para navegador de computadora",
    taglineEn: "Official browser wallet for desktop",
    badgeEs: "Navegador",
    badgeEn: "Browser",
  },
  {
    id: "LOBSTR",
    taglineEs: "Ideal si usas tu teléfono celular (iOS o Android)",
    taglineEn: "Great on your phone (iOS or Android)",
    badgeEs: "Celular",
    badgeEn: "Mobile",
  },
  {
    id: "xBull",
    taglineEs: "Billetera multi-dispositivo para web y móvil",
    taglineEn: "Cross-device wallet for web & mobile",
    badgeEs: "Web y Móvil",
    badgeEn: "Web & App",
  },
  {
    id: "Albedo",
    taglineEs: "Acceso directo desde la web sin instalar nada",
    taglineEn: "Instant web access without installing anything",
    badgeEs: "Directo",
    badgeEn: "Instant",
  },
];

export default function WalletModal() {
  const { walletModalOpen, setWalletModalOpen } = useMockVaults();
  const { user, loginWithPasskey, loginWithWallet } = useAuth();
  const { lang } = useLanguage();

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    user?.role || "freelancer"
  );
  const [stepState, setStepState] = useState<"idle" | "connecting" | "success">(
    "idle"
  );
  const [selectedProvider, setSelectedProvider] =
    useState<WalletProviderName>("Passkey");
  const [connectedAddressPreview, setConnectedAddressPreview] = useState("");

  if (!walletModalOpen) return null;

  const handlePasskeyConnect = async () => {
    setSelectedProvider("Passkey");
    setStepState("connecting");
    const res = await loginWithPasskey(selectedRole, user?.name);
    if (res.ok && res.user) {
      setConnectedAddressPreview(res.user.stellarAddress);
      setStepState("success");
      setTimeout(() => {
        setStepState("idle");
        setWalletModalOpen(false);
      }, 950);
    } else {
      setStepState("idle");
    }
  };

  const handleSelectWallet = async (provider: WalletProviderName) => {
    setSelectedProvider(provider);
    setStepState("connecting");
    const res = await loginWithWallet(provider, selectedRole);
    if (res.ok && res.user) {
      setConnectedAddressPreview(res.user.stellarAddress);
      setStepState("success");
      setTimeout(() => {
        setStepState("idle");
        setWalletModalOpen(false);
      }, 900);
    } else {
      setStepState("idle");
    }
  };

  const closeModal = () => {
    setStepState("idle");
    setWalletModalOpen(false);
  };

  return (
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-modal-title"
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          className="vault-card vault-overlay relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6 sm:p-7"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <AegisLogo variant="mark" size="md" />
              <div>
                <h2
                  id="wallet-modal-title"
                  className="font-display text-xl font-extrabold text-vault-text"
                >
                  {lang === "es"
                    ? "Vincular Passkey o billetera Stellar"
                    : "Link Passkey or Stellar wallet"}
                </h2>
                <p className="text-xs text-vault-muted">
                  {lang === "es"
                    ? "Selecciona tu tipo de cuenta antes de firmar."
                    : "Choose your account role before signing."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Cerrar"
              className="flex h-10 w-10 items-center justify-center rounded-xl text-vault-muted transition hover:bg-vault-elevated hover:text-vault-text"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          {stepState === "idle" && (
            <>
              {/* Role Selector inside Wallet Modal */}
              <div className="mt-4 grid grid-cols-3 gap-1.5 rounded-xl border border-vault-border bg-vault-elevated p-1 text-xs">
                {(["freelancer", "client", "arbiter"] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSelectedRole(r)}
                    className={`min-h-[36px] rounded-lg font-semibold transition-colors ${
                      selectedRole === r
                        ? "bg-vault-surface text-vault-text shadow-sm"
                        : "text-vault-muted hover:text-vault-text"
                    }`}
                  >
                    {lang === "es"
                      ? ROLE_DEFINITIONS[r].shortEs
                      : ROLE_DEFINITIONS[r].shortEn}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handlePasskeyConnect}
                className="vault-press mt-4 flex w-full items-center justify-between gap-3 rounded-xl border-2 border-vault-primary bg-vault-primary/10 p-4 text-left transition hover:bg-vault-primary/15"
              >
                <div className="flex items-center gap-3.5">
                  <IconBadge tone="emerald" size="md">
                    <IconBiometricKey size={24} />
                  </IconBadge>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-display text-sm font-extrabold text-vault-text">
                      <span>
                        {lang === "es"
                          ? "Entrar con huella o rostro (Passkey)"
                          : "Sign in with fingerprint or face (Passkey)"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-vault-muted">
                      {lang === "es"
                        ? "Smart Wallet secp256r1 sin frases semilla."
                        : "secp256r1 Smart Wallet with zero seed phrases."}
                    </p>
                  </div>
                </div>
              </button>

              <div className="my-3.5 text-center text-[11px] font-semibold uppercase tracking-wider text-vault-muted">
                {lang === "es"
                  ? "O conecta una billetera Stellar"
                  : "Or connect a Stellar wallet"}
              </div>

              <div className="space-y-2">
                {WALLETS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => handleSelectWallet(w.id)}
                    className="vault-press flex min-h-[52px] w-full items-center justify-between rounded-xl border border-vault-border bg-vault-bg px-4 py-2.5 text-left transition hover:border-vault-border-strong hover:bg-vault-elevated/60"
                  >
                    <div>
                      <div className="font-display text-sm font-extrabold text-vault-text">
                        {w.id}
                      </div>
                      <div className="text-xs text-vault-muted">
                        {lang === "es" ? w.taglineEs : w.taglineEn}
                      </div>
                    </div>
                    <span className="rounded-full border border-vault-border bg-vault-surface px-2.5 py-0.5 text-[10px] font-semibold text-vault-muted">
                      {lang === "es" ? w.badgeEs : w.badgeEn}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-vault-border bg-vault-elevated/50 px-3.5 py-2.5 text-xs text-vault-muted">
                <span className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-vault-primary-ink" />
                  {lang === "es"
                    ? "¿Prefieres correo y contraseña?"
                    : "Prefer email & password?"}
                </span>
                <Link
                  href="/login"
                  onClick={closeModal}
                  className="font-semibold text-vault-primary-ink underline"
                >
                  {lang === "es" ? "Ir al login" : "Go to sign in"}
                </Link>
              </div>
            </>
          )}

          {stepState === "connecting" && (
            <div className="py-10 text-center">
              <Loader2
                className="mx-auto h-10 w-10 animate-spin text-vault-primary-ink"
                strokeWidth={1.75}
              />
              <h3 className="mt-4 font-display text-lg font-extrabold text-vault-text">
                {selectedProvider === "Passkey"
                  ? lang === "es"
                    ? "Confirmando Passkey biométrico…"
                    : "Confirming biometric Passkey…"
                  : lang === "es"
                  ? `Conectando con ${selectedProvider}…`
                  : `Connecting to ${selectedProvider}…`}
              </h3>
            </div>
          )}

          {stepState === "success" && (
            <div className="py-10 text-center">
              <CheckCircle2
                className="mx-auto h-11 w-11 text-vault-success"
                strokeWidth={1.75}
              />
              <h3 className="mt-4 font-display text-lg font-extrabold text-vault-text">
                {lang === "es"
                  ? `Sesión activa (${ROLE_DEFINITIONS[selectedRole].shortEs})`
                  : `Session active (${ROLE_DEFINITIONS[selectedRole].shortEn})`}
              </h3>
              <p className="mt-1 font-mono text-xs text-vault-muted">
                {connectedAddressPreview.slice(0, 10)}…
                {connectedAddressPreview.slice(-6)}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
