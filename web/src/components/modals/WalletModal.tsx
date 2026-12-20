"use client";

import React, { useEffect, useRef, useState } from "react";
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
import { useEscapeKey } from "@/lib/useEscapeKey";

const WALLETS: {
  id: WalletProviderName;
  taglineEs: string;
  taglineEn: string;
  badgeEs: string;
  badgeEn: string;
}[] = [
  {
    id: "Freighter",
    taglineEs: "Simulación Freighter para navegador",
    taglineEn: "Simulated Freighter browser wallet",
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
  useEscapeKey(walletModalOpen, () => closeModal());
  // Current sign-in attempt; aborting it discards a late answer.
  const attempt = useRef<AbortController | null>(null);
  const [notice, setNotice] = useState("");

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    user?.role || "freelancer"
  );
  const [stepState, setStepState] = useState<"idle" | "connecting" | "success">(
    "idle"
  );
  const [selectedProvider, setSelectedProvider] =
    useState<WalletProviderName>("Passkey");
  const [connectedAddressPreview, setConnectedAddressPreview] = useState("");

  // Start from the role of the current account each time the dialog opens.
  useEffect(() => {
    if (walletModalOpen && user) setSelectedRole(user.role);
  }, [walletModalOpen, user]);

  if (!walletModalOpen) return null;

  const runAttempt = async (
    provider: WalletProviderName,
    login: (signal: AbortSignal) => ReturnType<typeof loginWithPasskey>,
    failure: string
  ) => {
    attempt.current?.abort();
    const current = new AbortController();
    attempt.current = current;
    setNotice("");
    setSelectedProvider(provider);
    setStepState("connecting");
    const res = await login(current.signal);
    if (current.signal.aborted) return;
    if (!res.ok || !res.user) {
      setStepState("idle");
      setNotice(failure);
      return;
    }
    setConnectedAddressPreview(res.user.stellarAddress);
    setStepState("success");
    setTimeout(() => {
      if (current.signal.aborted) return;
      setStepState("idle");
      setWalletModalOpen(false);
    }, 950);
  };

  const handlePasskeyConnect = () =>
    runAttempt(
      "Passkey",
      (signal) =>
        loginWithPasskey(
          selectedRole,
          user?.role === selectedRole ? user.name : undefined,
          signal
        ),
      lang === "es"
        ? "Passkey cancelada o no disponible. No se inició sesión."
        : "Passkey cancelled or unavailable. No session started."
    );

  const handleSelectWallet = (provider: WalletProviderName) =>
    runAttempt(
      provider,
      (signal) => loginWithWallet(provider, selectedRole, undefined, signal),
      lang === "es"
        ? "No se pudo abrir la sesión simulada."
        : "The simulated session could not be opened."
    );

  const closeModal = () => {
    attempt.current?.abort();
    setNotice("");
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
                    ? "Entrar con Passkey o cartera (simulación)"
                    : "Sign in with Passkey or wallet (simulation)"}
                </h2>
                <p className="text-xs text-vault-muted">
                  {lang === "es"
                    ? "Elige el tipo de cuenta. Se abre una sesión de prueba con ese rol."
                    : "Choose the account type. A test session opens with that role."}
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

          <p role="status" className="mt-4 text-sm text-vault-muted">{lang === "es" ? "Carteras simuladas: ninguna extensión ni fondos reales. La passkey solo confirma acceso local; no despliega una cartera." : "Simulated wallets: no extensions or real funds. Passkey only confirms local access; no wallet is deployed."}</p>
          {notice && <p role="status" className="mt-3 text-sm text-vault-amber">{notice}</p>}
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
                        ? "Confirma el acceso en este dispositivo; no crea una cartera."
                        : "Confirms access on this device; it does not create a wallet."}
                    </p>
                  </div>
                </div>
              </button>

              <div className="my-3.5 text-center text-[11px] font-semibold uppercase tracking-wider text-vault-muted">
                {lang === "es"
                  ? "O usa una cartera simulada"
                  : "Or use a simulated wallet"}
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
                    ? "Confirmando la passkey en este dispositivo…"
                    : "Confirming the passkey on this device…"
                  : lang === "es"
                  ? `Abriendo sesión simulada de ${selectedProvider}…`
                  : `Opening a simulated ${selectedProvider} session…`}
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
                  ? `Sesión simulada activa (${ROLE_DEFINITIONS[selectedRole].shortEs})`
                  : `Simulated session active (${ROLE_DEFINITIONS[selectedRole].shortEn})`}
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
