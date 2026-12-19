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
  IconNavHome,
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
    wallet,
    setWalletModalOpen,
    guideOpen,
    setGuideOpen,
    isOfflineSimulated,
    setIsOfflineSimulated,
    toasts,
    dismissToast,
  } = useMockVaults();

  const desktopLinks = [
    { href: "/", label: t.nav.landing, Icon: IconNavHome },
    { href: "/dashboard", label: t.nav.dashboard, Icon: IconNavAgreements },
    { href: "/vaults/new", label: t.nav.create, Icon: IconNavCreate },
    { href: "/verify", label: t.nav.verify, Icon: IconNavVerify },
    { href: "/testnet", label: t.nav.testnet, Icon: IconNavVerify },
    { href: "/history", label: t.nav.history, Icon: IconNavReceipts },
    { href: "/settings", label: t.nav.settings, Icon: IconNavSettings },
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
      {/* Subtle Ambient Dot Grid & Fine Grain */}
      <div className="vault-dot-grid pointer-events-none fixed inset-0 z-0" />
      <div className="vault-noise pointer-events-none fixed inset-0 z-0" />

      {/* Connection Status Banner */}
      {isOfflineSimulated && (
        <div
          role="status"
          className="relative z-40 flex flex-wrap items-center justify-center gap-3 border-b border-[#F5B84B]/30 bg-[#F5B84B]/15 px-4 py-2.5 text-xs font-semibold text-[#F5B84B]"
        >
          <WifiOff className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span>{t.common.offlineBanner}</span>
          <button
            type="button"
            onClick={() => setIsOfflineSimulated(false)}
            className="rounded-lg border border-[#F5B84B]/40 px-2.5 py-1 text-[11px] hover:bg-[#F5B84B]/20"
          >
            {lang === "es" ? "Reconectar" : "Reconnect"}
          </button>
        </div>
      )}

      {/* Sticky Top Header */}
      <header className="vault-glass sticky top-0 z-40 border-b border-vault-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Official Bespoke AEGIS Brand Logo */}
          <Link href="/" className="flex min-h-[44px] items-center pr-2">
            <AegisLogo
              variant="full"
              size="md"
              animated
              subtitle={lang === "es" ? "Pagos Protegidos" : "Protected Payments"}
            />
          </Link>

          {/* Desktop Navigation with Bespoke Duotone Icons */}
          <nav
            aria-label="Principal"
            className="hidden items-center gap-1 lg:flex"
          >
            {desktopLinks.map(({ href, label, Icon }) => {
              const active =
                href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border border-[#5B6CFF]/35 bg-[#5B6CFF]/15 text-[#22D3EE]"
                      : "text-vault-muted hover:bg-vault-elevated hover:text-vault-text"
                  }`}
                >
                  <Icon size={16} />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: Guide Button, Language, Theme, Account */}
          <div className="flex items-center gap-2">
            {/* Step-by-Step Guide Trigger */}
            <button
              type="button"
              onClick={() => setGuideOpen(!guideOpen)}
              className={`hidden min-h-[40px] items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-xs font-bold transition sm:inline-flex ${
                guideOpen
                  ? "border-[#22D3EE] bg-[#22D3EE]/20 text-[#22D3EE]"
                  : "border-[#22D3EE]/35 bg-[#22D3EE]/10 text-[#22D3EE] hover:bg-[#22D3EE]/20"
              }`}
            >
              <IconGuideConcierge size={18} />
              <span>{lang === "es" ? "Guía" : "Guide"}</span>
            </button>

            {/* ES / EN Toggle */}
            <div
              role="group"
              aria-label="Selector de idioma"
              className="flex items-center rounded-2xl border border-vault-border bg-vault-elevated p-1 text-xs"
            >
              {(["es", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`min-h-[34px] min-w-[34px] rounded-xl px-2 font-mono text-[11px] font-bold uppercase transition ${
                    lang === code
                      ? "bg-[#5B6CFF] text-white"
                      : "text-vault-muted hover:text-vault-text"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            {/* Dark / Light Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? "Cambiar a modo claro"
                  : "Cambiar a modo oscuro"
              }
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-vault-border bg-vault-elevated text-vault-text transition hover:border-[#22D3EE]"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-[#F5B84B]" strokeWidth={1.75} />
              ) : (
                <Moon className="h-4 w-4 text-[#5B6CFF]" strokeWidth={1.75} />
              )}
            </button>

            {/* Account Button */}
            <button
              type="button"
              onClick={() => setWalletModalOpen(true)}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-3.5 py-2 text-xs font-semibold transition ${
                wallet.connected
                  ? "border border-[#34D399]/35 bg-[#34D399]/10 text-vault-text hover:border-[#34D399]"
                  : "bg-[#5B6CFF] text-white shadow-[0_8px_22px_-6px_rgba(91,108,255,0.65)] hover:brightness-110"
              }`}
            >
              {wallet.connected ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-[#34D399]" />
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

      {/* Main Content */}
      <main className="relative z-10 flex-1">{children}</main>

      {/* Clean End-User Footer with Brand Emblem */}
      <footer className="no-print relative z-10 mt-12 border-t border-vault-border bg-vault-surface/50 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-vault-muted sm:px-6">
          <div className="flex items-center gap-3">
            <AegisLogo variant="full" size="sm" />
            <span className="hidden sm:inline">·</span>
            <span className="hidden sm:inline">
              {lang === "es"
                ? "Acuerdos y pagos protegidos paso a paso"
                : "Step-by-step protected agreements & payments"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="font-semibold text-[#22D3EE] hover:underline"
            >
              {t.common.guideBtn}
            </button>
            <Link href="/testnet" className="font-semibold text-[#34D399] hover:underline">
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
        className="vault-glass fixed bottom-0 left-0 right-0 z-40 border-t border-vault-border px-2 py-1.5 lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
          {mobileLinks.map(({ href, label, Icon }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl px-1 py-1 text-[10px] font-semibold transition ${
                  active
                    ? "bg-[#5B6CFF]/15 text-[#22D3EE]"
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
              className="vault-card flex max-w-sm items-center gap-3 rounded-2xl px-4 py-3 text-xs font-semibold text-vault-text"
            >
              {item.variant === "success" && (
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-[#34D399]"
                  strokeWidth={1.75}
                />
              )}
              {item.variant === "warning" && (
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-[#F5B84B]"
                  strokeWidth={1.75}
                />
              )}
              {item.variant === "error" && (
                <AlertTriangle
                  className="h-4 w-4 shrink-0 text-[#FF6B6B]"
                  strokeWidth={1.75}
                />
              )}
              {item.variant === "info" && (
                <Info
                  className="h-4 w-4 shrink-0 text-[#22D3EE]"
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
