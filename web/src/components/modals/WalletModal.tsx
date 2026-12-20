"use client";

import React, { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  ShieldCheck,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  useMockVaults,
  type WalletProviderName,
} from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { registerOrConnectPasskey } from "@/lib/webauthn-passkey";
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
  const {
    wallet,
    walletModalOpen,
    setWalletModalOpen,
    connectSimulatedWallet,
  } = useMockVaults();
  const { lang } = useLanguage();
  useEscapeKey(walletModalOpen, () => closeModal());
  const attempt = useRef(0);
  const [notice, setNotice] = useState("");

  const [stepState, setStepState] = useState<"idle" | "connecting" | "success">(
    "idle"
  );
  const [selected, setSelected] = useState<WalletProviderName>("Passkey");
  const [connectedAddressPreview, setConnectedAddressPreview] = useState("");

  if (!walletModalOpen) return null;

  const handlePasskeyConnect = async () => {
    const current = ++attempt.current;
    setNotice("");
    setSelected("Passkey");
    setStepState("connecting");
    const session = await registerOrConnectPasskey(wallet.displayName);
    if (current !== attempt.current) return;
    if (!session) { setStepState("idle"); setNotice(lang === "es" ? "Passkey cancelada o no disponible. No se inició sesión." : "Passkey cancelled or unavailable. No session started."); return; }
    setConnectedAddressPreview(session.smartAccountAddress);
    setStepState("success");
    connectSimulatedWallet("Passkey", session.smartAccountAddress);
    setTimeout(() => {
      setStepState("idle");
      setWalletModalOpen(false);
    }, 1050);
  };

  const handleSelectWallet = (provider: WalletProviderName) => {
    const current = ++attempt.current;
    setNotice("");
    setSelected(provider);
    setStepState("connecting");
    setTimeout(() => {
      if (current !== attempt.current) return;
      setConnectedAddressPreview("SIM-CARTERA-LOCAL");
      setStepState("success");
      connectSimulatedWallet(provider);
      setTimeout(() => {
        setStepState("idle");
        setWalletModalOpen(false);
      }, 1000);
    }, 900);
  };

  const closeModal = () => {
    attempt.current++;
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
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.22 }}
          className="vault-card relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 sm:p-7"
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
                    ? "Entrar a tu cuenta Aegis"
                    : "Sign in to your Aegis account"}
                </h2>
                <p className="text-xs text-vault-muted">
                  {lang === "es"
                    ? "Elige la forma más cómoda para ti. No necesitas recordar contraseñas."
                    : "Choose whichever method feels easiest. No passwords to memorize."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeModal}
              aria-label="Cerrar"
              className="flex h-11 w-11 items-center justify-center rounded-2xl text-vault-muted transition hover:bg-vault-elevated hover:text-vault-text"
            >
              <X className="h-5 w-5" strokeWidth={1.5} />
            </button>
          </div>

          <p role="status" className="mt-4 text-sm text-vault-muted">{lang === "es" ? "Carteras simuladas: ninguna extensión ni fondos reales. La passkey solo confirma acceso local; no despliega una cartera." : "Simulated wallets: no extensions or real funds. Passkey only confirms local access; no wallet is deployed."}</p>
          {notice && <p role="status" className="mt-3 text-sm text-vault-amber">{notice}</p>}
          {stepState === "idle" && (
            <>
              {/* Featured Easy Biometric Sign-in */}
              <button
                type="button"
                onClick={handlePasskeyConnect}
                className="mt-5 flex w-full items-center justify-between gap-3 rounded-2xl border border-vault-text bg-vault-surface p-4 text-left transition hover:border-vault-cyan"
              >
                <div className="flex items-center gap-3.5">
                  <IconBadge tone="cyan" size="md">
                    <IconBiometricKey size={26} />
                  </IconBadge>
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-display text-sm font-extrabold text-vault-text">
                      <span>
                        {lang === "es"
                          ? "Entrar con huella o rostro"
                          : "Sign in with fingerprint or face"}
                      </span>
                      <span className="rounded-full bg-vault-success/20 px-2.5 py-0.5 text-[10px] font-bold text-vault-success">
                        {lang === "es" ? "Más fácil" : "Recommended"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-vault-muted">
                      {lang === "es"
                        ? "Usa Face ID, Touch ID o el desbloqueo de tu computadora. Sin frases complicadas."
                        : "Use Face ID, Touch ID, or device unlock. Zero complicated recovery phrases."}
                    </p>
                  </div>
                </div>
              </button>

              <div className="my-3.5 text-center text-[11px] font-semibold uppercase tracking-wider text-vault-muted">
                {lang === "es"
                  ? "O conecta tu billetera digital"
                  : "Or connect your digital wallet"}
              </div>

              <div className="space-y-2">
                {WALLETS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => handleSelectWallet(w.id)}
                    className="flex min-h-[54px] w-full items-center justify-between rounded-2xl border border-vault-border bg-vault-elevated/50 px-4 py-2.5 text-left transition hover:border-vault-text hover:bg-vault-elevated"
                  >
                    <div>
                      <div className="font-display text-sm font-extrabold text-vault-text">
                        {w.id}
                      </div>
                      <div className="text-xs text-vault-muted">
                        {lang === "es" ? w.taglineEs : w.taglineEn}
                      </div>
                    </div>
                    <span className="rounded-full border border-vault-border bg-vault-surface px-2.5 py-1 text-[10px] font-semibold text-vault-cyan">
                      {lang === "es" ? w.badgeEs : w.badgeEn}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-4 rounded-2xl border border-vault-border bg-vault-elevated/40 p-3.5 text-xs text-vault-muted">
                <div className="flex items-center gap-2 font-semibold text-vault-text">
                  <ShieldCheck
                    className="h-4 w-4 text-vault-success"
                    strokeWidth={1.75}
                  />
                  <span>
                    {lang === "es"
                      ? "Demostración sin fondos reales"
                      : "Demo without real funds"}
                  </span>
                </div>
                <p className="mt-1 leading-relaxed">
                  {lang === "es"
                    ? "Ningún pago sale sin tu aprobación expresa. Aegis nunca puede mover tus fondos por su cuenta."
                    : "No payment ever moves without your confirmation. Aegis can never touch your balance on its own."}
                </p>
              </div>
            </>
          )}

          {stepState === "connecting" && (
            <div className="py-10 text-center">
              <Loader2
                className="mx-auto h-11 w-11 animate-spin text-vault-cyan"
                strokeWidth={1.5}
              />
              <h3 className="mt-4 font-display text-lg font-extrabold text-vault-text">
                {selected === "Passkey"
                  ? lang === "es"
                    ? "Confirmando tu huella o rostro..."
                    : "Confirming your fingerprint or face..."
                  : lang === "es"
                  ? `Conectando con ${selected}...`
                  : `Connecting to ${selected}...`}
              </h3>
            </div>
          )}

          {stepState === "success" && (
            <div className="py-10 text-center">
              <CheckCircle2
                className="mx-auto h-12 w-12 text-vault-success"
                strokeWidth={1.5}
              />
              <h3 className="mt-4 font-display text-lg font-extrabold text-vault-text">
                {lang === "es"
                  ? "Sesión simulada activa"
                  : "Simulated session active"}
              </h3>
              <p className="mt-1 font-mono text-xs text-vault-cyan">
                {connectedAddressPreview.slice(0, 10)}...
                {connectedAddressPreview.slice(-6)}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
