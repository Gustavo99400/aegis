"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  User,
  Bell,
  Globe,
  Sun,
  Moon,
  CheckCircle2,
  Check,
  Repeat,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import { useAuth } from "@/context/AuthContext";
import { useMockVaults } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { ROLE_DEFINITIONS } from "@/lib/auth";
import { HashBlock, VaultButton } from "@/components/ui/Primitives";
import type { SupportedFiat } from "@/lib/reflector-fx";
import {
  IconBiometricKey,
  IconLocalCurrency,
} from "@/components/brand/AegisIcons";

function SettingsContent() {
  const router = useRouter();
  const { user, updateProfile, logout } = useAuth();
  const {
    setWalletModalOpen,
    preferredFiat,
    setPreferredFiat,
    pushToast,
  } = useMockVaults();
  const { lang, setLang } = useLanguage();
  const { theme, setTheme } = useTheme();

  const [displayName, setDisplayName] = useState(user?.name || "");
  const [org, setOrg] = useState(user?.org || "");
  const [saving, setSaving] = useState(false);
  const [notifFunded, setNotifFunded] = useState(true);
  const [notifProof, setNotifProof] = useState(true);
  const [notifCountdown, setNotifCountdown] = useState(true);

  useEffect(() => {
    if (user) {
      setDisplayName(user.name);
      setOrg(user.org);
    }
  }, [user]);

  if (!user) return null;
  const roleDef = ROLE_DEFINITIONS[user.role];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateProfile({ name: displayName, org });
    setSaving(false);
    if (res.ok) {
      pushToast(
        lang === "es"
          ? "Perfil y preferencias guardados en tu sesión"
          : "Profile & preferences saved to your session",
        "success"
      );
    } else {
      pushToast(res.error || "Error al guardar", "error");
    }
  };

  const handleSignOut = async () => {
    await logout();
    pushToast(
      lang === "es" ? "Sesión cerrada correctamente" : "Signed out",
      "info"
    );
    router.push("/login");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-vault-text">
            {lang === "es" ? "Perfil y ajustes de cuenta" : "Profile & account settings"}
          </h1>
          <p className="mt-1 text-sm text-vault-muted">
            {lang === "es"
              ? "Administra tu identidad, tipo de usuario, método de acceso, notificaciones y apariencia."
              : "Manage your identity, account role, sign-in method, notifications, and theme."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/login">
            <VaultButton
              type="button"
              variant="secondary"
              size="sm"
              icon={<Repeat className="h-4 w-4" />}
            >
              {lang === "es" ? "Cambiar cuenta / rol" : "Switch account / role"}
            </VaultButton>
          </Link>
          <VaultButton
            type="button"
            variant="danger"
            size="sm"
            onClick={handleSignOut}
            icon={<LogOut className="h-4 w-4" />}
          >
            {lang === "es" ? "Cerrar sesión" : "Sign out"}
          </VaultButton>
        </div>
      </div>

      {/* Account Type & Permissions Card */}
      <section className="vault-card mt-7 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 font-display text-lg font-extrabold text-vault-text">
            <ShieldCheck className="h-5 w-5 text-vault-primary-ink" strokeWidth={1.75} />
            <span>
              {lang === "es" ? "Tipo de cuenta asignado" : "Assigned account type"}
            </span>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${roleDef.badgeClasses}`}
          >
            {lang === "es" ? roleDef.labelEs : roleDef.labelEn}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-vault-muted">
          {lang === "es" ? roleDef.summaryEs : roleDef.summaryEn}
        </p>
        <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs text-vault-text">
          {(lang === "es" ? roleDef.permissionsEs : roleDef.permissionsEn).map(
            (p) => (
              <li
                key={p}
                className="flex items-start gap-2 rounded-xl border border-vault-border bg-vault-bg p-3"
              >
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-vault-primary-ink" />
                <span>{p}</span>
              </li>
            )
          )}
        </ul>
      </section>

      <form onSubmit={handleSave} className="mt-6 space-y-6">
        {/* 1. Perfil */}
        <section className="vault-card rounded-2xl p-6">
          <div className="flex items-center gap-2.5 font-display text-lg font-extrabold text-vault-text">
            <User className="h-5 w-5 text-vault-text" strokeWidth={1.75} />
            <span>{lang === "es" ? "Datos de tu perfil" : "Your profile"}</span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-vault-muted">
                {lang === "es" ? "Nombre visible" : "Display name"}
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-vault-border bg-vault-elevated px-3.5 text-sm text-vault-text"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-vault-muted">
                {lang === "es" ? "Organización / Estudio" : "Organization / Studio"}
              </label>
              <input
                type="text"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-vault-border bg-vault-elevated px-3.5 text-sm text-vault-text"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-vault-muted">
                {lang === "es" ? "Correo de acceso" : "Account email"}
              </label>
              <input
                type="email"
                value={user.email}
                disabled
                className="min-h-[46px] w-full rounded-xl border border-vault-border bg-vault-bg px-3.5 text-sm text-vault-muted"
              />
            </div>
          </div>
        </section>

        {/* 2. Cuenta Stellar / Passkey */}
        <section className="vault-card rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 font-display text-lg font-extrabold text-vault-text">
              <IconBiometricKey size={24} />
              <span>
                {lang === "es"
                  ? "Llave Stellar / Passkey vinculada"
                  : "Linked Stellar key / Passkey"}
              </span>
            </div>
            <VaultButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setWalletModalOpen(true)}
            >
              {lang === "es" ? "Vincular Passkey o billetera" : "Link Passkey or wallet"}
            </VaultButton>
          </div>

          <div className="mt-4">
            <HashBlock
              label={
                lang === "es"
                  ? `Dirección pública Stellar (${user.authMethod === "passkey" ? "Passkey secp256r1" : user.walletProvider || "Cuenta verificada"})`
                  : `Stellar public address (${user.authMethod === "passkey" ? "Passkey secp256r1" : user.walletProvider || "Verified account"})`
              }
              value={user.stellarAddress}
            />
          </div>
        </section>

        {/* 3. Notificaciones */}
        <section className="vault-card space-y-3 rounded-2xl p-6">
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
              es: "Avisarme cuando el cliente deposite los fondos en la bóveda",
              en: "Notify me when the client deposits funds into the vault",
            },
            {
              checked: notifProof,
              set: setNotifProof,
              es: "Avisarme cuando se registre una nueva huella de entrega",
              en: "Notify me when a new delivery fingerprint is logged",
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
              className="flex min-h-[50px] cursor-pointer items-center justify-between rounded-xl border border-vault-border bg-vault-elevated/45 px-4 py-3 text-xs sm:text-sm"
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

        {/* 4. Idioma, Tema y Moneda Local */}
        <section className="vault-card grid grid-cols-1 gap-4 rounded-2xl p-6 sm:grid-cols-3">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-vault-muted">
              <Globe className="h-4 w-4" strokeWidth={1.75} />
              <span>{lang === "es" ? "Idioma" : "Language"}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLang("es")}
                className={`min-h-[42px] rounded-xl border text-xs font-bold ${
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
                className={`min-h-[42px] rounded-xl border text-xs font-bold ${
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
                onClick={() => setTheme("light")}
                className={`min-h-[42px] rounded-xl border text-xs font-bold ${
                  theme === "light"
                    ? "border-vault-text bg-vault-text text-vault-bg"
                    : "border-vault-border bg-vault-elevated text-vault-muted"
                }`}
              >
                {lang === "es" ? "Claro" : "Light"}
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={`min-h-[42px] rounded-xl border text-xs font-bold ${
                  theme === "dark"
                    ? "border-vault-text bg-vault-text text-vault-bg"
                    : "border-vault-border bg-vault-elevated text-vault-muted"
                }`}
              >
                {lang === "es" ? "Oscuro" : "Dark"}
              </button>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-vault-muted">
              <IconLocalCurrency size={18} />
              <span>
                {lang === "es" ? "Moneda informativa" : "Reference currency"}
              </span>
            </div>
            <select
              value={preferredFiat}
              onChange={(e) => setPreferredFiat(e.target.value as SupportedFiat)}
              className="min-h-[42px] w-full rounded-xl border border-vault-border bg-vault-elevated px-3 text-xs font-bold text-vault-cyan"
            >
              <option value="BRL">BRL · Real brasileño (Reflector Testnet)</option>
              <option value="MXN">MXN · Peso mexicano (Reflector Testnet)</option>
              <option value="ARS">ARS · Peso argentino (Reflector Testnet)</option>
              <option value="EUR">EUR · Euro (Reflector Testnet)</option>
              <option value="PEN">PEN · Sol peruano (Ref. informativa)</option>
              <option value="COP">COP · Peso colombiano (Ref. informativa)</option>
            </select>
          </div>
        </section>

        <div className="flex justify-end">
          <VaultButton
            type="submit"
            variant="primary"
            loading={saving}
            icon={<CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />}
          >
            {lang === "es" ? "Guardar cambios" : "Save changes"}
          </VaultButton>
        </div>
      </form>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <AuthGuard>
      <SettingsContent />
    </AuthGuard>
  );
}
