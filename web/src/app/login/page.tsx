import React, { Suspense } from "react";
import AuthScreen from "@/components/auth/AuthScreen";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <p role="status" className="marco acotado min-h-screen py-14">Cargando acceso…</p>
      }
    >
      <AuthScreen initialMode="login" />
    </Suspense>
  );
}
