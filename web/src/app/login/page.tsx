import React, { Suspense } from "react";
import AuthScreen from "@/components/auth/AuthScreen";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-14 text-sm text-vault-muted">
          Cargando acceso…
        </div>
      }
    >
      <AuthScreen initialMode="login" />
    </Suspense>
  );
}
