"use client";

import React from "react";
import {
  Globe,
  Sun,
  Moon,
} from "lucide-react";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { HashBlock, VaultButton } from "@/components/ui/Primitives";
import type { SupportedFiat } from "@/lib/reflector-fx";
import {
  IconBiometricKey,
  IconLocalCurrency,
} from "@/components/brand/AegisIcons";

export default function SettingsPage() {
  const {
    wallet,
    setWalletModalOpen,
    disconnectSimulatedWallet,
    preferredFiat,
    setPreferredFiat,
  } = useMockVaults();
  const { lang, setLang } = useLanguage();
  const { theme, setTheme } = useTheme();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-vault-text">
        {lang === "es" ? "Ajustes de tu cuenta" : "Your account settings"}
      </h1>
      <p className="mt-1 text-sm text-vault-muted">
        {lang === "es"
          ? "Preferencias locales: acceso simulado, idioma, moneda de referencia y colores. Se aplican al elegirlas."
          : "Local preferences: simulated access, language, reference currency and theme. Changes apply immediately."}
      </p>

      <div className="mt-8 space-y-6">
        {/* 2. Cuenta de cobro y pago */}
        <section className="vault-card rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 font-display text-lg font-extrabold text-vault-text">
              <IconBiometricKey size={24} />
              <span>
                {lang === "es"
                  ? "Tu cuenta para recibir y enviar pagos"
                  : "Your account for receiving & sending payments"}
              </span>
            </div>
            {wallet.connected ? (
              <div className="flex gap-2">
                <VaultButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setWalletModalOpen(true)}
                >
                  {lang === "es" ? "Cambiar acceso" : "Switch account"}
                </VaultButton>
                <VaultButton
                  type="button"
                  variant="danger"
                  size="sm"
                  onClick={disconnectSimulatedWallet}
                >
                  {lang === "es" ? "Cerrar sesión" : "Sign out"}
                </VaultButton>
              </div>
            ) : (
              <VaultButton
                type="button"
                variant="primary"
                size="sm"
                onClick={() => setWalletModalOpen(true)}
              >
                {lang === "es" ? "Entrar a mi cuenta" : "Sign in"}
              </VaultButton>
            )}
          </div>

          <div className="mt-4">
            <HashBlock
              label={
                wallet.connected
                  ? lang === "es"
                    ? `Identificador de tu cuenta (${wallet.provider === "Passkey" ? "Huella / Rostro" : wallet.provider})`
                    : `Your account identifier (${wallet.provider === "Passkey" ? "Fingerprint / Face" : wallet.provider})`
                  : lang === "es"
                  ? "Última cuenta utilizada (Sesión cerrada)"
                  : "Last used account (Signed out)"
              }
              value={wallet.address}
            />
          </div>
        </section>

        {/* 4. Idioma, Apariencia y Moneda Local */}
        <section className="vault-card grid grid-cols-1 gap-4 rounded-3xl p-6 sm:grid-cols-3">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-vault-muted">
              <Globe className="h-4 w-4" strokeWidth={1.75} />
              <span>{lang === "es" ? "Idioma" : "Language"}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLang("es")}
                className={`min-h-[44px] rounded-2xl border text-xs font-bold ${
                  lang === "es"
                    ? "border-vault-text bg-vault-text text-vault-bg"
                    : "border-vault-border bg-vault-elevated text-vault-muted"
                }`}
              >
                Español
              </button>
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`min-h-[44px] rounded-2xl border text-xs font-bold ${
                  lang === "en"
                    ? "border-vault-text bg-vault-text text-vault-bg"
                    : "border-vault-border bg-vault-elevated text-vault-muted"
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-vault-muted">
              {theme === "dark" ? (
                <Moon className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Sun className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span>{lang === "es" ? "Colores" : "Theme"}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={`min-h-[44px] rounded-2xl border text-xs font-bold ${
                  theme === "dark"
                    ? "border-vault-text bg-vault-text text-vault-bg"
                    : "border-vault-border bg-vault-elevated text-vault-muted"
                }`}
              >
                {lang === "es" ? "Oscuro" : "Dark"}
              </button>
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={`min-h-[44px] rounded-2xl border text-xs font-bold ${
                  theme === "light"
                    ? "border-vault-text bg-vault-text text-vault-bg"
                    : "border-vault-border bg-vault-elevated text-vault-muted"
                }`}
              >
                {lang === "es" ? "Claro" : "Light"}
              </button>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-vault-muted">
              <IconLocalCurrency size={18} />
              <span>
                {lang === "es" ? "Tu moneda local" : "Your local currency"}
              </span>
            </div>
            <select
              value={preferredFiat}
              onChange={(e) => setPreferredFiat(e.target.value as SupportedFiat)}
              className="min-h-[44px] w-full rounded-2xl border border-vault-border bg-vault-elevated px-3 text-xs font-bold text-vault-cyan"
            >
              <option value="PEN">PEN · Sol peruano (S/)</option>
              <option value="COP">COP · Peso colombiano ($)</option>
              <option value="BRL">BRL · Real brasileño (R$)</option>
              <option value="MXN">MXN · Peso mexicano ($)</option>
              <option value="ARS">ARS · Peso argentino ($)</option>
              <option value="EUR">EUR · Euro (€)</option>
            </select>
          </div>
        </section>

      </div>
    </div>
  );
}
