import React, { Suspense } from "react";
import AuthScreen from "@/components/auth/AuthScreen";

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-14 text-sm text-vault-muted">
          Cargando registro…
        </div>
      }
    >
      <AuthScreen initialMode="register" />
    </Suspense>
  );
}
