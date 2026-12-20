import React, { Suspense } from "react";
import AuthScreen from "@/components/auth/AuthScreen";

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <p role="status" className="marco acotado min-h-screen py-14">Cargando registro…</p>
      }
    >
      <AuthScreen initialMode="register" />
    </Suspense>
  );
}
