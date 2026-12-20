"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Sun,
  Moon,
  Wallet,
  WifiOff,
  CheckCircle2,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import { useMockVaults } from "@/context/MockVaultContext";
import AegisLogo from "@/components/brand/AegisLogo";
import {
  IconGuideConcierge,
  IconNavAgreements,
  IconNavCreate,
  IconNavVerify,
  IconNavReceipts,
  IconNavSettings,
} from "@/components/brand/AegisIcons";
import WalletModal from "@/components/modals/WalletModal";
import AnchorProofModal from "@/components/modals/AnchorProofModal";
import DisputeModal from "@/components/modals/DisputeModal";
import SettlementCelebrationModal from "@/components/modals/SettlementCelebrationModal";
import AegisGuideBot from "@/components/AegisGuideBot";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const {
    hydrated,
    wallet,
    setWalletModalOpen,
    guideOpen,
    setGuideOpen,
    isOfflineSimulated,
    setIsOfflineSimulated,
    toasts,
    dismissToast,
  } = useMockVaults();

  // Only these screens read agreements from localStorage; the rest keep their server HTML.
  const needsLocalData = /^\/(dashboard|history|settings|vaults|verify)(\/|$)/.test(pathname);

  // Desktop: text links only; the logo is the way home and "Crear acuerdo" is the
  // header's one primary action (Talonario: the signal colour is spent on actions).
  const desktopLinks = [
    { href: "/dashboard", label: t.nav.dashboard },
    { href: "/verify", label: t.nav.verify },
    { href: "/testnet", label: t.nav.testnet },
    { href: "/history", label: t.nav.history },
    { href: "/settings", label: t.nav.settings },
  ];

  const mobileLinks = [
    { href: "/dashboard", label: t.nav.dashboard, Icon: IconNavAgreements },
    { href: "/vaults/new", label: t.nav.create, Icon: IconNavCreate },
    { href: "/verify", label: t.nav.verify, Icon: IconNavVerify },
    { href: "/history", label: t.nav.history, Icon: IconNavReceipts },
    { href: "/settings", label: t.nav.settings, Icon: IconNavSettings },
  ];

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
          <div className="flex items-center gap-8">
            <Link href="/" aria-label="Aegis, inicio" className="flex min-h-[44px] items-center">
              <AegisLogo variant="full" size="md" />
            </Link>

            <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
              {desktopLinks.map(({ href, label }) => {
                const active = pathname.startsWith(href);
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
                guideOpen ? "bg-vault-elevated text-vault-text" : "text-vault-muted hover:text-vault-text"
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
                    lang === code ? "bg-vault-text text-vault-bg" : "text-vault-muted hover:text-vault-text"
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
                  ? lang === "es" ? "Cambiar a modo claro" : "Switch to light mode"
                  : lang === "es" ? "Cambiar a modo oscuro" : "Switch to dark mode"
              }
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-vault-border text-vault-text transition-colors hover:bg-vault-elevated"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>

            <Link
              href="/vaults/new"
              className="vault-press hidden min-h-[40px] items-center rounded-xl bg-vault-primary px-3.5 text-sm font-semibold text-vault-on-primary hover:brightness-105 sm:inline-flex"
            >
              {t.nav.create}
            </Link>

            <button
              type="button"
              onClick={() => setWalletModalOpen(true)}
              className={`vault-press inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-sm font-medium ${
                wallet.connected
                  ? "border border-vault-border text-vault-text hover:bg-vault-elevated"
                  : "bg-vault-text text-vault-bg hover:bg-vault-text/85"
              }`}
            >
              {wallet.connected ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-vault-success" />
                  <span className="max-w-[110px] truncate">
                    {wallet.displayName.split(" ")[0]}
                  </span>
                </>
              ) : (
                <>
                  <Wallet className="h-4 w-4" strokeWidth={1.75} />
                  <span>{t.common.connectWallet}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <div role="status" className="border-b border-vault-border bg-vault-elevated px-4 py-2 text-center text-xs text-vault-text">
        {lang === "es" ? "Simulación local · Acuerdos, recibos, verificador, carteras y ZK de demostración. No se mueven fondos ni se verifica ZK. Testnet muestra una copia histórica de evidencia." : "Local simulation · Demo agreements, receipts, verifier, wallets and ZK. No funds move and no ZK is verified. Testnet shows historical evidence."}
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
                ? "Pagos por entregas en USDC sobre Stellar. Prototipo del Build Your Bridge Hackathon; los datos de la app son de ejemplo."
                : "Milestone payments in USDC on Stellar. A Build Your Bridge Hackathon prototype; app data is sample data."}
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
            <Link href="/testnet" className="font-semibold text-vault-success hover:underline">
              {lang === "es" ? "Evidencia Testnet" : "Testnet Proof"}
            </Link>
            <Link href="/verify" className="hover:text-vault-text">
              {t.nav.verify}
            </Link>
            <Link href="/history" className="hover:text-vault-text">
              {t.nav.history}
            </Link>
            <Link href="/settings" className="hover:text-vault-text">
              {t.nav.settings}
            </Link>
          </div>
        </div>
      </footer>

      {/* Native-App Mobile Bottom Navigation (< lg) with Custom Icons */}
      <nav
        aria-label="Navegación móvil"
        className="vault-glass fixed bottom-0 left-0 right-0 z-40 border-t border-vault-border px-2 pb-[max(6px,env(safe-area-inset-bottom))] pt-1.5 lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {mobileLinks.map(({ href, label, Icon }) => {
            const active = pathname.startsWith(href);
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
