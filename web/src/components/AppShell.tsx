"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sun,
  Moon,
  WifiOff,
  CheckCircle2,
  AlertTriangle,
  Info,
  X,
  LogOut,
  Repeat,
  Settings,
  Scale,
  ChevronDown,
  LogIn,
  UserPlus,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useMockVaults } from "@/context/MockVaultContext";
import { getInitials, ROLE_DEFINITIONS } from "@/lib/auth";
import AegisLogo from "@/components/brand/AegisLogo";
import {
  IconGuideConcierge,
  IconNavAgreements,
  IconNavCreate,
  IconNavVerify,
  IconNavReceipts,
  IconNavSettings,
  IconNavHome,
} from "@/components/brand/AegisIcons";
import WalletModal from "@/components/modals/WalletModal";
import AnchorProofModal from "@/components/modals/AnchorProofModal";
import DisputeModal from "@/components/modals/DisputeModal";
import SettlementCelebrationModal from "@/components/modals/SettlementCelebrationModal";
import AegisGuideBot from "@/components/AegisGuideBot";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const { user, isAuthenticated, logout } = useAuth();
  const {
    hydrated,
    guideOpen,
    setGuideOpen,
    isOfflineSimulated,
    setIsOfflineSimulated,
    toasts,
    dismissToast,
    pushToast,
  } = useMockVaults();

  // Only these screens read agreements from localStorage; the rest keep their server HTML.
  const needsLocalData = /^\/(arbiter|dashboard|history|settings|vaults|verify)(\/|$)/.test(pathname);

  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    setAccountMenuOpen(false);
  }, [pathname]);

  const roleDef = user ? ROLE_DEFINITIONS[user.role] : null;

  // Dynamic role-aware desktop navigation
  const desktopLinks = !isAuthenticated
    ? [
        { href: "/verify", label: t.nav.verify },
        { href: "/testnet", label: t.nav.testnet },
      ]
    : user?.role === "arbiter"
    ? [
        {
          href: "/arbiter",
          label: lang === "es" ? "Mesa arbitral" : "Arbiter desk",
        },
        {
          href: "/dashboard",
          label: lang === "es" ? "Acuerdos" : "Agreements",
        },
        { href: "/verify", label: t.nav.verify },
        { href: "/testnet", label: t.nav.testnet },
        { href: "/settings", label: t.nav.settings },
      ]
    : [
        {
          href: "/dashboard",
          label:
            user?.role === "freelancer"
              ? lang === "es"
                ? "Mis cobros"
                : "My payouts"
              : lang === "es"
              ? "Mis acuerdos"
              : "My agreements",
        },
        { href: "/verify", label: t.nav.verify },
        { href: "/testnet", label: t.nav.testnet },
        { href: "/history", label: t.nav.history },
        { href: "/settings", label: t.nav.settings },
      ];

  // Dynamic role-aware mobile navigation
  const mobileLinks = !isAuthenticated
    ? [
        { href: "/", label: t.nav.landing, Icon: IconNavHome },
        {
          href: "/login",
          label: lang === "es" ? "Entrar" : "Sign in",
          Icon: IconNavAgreements,
        },
        {
          href: "/register",
          label: lang === "es" ? "Registro" : "Sign up",
          Icon: IconNavCreate,
        },
        { href: "/verify", label: t.nav.verify, Icon: IconNavVerify },
        { href: "/testnet", label: t.nav.testnet, Icon: IconNavReceipts },
      ]
    : user?.role === "arbiter"
    ? [
        {
          href: "/arbiter",
          label: lang === "es" ? "Arbitraje" : "Arbitrate",
          Icon: IconNavAgreements,
        },
        {
          href: "/dashboard",
          label: lang === "es" ? "Acuerdos" : "Vaults",
          Icon: IconNavReceipts,
        },
        { href: "/verify", label: t.nav.verify, Icon: IconNavVerify },
        { href: "/testnet", label: t.nav.testnet, Icon: IconNavHome },
        { href: "/settings", label: t.nav.settings, Icon: IconNavSettings },
      ]
    : [
        { href: "/dashboard", label: t.nav.dashboard, Icon: IconNavAgreements },
        { href: "/vaults/new", label: t.nav.create, Icon: IconNavCreate },
        { href: "/verify", label: t.nav.verify, Icon: IconNavVerify },
        { href: "/history", label: t.nav.history, Icon: IconNavReceipts },
        { href: "/settings", label: t.nav.settings, Icon: IconNavSettings },
      ];

  const handleSignOut = async () => {
    setAccountMenuOpen(false);
    await logout();
    pushToast(
      lang === "es" ? "Sesión cerrada correctamente" : "Signed out successfully",
      "info"
    );
    router.push("/login");
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-vault-bg pb-24 lg:pb-0">
      {/* Connection Status Banner */}
      {isOfflineSimulated && (
        <div
          role="status"
          className="relative z-40 flex flex-wrap items-center justify-center gap-3 border-b border-vault-amber/30 bg-vault-amber/15 px-4 py-2.5 text-xs font-semibold text-vault-amber"
        >
          <WifiOff className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{t.common.offlineBanner}</span>
          <button
            type="button"
            onClick={() => setIsOfflineSimulated(false)}
            className="rounded-lg border border-vault-amber/40 px-2.5 py-1 text-[11px] hover:bg-vault-amber/20"
          >
            {lang === "es" ? "Reconectar" : "Reconnect"}
          </button>
        </div>
      )}

      {/* Sticky Top Header */}
      <header className="vault-glass sticky top-0 z-40 border-b border-vault-border">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-7">
            <Link
              href="/"
              aria-label="Aegis, inicio"
              className="flex min-h-[44px] items-center"
            >
              <AegisLogo variant="full" size="md" />
            </Link>

            <nav
              aria-label="Principal"
              className="hidden items-center gap-1 lg:flex"
            >
              {desktopLinks.map(({ href, label }) => {
                const active =
                  href === "/" ? pathname === "/" : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`relative inline-flex min-h-[40px] items-center rounded-xl px-3 text-sm font-medium transition-colors duration-150 ${
                      active
                        ? "text-vault-text after:absolute after:inset-x-3 after:-bottom-[13px] after:h-[2px] after:bg-vault-text"
                        : "text-vault-muted hover:text-vault-text"
                    }`}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setGuideOpen(!guideOpen)}
              aria-pressed={guideOpen}
              className={`hidden min-h-[40px] items-center gap-1.5 rounded-xl px-2.5 text-sm font-medium transition-colors md:inline-flex ${
                guideOpen
                  ? "bg-vault-elevated text-vault-text"
                  : "text-vault-muted hover:text-vault-text"
              }`}
            >
              <IconGuideConcierge size={18} />
              <span>{lang === "es" ? "Guía" : "Guide"}</span>
            </button>

            <div
              role="group"
              aria-label={lang === "es" ? "Idioma" : "Language"}
              className="flex items-center rounded-xl border border-vault-border p-0.5"
            >
              {(["es", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={`min-h-[34px] min-w-[34px] rounded-lg px-2 text-[11px] font-semibold uppercase transition-colors ${
                    lang === code
                      ? "bg-vault-text text-vault-bg"
                      : "text-vault-muted hover:text-vault-text"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? lang === "es"
                    ? "Cambiar a modo claro"
                    : "Switch to light mode"
                  : lang === "es"
                  ? "Cambiar a modo oscuro"
                  : "Switch to dark mode"
              }
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-vault-border text-vault-text transition-colors hover:bg-vault-elevated"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>

            {/* Role-Aware Action + Account Menu */}
            {!isAuthenticated || !user || !roleDef ? (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/login"
                  className="vault-press inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-vault-border px-3 text-sm font-medium text-vault-text hover:bg-vault-elevated"
                >
                  <LogIn className="h-4 w-4" strokeWidth={1.75} />
                  <span>{lang === "es" ? "Entrar" : "Sign in"}</span>
                </Link>
                <Link
                  href="/register"
                  className="vault-press hidden min-h-[40px] items-center gap-1.5 rounded-xl bg-vault-primary px-3.5 text-sm font-semibold text-vault-on-primary hover:brightness-105 sm:inline-flex"
                >
                  <UserPlus className="h-4 w-4" strokeWidth={1.75} />
                  <span>{lang === "es" ? "Crear cuenta" : "Sign up"}</span>
                </Link>
              </div>
            ) : (
              <>
                {user.role !== "arbiter" ? (
                  <Link
                    href="/vaults/new"
                    className="vault-press hidden min-h-[40px] items-center rounded-xl bg-vault-primary px-3.5 text-sm font-semibold text-vault-on-primary hover:brightness-105 sm:inline-flex"
                  >
                    {user.role === "freelancer"
                      ? lang === "es"
                        ? "Nueva propuesta"
                        : "New proposal"
                      : t.nav.create}
                  </Link>
                ) : (
                  <Link
                    href="/arbiter"
                    className="vault-press hidden min-h-[40px] items-center gap-1.5 rounded-xl bg-vault-primary px-3.5 text-sm font-semibold text-vault-on-primary hover:brightness-105 sm:inline-flex"
                  >
                    <Scale className="h-4 w-4" strokeWidth={1.75} />
                    <span>{lang === "es" ? "Mesa arbitral" : "Arbiter desk"}</span>
                  </Link>
                )}

                {/* User Account & Role Dropdown */}
                <div ref={menuRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={accountMenuOpen}
                    onClick={() => setAccountMenuOpen((o) => !o)}
                    className="vault-press inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-vault-border bg-vault-surface px-2.5 text-sm font-medium text-vault-text hover:bg-vault-elevated"
                  >
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-vault-text font-mono text-[11px] font-bold text-vault-bg">
                      {getInitials(user.name)}
                    </span>
                    <span className="hidden max-w-[96px] truncate sm:inline">
                      {user.name.split(" ")[0]}
                    </span>
                    <span
                      className={`hidden rounded-full border px-2 py-0.5 text-[10px] font-semibold md:inline-block ${roleDef.badgeClasses}`}
                    >
                      {lang === "es" ? roleDef.shortEs : roleDef.shortEn}
                    </span>
                    <ChevronDown className="h-3.5 w-3.5 text-vault-muted" />
                  </button>

                  {accountMenuOpen && (
                    <div className="vault-card vault-overlay absolute right-0 mt-2 w-72 rounded-2xl p-3 text-sm">
                      <div className="border-b border-vault-border px-2 pb-3 pt-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-extrabold text-vault-text">
                            {user.name}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${roleDef.badgeClasses}`}
                          >
                            {lang === "es" ? roleDef.shortEs : roleDef.shortEn}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-xs text-vault-muted">
                          {user.email}
                        </div>
                        <div className="mt-1.5 font-mono text-[11px] text-vault-muted">
                          {user.stellarAddress.slice(0, 8)}…
                          {user.stellarAddress.slice(-6)}
                        </div>
                      </div>

                      <div className="mt-2 space-y-1">
                        <Link
                          href={roleDef.homeRoute}
                          className="flex min-h-[38px] items-center gap-2.5 rounded-xl px-2.5 text-xs font-semibold text-vault-text hover:bg-vault-elevated"
                        >
                          <IconNavAgreements size={15} />
                          <span>
                            {lang === "es" ? "Mi espacio de trabajo" : "My workspace"}
                          </span>
                        </Link>
                        <Link
                          href="/settings"
                          className="flex min-h-[38px] items-center gap-2.5 rounded-xl px-2.5 text-xs font-semibold text-vault-text hover:bg-vault-elevated"
                        >
                          <Settings className="h-4 w-4 text-vault-muted" />
                          <span>
                            {lang === "es" ? "Perfil y seguridad" : "Profile & security"}
                          </span>
                        </Link>
                        <Link
                          href="/login"
                          className="flex min-h-[38px] items-center gap-2.5 rounded-xl px-2.5 text-xs font-semibold text-vault-text hover:bg-vault-elevated"
                        >
                          <Repeat className="h-4 w-4 text-vault-muted" />
                          <span>
                            {lang === "es"
                              ? "Cambiar de cuenta o rol"
                              : "Switch account or role"}
                          </span>
                        </Link>
                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="flex min-h-[38px] w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-xs font-semibold text-vault-danger hover:bg-vault-danger/10"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>{lang === "es" ? "Cerrar sesión" : "Sign out"}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <div role="status" className="border-b border-vault-border bg-vault-elevated px-4 py-2 text-center text-xs text-vault-text">
        {lang === "es" ? "Simulación local · Cuentas, acuerdos, arbitraje, recibos, verificador, carteras y ZK de demostración. No se mueven fondos ni se verifica ZK. Testnet muestra una copia histórica de evidencia." : "Local simulation · Demo accounts, agreements, arbitration, receipts, verifier, wallets and ZK. No funds move and no ZK is verified. Testnet shows historical evidence."}
      </div>
      {/* Main Content */}
      <main className="relative z-10 flex-1">{hydrated || !needsLocalData ? children : <p role="status" className="p-8">{lang === "es" ? "Cargando acuerdos locales…" : "Loading local agreements…"}</p>}</main>

      {/* Clean End-User Footer with Brand Emblem */}
      <footer className="no-print relative z-10 mt-16 border-t border-vault-border py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-start justify-between gap-6 px-4 text-sm text-vault-muted sm:px-6">
          <div className="flex flex-col gap-3">
            <AegisLogo variant="full" size="sm" />
            <span className="max-w-xs text-xs leading-relaxed">
              {lang === "es"
                ? "Pagos por entregas sobre Stellar con separación estricta de roles (Profesional, Cliente y Árbitro). Demostración local con una copia histórica de evidencia en Testnet."
                : "Milestone payments on Stellar with strict role separation (Freelancer, Client, and Arbiter). Local demo with a historical copy of Testnet evidence."}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="hover:text-vault-text"
            >
              {t.common.guideBtn}
            </button>
            <Link
              href="/testnet"
              className="font-semibold text-vault-success hover:underline"
            >
              {lang === "es" ? "Evidencia Testnet" : "Testnet Proof"}
            </Link>
            <Link href="/verify" className="hover:text-vault-text">
              {t.nav.verify}
            </Link>
            <Link href="/login" className="hover:text-vault-text">
              {lang === "es" ? "Acceso" : "Sign in"}
            </Link>
            <Link href="/settings" className="hover:text-vault-text">
              {t.nav.settings}
            </Link>
          </div>
        </div>
      </footer>

      {/* Native-App Mobile Bottom Navigation (< lg) */}
      <nav
        aria-label="Navegación móvil"
        className="vault-glass fixed bottom-0 left-0 right-0 z-40 border-t border-vault-border px-2 pb-[max(6px,env(safe-area-inset-bottom))] pt-1.5 lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {mobileLinks.map(({ href, label, Icon }) => {
            const active =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative flex min-h-[52px] flex-col items-center justify-center rounded-xl px-1 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? "text-vault-text before:absolute before:inset-x-5 before:top-0 before:h-[2px] before:bg-vault-text"
                    : "text-vault-muted hover:text-vault-text"
                }`}
              >
                <Icon size={18} />
                <span className="mt-0.5 truncate">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Accessible Global Toasts */}
      <div
        aria-live="polite"
        className="fixed right-4 top-20 z-50 flex flex-col gap-2.5 sm:right-6"
      >
        <AnimatePresence>
          {toasts.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.96 }}
              className="vault-card vault-overlay flex max-w-sm items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-vault-text"
            >
              {item.variant === "success" && (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-vault-success"
                  strokeWidth={1.75}
                />
              )}
              {item.variant === "warning" && (
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-vault-amber"
                  strokeWidth={1.75}
                />
              )}
              {item.variant === "error" && (
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-vault-danger"
                  strokeWidth={1.75}
                />
              )}
              {item.variant === "info" && (
                <Info
                  className="h-4 w-4 shrink-0 text-vault-cyan"
                  strokeWidth={1.75}
                />
              )}
              <span className="flex-1">{item.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                aria-label="Cerrar notificación"
                className="rounded-lg p-1 text-vault-muted hover:text-vault-text"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Interactive End-to-End Step-by-Step Guide Bot */}
      <AegisGuideBot />

      {/* Global Modals */}
      <WalletModal />
      <AnchorProofModal />
      <DisputeModal />
      <SettlementCelebrationModal />
    </div>
  );
}
