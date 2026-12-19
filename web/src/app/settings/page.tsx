"use client";

import React, { useState } from "react";
import {
  User,
  Bell,
  Globe,
  Sun,
  Moon,
  CheckCircle2,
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
    pushToast,
  } = useMockVaults();
  const { lang, setLang } = useLanguage();
  const { theme, setTheme } = useTheme();

  const [displayName, setDisplayName] = useState(wallet.displayName);
  const [email, setEmail] = useState("equipo@aegis.studio");
  const [notifFunded, setNotifFunded] = useState(true);
  const [notifProof, setNotifProof] = useState(true);
  const [notifCountdown, setNotifCountdown] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    pushToast(
      lang === "es"
        ? "Tus preferencias se guardaron correctamente"
        : "Your preferences have been saved",
      "success"
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-vault-text">
        {lang === "es" ? "Ajustes de tu cuenta" : "Your account settings"}
      </h1>
      <p className="mt-1 text-sm text-vault-muted">
        {lang === "es"
          ? "Personaliza tu nombre, método de acceso, avisos por correo, moneda local y colores."
          : "Customize your name, sign-in method, email alerts, local currency, and theme."}
      </p>

      <form onSubmit={handleSave} className="mt-8 space-y-6">
        {/* 1. Perfil */}
        <section className="vault-card rounded-3xl p-6">
          <div className="flex items-center gap-2.5 font-display text-lg font-extrabold text-vault-text">
            <User className="h-5 w-5 text-vault-text" strokeWidth={1.75} />
            <span>{lang === "es" ? "Tus datos" : "Your profile"}</span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-vault-muted">
                {lang === "es"
                  ? "Cómo te verán tus clientes o profesionales"
                  : "Name shown to your clients or freelancers"}
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="min-h-[46px] w-full rounded-2xl border border-vault-border bg-vault-elevated px-4 text-sm text-vault-text"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-vault-muted">
                {lang === "es"
                  ? "Correo para recibir comprobantes y avisos"
                  : "Email for receipts & payment alerts"}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-[46px] w-full rounded-2xl border border-vault-border bg-vault-elevated px-4 text-sm text-vault-text"
              />
            </div>
          </div>
        </section>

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

        {/* 3. Avisos */}
        <section className="vault-card space-y-3 rounded-3xl p-6">
          <div className="flex items-center gap-2.5 font-display text-lg font-extrabold text-vault-text">
            <Bell className="h-5 w-5 text-vault-amber" strokeWidth={1.75} />
            <span>
              {lang === "es"
                ? "Avisos automáticos por correo"
                : "Automatic email notifications"}
            </span>
          </div>

          {[
            {
              checked: notifFunded,
              set: setNotifFunded,
              es: "Avisarme al instante cuando el cliente deposite el dinero en la bóveda",
              en: "Notify me as soon as the client deposits funds into the vault",
            },
            {
              checked: notifProof,
              set: setNotifProof,
              es: "Avisarme cuando se registre una nueva entrega lista para revisar",
              en: "Notify me when a new delivery is logged and ready for review",
            },
            {
              checked: notifCountdown,
              set: setNotifCountdown,
              es: "Avisarme 24 horas antes de que venza un plazo de revisión",
              en: "Remind me 24 hours before a review window closes",
            },
          ].map((item, idx) => (
            <label
              key={idx}
              className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-2xl border border-vault-border bg-vault-elevated/45 px-4 py-3 text-xs sm:text-sm"
            >
              <span className="font-medium text-vault-text">
                {lang === "es" ? item.es : item.en}
              </span>
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(e) => item.set(e.target.checked)}
                className="h-5 w-5 rounded accent-vault-primary"
              />
            </label>
          ))}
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

        <div className="flex justify-end">
          <VaultButton
            type="submit"
            variant="primary"
            icon={<CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />}
          >
            {lang === "es" ? "Guardar cambios" : "Save changes"}
          </VaultButton>
        </div>
      </form>
    </div>
  );
}
