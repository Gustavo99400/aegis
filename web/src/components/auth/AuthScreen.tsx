"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  Check,
  ArrowRight,
  Fingerprint,
  Briefcase,
  Building2,
  Scale,
  AlertCircle,
  KeyRound,
  UserPlus,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useMockVaults } from "@/context/MockVaultContext";
import {
  DEMO_ACCOUNTS,
  ROLE_DEFINITIONS,
  type UserRole,
} from "@/lib/auth";
import AegisLogo from "@/components/brand/AegisLogo";
import { VaultButton } from "@/components/ui/Primitives";

interface AuthScreenProps {
  initialMode: "login" | "register";
}

const ROLE_ICON: Record<UserRole, React.ElementType> = {
  freelancer: Briefcase,
  client: Building2,
  arbiter: Scale,
};

export default function AuthScreen({ initialMode }: AuthScreenProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");

  const {
    user,
    isAuthenticated,
    loginWithEmail,
    registerAccount,
    loginDemoRole,
    loginWithPasskey,
    logout,
  } = useAuth();
  const { lang } = useLanguage();
  const { pushToast } = useMockVaults();

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [selectedRole, setSelectedRole] = useState<UserRole>("freelancer");
  const [name, setName] = useState("");
  const [org, setOrg] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [stellarAddress, setStellarAddress] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Leaving the page discards a passkey attempt that is still waiting.
  const passkeyAttempt = useRef<AbortController | null>(null);
  useEffect(() => () => passkeyAttempt.current?.abort(), []);

  const navigateAfterAuth = (role: UserRole) => {
    const safeNext =
      nextPath &&
      /^\/(?![/\\])/.test(nextPath) &&
      !nextPath.startsWith("/login") &&
      !nextPath.startsWith("/register")
        ? nextPath
        : null;

    if (role === "arbiter") {
      router.push(safeNext === "/arbiter" || safeNext?.startsWith("/vaults/") ? safeNext : "/arbiter");
      return;
    }
    if (safeNext && safeNext !== "/arbiter") {
      router.push(safeNext);
      return;
    }
    router.push("/dashboard");
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await loginWithEmail(email, password);
    setSubmitting(false);

    if (!res.ok || !res.user) {
      setErrorMsg(res.error || "Credenciales inválidas.");
      return;
    }
    pushToast(
      lang === "es"
        ? `Sesión iniciada como ${res.user.name} (${ROLE_DEFINITIONS[res.user.role].shortEs})`
        : `Signed in as ${res.user.name} (${ROLE_DEFINITIONS[res.user.role].shortEn})`,
      "success"
    );
    navigateAfterAuth(res.user.role);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password !== confirmPassword) {
      setErrorMsg(
        lang === "es"
          ? "Las contraseñas no coinciden."
          : "Passwords do not match."
      );
      return;
    }
    setSubmitting(true);
    const res = await registerAccount({
      name,
      org,
      email,
      password,
      role: selectedRole,
      stellarAddress: stellarAddress.trim() || undefined,
    });
    setSubmitting(false);

    if (!res.ok || !res.user) {
      setErrorMsg(res.error || "No pudimos crear la cuenta.");
      return;
    }
    pushToast(
      lang === "es"
        ? `Cuenta creada (${ROLE_DEFINITIONS[res.user.role].labelEs})`
        : `Account created (${ROLE_DEFINITIONS[res.user.role].labelEn})`,
      "success"
    );
    navigateAfterAuth(res.user.role);
  };

  const handleDemoAccess = async (role: UserRole) => {
    setErrorMsg(null);
    setSubmitting(true);
    const res = await loginDemoRole(role);
    setSubmitting(false);
    if (!res.ok || !res.user) {
      setErrorMsg(res.error || "No se pudo abrir la sesión.");
      return;
    }
    pushToast(
      lang === "es"
        ? `Entraste como ${res.user.name} · ${ROLE_DEFINITIONS[role].shortEs}`
        : `Signed in as ${res.user.name} · ${ROLE_DEFINITIONS[role].shortEn}`,
      "success"
    );
    navigateAfterAuth(role);
  };

  const handlePasskeyAccess = async () => {
    setErrorMsg(null);
    setSubmitting(true);
    passkeyAttempt.current?.abort();
    const current = new AbortController();
    passkeyAttempt.current = current;
    const res = await loginWithPasskey(
      selectedRole,
      name.trim() || undefined,
      current.signal
    );
    if (current.signal.aborted) return;
    setSubmitting(false);
    if (!res.ok || !res.user) {
      setErrorMsg(
        lang === "es"
          ? "Passkey cancelada o no disponible. No se inició sesión."
          : "Passkey cancelled or unavailable. No session started."
      );
      return;
    }
    pushToast(
      lang === "es"
        ? `Sesión simulada con passkey · ${ROLE_DEFINITIONS[selectedRole].shortEs}`
        : `Simulated passkey session · ${ROLE_DEFINITIONS[selectedRole].shortEn}`,
      "success"
    );
    navigateAfterAuth(selectedRole);
  };

  const roleOrder: UserRole[] = ["freelancer", "client", "arbiter"];
  const activeRoleDef = ROLE_DEFINITIONS[selectedRole];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      {/* If already signed in, show clean active session banner */}
      {isAuthenticated && user && (
        <div className="vault-card mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-5 py-3.5 text-sm">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-vault-success" />
            <span className="text-vault-muted">
              {lang === "es" ? "Sesión activa:" : "Active session:"}
            </span>
            <strong className="text-vault-text">{user.name}</strong>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${ROLE_DEFINITIONS[user.role].badgeClasses}`}
            >
              {lang === "es"
                ? ROLE_DEFINITIONS[user.role].labelEs
                : ROLE_DEFINITIONS[user.role].labelEn}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link href={ROLE_DEFINITIONS[user.role].homeRoute}>
              <VaultButton variant="primary" size="sm">
                {lang === "es" ? "Ir a mi panel" : "Go to my workspace"}
              </VaultButton>
            </Link>
            <VaultButton
              variant="secondary"
              size="sm"
              onClick={() => logout()}
            >
              {lang === "es" ? "Cerrar sesión" : "Sign out"}
            </VaultButton>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN (7 cols): Main Auth Card */}
        <section className="vault-card rounded-2xl p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-vault-border pb-5">
            <div>
              <AegisLogo variant="full" size="sm" />
              <h1 className="mt-3 font-display text-2xl font-extrabold text-vault-text sm:text-3xl">
                {mode === "login"
                  ? lang === "es"
                    ? "Entrar a una cuenta de prueba"
                    : "Sign in to a test account"
                  : lang === "es"
                  ? "Crear una cuenta de prueba"
                  : "Create a test account"}
              </h1>
              <p className="mt-1 text-sm text-vault-muted">
                {mode === "login"
                  ? lang === "es"
                    ? "Cada perfil accede solo a su espacio y permisos correspondientes."
                    : "Each profile only accesses its own workspace and permissions."
                  : lang === "es"
                  ? "Elige si trabajarás como Profesional, Cliente o Árbitro neutral."
                  : "Choose whether you operate as a Freelancer, Client, or Neutral Arbiter."}
              </p>
              <p className="mt-2 text-sm text-vault-amber">
                {lang === "es"
                  ? "Simulación local: las cuentas nuevas se guardan en este navegador. No uses una contraseña real."
                  : "Local simulation: new accounts are saved in this browser. Do not use a real password."}
              </p>
            </div>
          </div>

          {/* Mode Tabs */}
          <div
            role="tablist"
            className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl border border-vault-border bg-vault-elevated p-1 text-sm"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => {
                setMode("login");
                setErrorMsg(null);
              }}
              className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg font-semibold transition-colors ${
                mode === "login"
                  ? "bg-vault-surface text-vault-text shadow-sm"
                  : "text-vault-muted hover:text-vault-text"
              }`}
            >
              <KeyRound className="h-4 w-4" strokeWidth={1.75} />
              <span>{lang === "es" ? "Iniciar sesión" : "Sign in"}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => {
                setMode("register");
                setErrorMsg(null);
              }}
              className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg font-semibold transition-colors ${
                mode === "register"
                  ? "bg-vault-surface text-vault-text shadow-sm"
                  : "text-vault-muted hover:text-vault-text"
              }`}
            >
              <UserPlus className="h-4 w-4" strokeWidth={1.75} />
              <span>{lang === "es" ? "Crear cuenta" : "Create account"}</span>
            </button>
          </div>

          {/* Inline Error Banner */}
          {errorMsg && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-vault-danger/35 bg-vault-danger/10 px-4 py-3 text-sm text-vault-danger"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* ==================== LOGIN FORM ==================== */}
          {mode === "login" && (
            <div className="mt-6 space-y-6">
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-xs font-semibold text-vault-text"
                  >
                    {lang === "es" ? "Correo electrónico" : "Email address"}
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="camila@estudiolima.pe"
                    className="min-h-[46px] w-full rounded-xl border border-vault-border bg-vault-bg px-3.5 text-sm text-vault-text placeholder-vault-muted/70"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="mb-1.5 block text-xs font-semibold text-vault-text"
                  >
                    {lang === "es" ? "Contraseña" : "Password"}
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showPassword ? "text" : "password"}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="min-h-[46px] w-full rounded-xl border border-vault-border bg-vault-bg px-3.5 pr-11 text-sm text-vault-text placeholder-vault-muted/70"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={
                        showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                      }
                      className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-vault-muted hover:text-vault-text"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <VaultButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  className="w-full"
                  icon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
                >
                  {lang === "es" ? "Entrar con correo" : "Sign in with email"}
                </VaultButton>
              </form>

              {/* Passkey Sign-In Block */}
              <div className="rounded-xl border border-vault-border bg-vault-elevated/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-vault-text">
                    {lang === "es"
                      ? "Passkey del dispositivo (acceso simulado)"
                      : "Device passkey (simulated access)"}
                  </span>
                  <div className="flex gap-1">
                    {roleOrder.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSelectedRole(r)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          selectedRole === r
                            ? "bg-vault-text text-vault-bg"
                            : "bg-vault-surface text-vault-muted hover:text-vault-text"
                        }`}
                      >
                        {lang === "es"
                          ? ROLE_DEFINITIONS[r].shortEs
                          : ROLE_DEFINITIONS[r].shortEn}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handlePasskeyAccess}
                  className="vault-press mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-vault-border-strong bg-vault-surface px-4 text-sm font-semibold text-vault-text hover:bg-vault-elevated"
                >
                  <Fingerprint className="h-4 w-4 text-vault-primary-ink" strokeWidth={1.75} />
                  <span>
                    {lang === "es"
                      ? `Entrar con Passkey como ${ROLE_DEFINITIONS[selectedRole].shortEs}`
                      : `Sign in with Passkey as ${ROLE_DEFINITIONS[selectedRole].shortEn}`}
                  </span>
                </button>
              </div>

              {/* Perforated Talonario Quick Demo Accounts for All 3 Roles */}
              <div className="vault-perforation-h pt-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-vault-muted">
                    {lang === "es"
                      ? "Cuentas de prueba · Simulación local"
                      : "Test accounts · Local simulation"}
                  </h2>
                  <span className="font-mono text-[11px] text-vault-muted">
                    Pass: Aegis2026!
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {roleOrder.map((roleKey) => {
                    const acc = DEMO_ACCOUNTS[roleKey];
                    const def = ROLE_DEFINITIONS[roleKey];
                    const Icon = ROLE_ICON[roleKey];
                    return (
                      <button
                        key={roleKey}
                        type="button"
                        disabled={submitting}
                        onClick={() => handleDemoAccess(roleKey)}
                        className="vault-press flex flex-col justify-between rounded-xl border border-vault-border bg-vault-bg p-3.5 text-left transition-colors hover:border-vault-border-strong hover:bg-vault-elevated/60"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${def.badgeClasses}`}
                            >
                              <Icon className="h-3 w-3" strokeWidth={1.75} />
                              {lang === "es" ? def.shortEs : def.shortEn}
                            </span>
                          </div>
                          <div className="mt-2.5 font-display text-sm font-extrabold text-vault-text">
                            {acc.user.name}
                          </div>
                          <div className="mt-0.5 truncate font-mono text-[11px] text-vault-muted">
                            {acc.email}
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between border-t border-vault-border pt-2 font-mono text-[10px] text-vault-muted">
                          <span>
                            {acc.user.stellarAddress.slice(0, 5)}…
                            {acc.user.stellarAddress.slice(-4)}
                          </span>
                          <span className="font-sans text-[11px] font-semibold text-vault-primary-ink">
                            {lang === "es" ? "Entrar →" : "Enter →"}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ==================== REGISTER FORM ==================== */}
          {mode === "register" && (
            <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-5">
              {/* Step 1: Select Account Type */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-vault-text">
                  {lang === "es"
                    ? "1. Elige tu tipo de cuenta (define tus permisos)"
                    : "1. Choose your account type (defines your permissions)"}
                </label>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {roleOrder.map((roleKey) => {
                    const def = ROLE_DEFINITIONS[roleKey];
                    const Icon = ROLE_ICON[roleKey];
                    const active = selectedRole === roleKey;
                    return (
                      <button
                        key={roleKey}
                        type="button"
                        onClick={() => setSelectedRole(roleKey)}
                        aria-pressed={active}
                        className={`vault-press rounded-xl border p-3.5 text-left transition-colors ${
                          active
                            ? "border-vault-primary bg-vault-primary/10"
                            : "border-vault-border bg-vault-bg hover:border-vault-border-strong"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Icon
                            className={`h-4 w-4 ${
                              active ? "text-vault-primary-ink" : "text-vault-muted"
                            }`}
                            strokeWidth={1.75}
                          />
                          {active && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-vault-primary text-vault-on-primary">
                              <Check className="h-3 w-3" strokeWidth={2.5} />
                            </span>
                          )}
                        </div>
                        <div className="mt-2 font-display text-sm font-extrabold text-vault-text">
                          {lang === "es" ? def.shortEs : def.shortEn}
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-vault-muted">
                          {lang === "es" ? def.summaryEs : def.summaryEn}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Account Details */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="mb-1.5 block text-xs font-semibold text-vault-text"
                  >
                    {lang === "es" ? "Nombre completo" : "Full name"}
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      selectedRole === "client"
                        ? "Valeria Mendoza"
                        : selectedRole === "arbiter"
                        ? "Carlos Medina"
                        : "Sofía Herrera"
                    }
                    className="min-h-[46px] w-full rounded-xl border border-vault-border bg-vault-bg px-3.5 text-sm text-vault-text"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reg-org"
                    className="mb-1.5 block text-xs font-semibold text-vault-text"
                  >
                    {selectedRole === "client"
                      ? lang === "es"
                        ? "Empresa u organización"
                        : "Company or organization"
                      : selectedRole === "arbiter"
                      ? lang === "es"
                        ? "Entidad o especialidad"
                        : "Entity or specialty"
                      : lang === "es"
                      ? "Estudio o especialidad (opcional)"
                      : "Studio or specialty (optional)"}
                  </label>
                  <input
                    id="reg-org"
                    type="text"
                    value={org}
                    onChange={(e) => setOrg(e.target.value)}
                    placeholder={
                      selectedRole === "client"
                        ? "AndesPay S.A.C."
                        : selectedRole === "arbiter"
                        ? "Mediación Digital LATAM"
                        : "Diseño de Producto · Lima"
                    }
                    className="min-h-[46px] w-full rounded-xl border border-vault-border bg-vault-bg px-3.5 text-sm text-vault-text"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="mb-1.5 block text-xs font-semibold text-vault-text"
                >
                  {lang === "es" ? "Correo electrónico" : "Email address"}
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu@correo.com"
                  className="min-h-[46px] w-full rounded-xl border border-vault-border bg-vault-bg px-3.5 text-sm text-vault-text"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-password"
                    className="mb-1.5 block text-xs font-semibold text-vault-text"
                  >
                    {lang === "es"
                      ? "Contraseña (mín. 8 caracteres)"
                      : "Password (min 8 characters)"}
                  </label>
                  <input
                    id="reg-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="min-h-[46px] w-full rounded-xl border border-vault-border bg-vault-bg px-3.5 text-sm text-vault-text"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reg-confirm"
                    className="mb-1.5 block text-xs font-semibold text-vault-text"
                  >
                    {lang === "es" ? "Confirmar contraseña" : "Confirm password"}
                  </label>
                  <input
                    id="reg-confirm"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="min-h-[46px] w-full rounded-xl border border-vault-border bg-vault-bg px-3.5 text-sm text-vault-text"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-stellar"
                  className="mb-1.5 block text-xs font-semibold text-vault-text"
                >
                  {lang === "es"
                    ? "Dirección Stellar G… (opcional; si la dejas vacía se usa un identificador simulado)"
                    : "Stellar G… address (optional; a simulated identifier is used if blank)"}
                </label>
                <input
                  id="reg-stellar"
                  type="text"
                  value={stellarAddress}
                  onChange={(e) => setStellarAddress(e.target.value)}
                  placeholder="G..."
                  className="min-h-[44px] w-full rounded-xl border border-vault-border bg-vault-bg px-3.5 font-mono text-xs text-vault-text"
                />
              </div>

              <VaultButton
                type="submit"
                variant="primary"
                size="lg"
                loading={submitting}
                className="w-full"
                icon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
              >
                {lang === "es"
                  ? `Crear cuenta de ${ROLE_DEFINITIONS[selectedRole].shortEs}`
                  : `Create ${ROLE_DEFINITIONS[selectedRole].shortEn} account`}
              </VaultButton>
            </form>
          )}
        </section>

        {/* RIGHT COLUMN (5 cols): Talonario Role Separation Specification Stub */}
        <aside className="vault-card rounded-2xl p-6 sm:p-7 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-vault-border pb-4">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-vault-primary-ink">
              {lang === "es" ? "N.º 01 · Separación de roles" : "No. 01 · Role separation"}
            </span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${activeRoleDef.badgeClasses}`}
            >
              {lang === "es" ? activeRoleDef.shortEs : activeRoleDef.shortEn}
            </span>
          </div>

          <h2 className="mt-4 font-display text-xl font-extrabold text-vault-text">
            {lang === "es"
              ? "Qué puede hacer cada perfil en Aegis"
              : "What each account type can do in Aegis"}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-vault-muted">
            {lang === "es"
              ? "La simulación aplica la misma separación de roles que el contrato: quien deposita aprueba, quien entrega registra huellas y cobra tras el plazo, y el árbitro solo actúa en disputas."
              : "The simulation applies the same role separation as the contract: the client funds and approves, the freelancer logs fingerprints and claims after the deadline, and the arbiter only acts on disputes."}
          </p>

          <div className="mt-5 space-y-3">
            {roleOrder.map((r) => {
              const def = ROLE_DEFINITIONS[r];
              const Icon = ROLE_ICON[r];
              const focused = selectedRole === r;
              return (
                <div
                  key={r}
                  onClick={() => setSelectedRole(r)}
                  className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                    focused
                      ? "border-vault-border-strong bg-vault-elevated/70"
                      : "border-vault-border bg-vault-bg/60 hover:bg-vault-elevated/40"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-vault-text" strokeWidth={1.75} />
                    <span className="font-display text-sm font-extrabold text-vault-text">
                      {lang === "es" ? def.labelEs : def.labelEn}
                    </span>
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-xs text-vault-muted">
                    {(lang === "es" ? def.permissionsEs : def.permissionsEn).map(
                      (perm) => (
                        <li key={perm} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-vault-primary-ink"
                            strokeWidth={2.2}
                          />
                          <span>{perm}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
