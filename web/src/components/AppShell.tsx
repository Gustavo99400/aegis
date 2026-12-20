"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { WifiOff, CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useMockVaults } from "@/context/MockVaultContext";
import { ROLE_DEFINITIONS } from "@/lib/auth";
import AegisLogo from "@/components/brand/AegisLogo";
import { Icono } from "@/components/brand/Iconos";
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
  const { user, logout } = useAuth();
  const {
    hydrated,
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
  const footerRef = useRef<HTMLElement | null>(null);

  // Eleva los controles flotantes (Luma y botón de salto) por encima del pie al llegar al final
  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    let raf = 0;
    const syncLift = () => {
      raf = 0;
      const rect = footer.getBoundingClientRect();
      const overlap = Math.max(0, window.innerHeight - rect.top);
      document.documentElement.style.setProperty(
        "--footer-lift",
        `${Math.ceil(overlap)}px`
      );
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(syncLift);
    };
    syncLift();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const obs = new ResizeObserver(schedule);
    obs.observe(footer);
    obs.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      obs.disconnect();
      document.documentElement.style.removeProperty("--footer-lift");
    };
  }, [pathname]);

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

  const es = lang === "es";
  const enPortada = pathname === "/";
  const enAcceso = pathname === "/login" || pathname === "/register";
  const marco = enPortada ? "marco" : enAcceso ? "marco acotado" : "marco interior";

  // La navegación depende de la sesión; lo menos usado vive en el menú Cuenta.
  const inicio = { href: "/", label: es ? "Inicio" : "Home" };
  const acuerdos = { href: "/dashboard", label: es ? "Acuerdos" : "Agreements" };
  const links = !user
    ? [
        inicio,
        { href: "/login", label: es ? "Iniciar sesión" : "Sign in" },
        { href: "/register", label: es ? "Crear cuenta" : "Sign up" },
      ]
    : user.role === "arbiter"
    ? [inicio, acuerdos, { href: "/arbiter", label: es ? "Mesa arbitral" : "Arbiter desk" }]
    : [inicio, acuerdos, { href: "/vaults/new", label: es ? "Crear" : "Create" }];
  const activo = (href: string) => (href === "/" ? enPortada : pathname.startsWith(href));

  const cuentaLinks = [
    { href: "/settings", label: es ? "Perfil y seguridad" : "Profile and security" },
    ...(user?.role === "arbiter" ? [] : [{ href: "/history", label: t.nav.history }]),
    { href: "/verify", label: t.nav.verify },
    { href: "/testnet", label: t.nav.testnet },
    { href: "/login?cambiar=1", label: es ? "Cambiar de cuenta" : "Switch account" },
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
    <div className="relative flex min-h-screen flex-col bg-vault-bg">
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

      <header className="cabecera no-print">
        <div className={marco}>
          <Link href="/" aria-label={es ? "Aegis, inicio" : "Aegis, home"} className="flex min-h-[44px] items-center">
            <AegisLogo />
          </Link>

          <nav aria-label={es ? "Principal" : "Main"}>
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={href === "/register" ? "paso crea" : "paso"}
                aria-current={activo(href) ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="ajustes">
            <button
              type="button"
              className="tema"
              lang={es ? "en" : "es"}
              aria-label={es ? "EN, switch to English" : "ES, cambiar a español"}
              title={es ? "Switch to English" : "Cambiar a español"}
              onClick={() => setLang(es ? "en" : "es")}
            >
              <Icono nombre="idioma" size={22} />
            </button>
            <button
              type="button"
              className="tema"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? (es ? "Usar tema claro" : "Use light theme") : (es ? "Usar tema oscuro" : "Use dark theme")}
              title={theme === "dark" ? (es ? "Usar tema claro" : "Use light theme") : (es ? "Usar tema oscuro" : "Use dark theme")}
            >
              <Icono nombre={theme === "dark" ? "sol" : "luna"} size={22} />
            </button>
            {user && roleDef && (
              <div
                ref={menuRef}
                className="relative"
                onKeyDown={(e) => {
                  if (e.key !== "Escape" || !accountMenuOpen) return;
                  setAccountMenuOpen(false);
                  menuRef.current?.querySelector("button")?.focus();
                }}
              >
                <button
                  type="button"
                  className="tema perfil"
                  aria-label={es ? `Cuenta de ${user.name}` : `${user.name}'s account`}
                  title={`${user.name} · ${es ? roleDef.shortEs : roleDef.shortEn}`}
                  aria-controls="menu-cuenta"
                  aria-expanded={accountMenuOpen}
                  onClick={() => setAccountMenuOpen((o) => !o)}
                >
                  <svg
                    width={22}
                    height={22}
                    viewBox="0 0 32 32"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="16" cy="7.2" r="4.1" fill="var(--trazo)" />
                    <path
                      d="M12.4 13.4H15.3L10 28.5H6.8ZM16.7 13.4H19.6L25.2 28.5H22Z"
                      fill="var(--trazo)"
                    />
                    <circle cx="16" cy="23.6" r="3.4" fill="var(--grana)" />
                  </svg>
                  <span className="perfil-nombre">{user.name.split(" ")[0]}</span>
                  <Icono nombre="despliega" size={14} />
                </button>
                {accountMenuOpen && (
                  <div id="menu-cuenta" className="vault-overlay absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-40px)] rounded border border-trazo bg-vault-bg p-4">
                    <p className="break-words font-bold">{user.name}</p>
                    <p className="break-words text-vault-muted">{user.email}</p>
                    <p className="mt-1">{es ? roleDef.labelEs : roleDef.labelEn}</p>
                    <div className="mt-3 border-t border-vault-border pt-2">
                      {cuentaLinks.map(({ href, label }) => (
                        <Link key={href} href={href} className="block py-2.5 hover:underline">
                          {label}
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={handleSignOut}
                        className="block w-full py-2.5 text-left font-semibold hover:underline"
                      >
                        {es ? "Cerrar sesión" : "Sign out"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative flex-1">{hydrated || !needsLocalData ? children : <p role="status" className="p-8">{lang === "es" ? "Cargando acuerdos locales…" : "Loading local agreements…"}</p>}</main>

      {/* Único aviso de demostración de la web */}
      <footer
        ref={footerRef}
        className={`pie no-print ${enPortada || enAcceso ? "" : "mt-16 border-t border-vault-border"}`}
      >
        <div className={marco}>
          <p>
            {es
              ? "Aegis. Simulación local: no mueve dinero real."
              : "Aegis. Local simulation: no real money moves."}
          </p>
          <nav aria-label={es ? "Pie" : "Footer"}>
            <Link href="/#como-funciona">{es ? "Cómo funciona" : "How it works"}</Link>
            <Link href="/#costo">{es ? "Costo" : "Cost"}</Link>
            <Link href="/#preguntas">{es ? "Preguntas" : "Questions"}</Link>
            <Link href="/verify">{t.nav.verify}</Link>
            <Link href="/testnet">{t.nav.testnet}</Link>
          </nav>
        </div>
      </footer>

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

      {/* Luma: aparece en toda la web (solo preguntas sin sesión; guía visual paso a paso al iniciar sesión) */}
      <AegisGuideBot />

      {/* Global Modals */}
      <WalletModal />
      <AnchorProofModal />
      <DisputeModal />
      <SettlementCelebrationModal />
    </div>
  );
}
