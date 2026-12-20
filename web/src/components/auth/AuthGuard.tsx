"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Lock, ShieldAlert, ArrowRight, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { ROLE_DEFINITIONS, type UserRole } from "@/lib/auth";
import { VaultButton } from "@/components/ui/Primitives";

interface AuthGuardProps {
  allowedRoles?: UserRole[];
  children: React.ReactNode;
}

export default function AuthGuard({ allowedRoles, children }: AuthGuardProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuth();
  const { lang } = useLanguage();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const target = pathname
        ? `/login?next=${encodeURIComponent(pathname)}`
        : "/login";
      router.replace(target);
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <div className="vault-card animate-pulse rounded-2xl p-8">
          <div className="h-4 w-36 rounded bg-vault-elevated" />
          <div className="mt-3 h-7 w-72 rounded bg-vault-elevated" />
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="h-24 rounded-xl bg-vault-elevated" />
            <div className="h-24 rounded-xl bg-vault-elevated" />
            <div className="h-24 rounded-xl bg-vault-elevated" />
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="vault-card rounded-2xl p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-vault-border bg-vault-elevated text-vault-text">
            <Lock className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-vault-text">
            {lang === "es"
              ? "Inicia sesión para entrar a tu espacio"
              : "Sign in to access your workspace"}
          </h1>
          <p className="mt-2 text-sm text-vault-muted">
            {lang === "es"
              ? "Necesitas entrar con tu cuenta de Profesional, Cliente o Árbitro para gestionar acuerdos."
              : "Sign in with your Freelancer, Client, or Arbiter account to manage agreements."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/login?next=${encodeURIComponent(pathname || "/dashboard")}`}>
              <VaultButton
                variant="primary"
                icon={<LogIn className="h-4 w-4" strokeWidth={1.75} />}
              >
                {lang === "es" ? "Ir a iniciar sesión" : "Go to sign in"}
              </VaultButton>
            </Link>
            <Link href="/register">
              <VaultButton variant="secondary">
                {lang === "es" ? "Crear cuenta" : "Create account"}
              </VaultButton>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const currentDef = ROLE_DEFINITIONS[user.role];
    const allowedLabels = allowedRoles
      .map((r) =>
        lang === "es"
          ? ROLE_DEFINITIONS[r].labelEs
          : ROLE_DEFINITIONS[r].labelEn
      )
      .join(" / ");

    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="vault-card rounded-2xl p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-vault-amber/40 bg-vault-amber/12 text-vault-amber">
              <ShieldAlert className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-vault-amber">
                {lang === "es" ? "Permiso restringido por rol" : "Role-restricted section"}
              </div>
              <h1 className="font-display text-xl font-extrabold text-vault-text">
                {lang === "es"
                  ? "Esta sección corresponde a otro tipo de usuario"
                  : "This section belongs to a different account type"}
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-vault-muted">
            {lang === "es" ? (
              <>
                Tu sesión actual pertenece al rol{" "}
                <strong className="text-vault-text">{currentDef.labelEs}</strong>.
                Para mantener la separación de funciones en la simulación,
                esta pantalla solo está habilitada para:{" "}
                <strong className="text-vault-text">{allowedLabels}</strong>.
              </>
            ) : (
              <>
                Your current session uses the{" "}
                <strong className="text-vault-text">{currentDef.labelEn}</strong>{" "}
                role. To keep roles separated in the simulation, this screen is
                only enabled for:{" "}
                <strong className="text-vault-text">{allowedLabels}</strong>.
              </>
            )}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={currentDef.homeRoute}>
              <VaultButton
                variant="primary"
                icon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
              >
                {lang === "es" ? "Volver a mi panel" : "Back to my workspace"}
              </VaultButton>
            </Link>
            <Link href={`/login?cambiar=1&next=${encodeURIComponent(pathname || "/dashboard")}`}>
              <VaultButton variant="secondary">
                {lang === "es" ? "Cambiar de cuenta" : "Switch account"}
              </VaultButton>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
