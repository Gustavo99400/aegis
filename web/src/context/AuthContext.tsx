"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DEMO_ACCOUNTS, type AuthUser, type UserRole } from "@/lib/auth";
import { registerOrConnectPasskey } from "@/lib/webauthn-passkey";

const REGISTERED_USERS_KEY = "aegis_registered_users_v1";

interface StoredRegisteredRecord {
  user: AuthUser;
  passwordHash: string;
}

interface RegisterPayload {
  name: string;
  org: string;
  email: string;
  password: string;
  role: UserRole;
  stellarAddress?: string;
}

interface AuthResult {
  ok: boolean;
  user?: AuthUser;
  error?: string;
  /** Campo que hay que corregir, si el rechazo viene de uno. */
  campo?: "correo" | "clave";
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<AuthResult>;
  registerAccount: (payload: RegisterPayload) => Promise<AuthResult>;
  loginDemoRole: (role: UserRole) => Promise<AuthResult>;
  /** Aborting `signal` discards the attempt: no session starts. */
  loginWithPasskey: (
    role: UserRole,
    displayName?: string,
    signal?: AbortSignal
  ) => Promise<AuthResult>;
  loginWithWallet: (
    provider: string,
    role: UserRole,
    customAddress?: string,
    signal?: AbortSignal
  ) => Promise<AuthResult>;
  updateProfile: (updates: {
    name?: string;
    org?: string;
    stellarAddress?: string;
  }) => Promise<AuthResult>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readRegisteredRecords(): StoredRegisteredRecord[] {
  try {
    const raw = window.localStorage.getItem(REGISTERED_USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRegisteredRecord(record: StoredRegisteredRecord) {
  try {
    const existing = readRegisteredRecords().filter(
      (r) => r.user.email.toLowerCase() !== record.user.email.toLowerCase()
    );
    window.localStorage.setItem(
      REGISTERED_USERS_KEY,
      JSON.stringify([record, ...existing])
    );
  } catch {
    // ignore storage quota errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (active && data?.authenticated && data?.user) {
            setUser(data.user);
          }
        }
      } catch {
        // leave unauthenticated on network error
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const loginWithEmail = async (
    email: string,
    password: string
  ): Promise<AuthResult> => {
    try {
      const normalized = email.trim().toLowerCase();
      const registeredRecord = readRegisteredRecords().find(
        (r) => r.user.email.toLowerCase() === normalized
      );

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "password",
          email: normalized,
          password,
          registeredRecord,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const existe =
          Boolean(registeredRecord) ||
          Object.values(DEMO_ACCOUNTS).some((d) => d.email === normalized);
        return {
          ok: false,
          error: data?.error || "Error al iniciar sesión.",
          campo: res.status === 401 ? (existe ? "clave" : "correo") : undefined,
        };
      }
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch {
      return {
        ok: false,
        error: "Error de conexión al validar tus credenciales.",
      };
    }
  };

  const registerAccount = async (
    payload: RegisterPayload
  ): Promise<AuthResult> => {
    try {
      const existingLocal = readRegisteredRecords().find(
        (r) => r.user.email.toLowerCase() === payload.email.trim().toLowerCase()
      );
      if (existingLocal) {
        return {
          ok: false,
          error: "Ya existe una cuenta registrada con ese correo electrónico.",
          campo: "correo",
        };
      }

      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        return {
          ok: false,
          error: data?.error || "Error al crear la cuenta.",
          campo: res.status === 409 ? "correo" : undefined,
        };
      }
      if (data.user && data.passwordHash) {
        saveRegisteredRecord({
          user: data.user,
          passwordHash: data.passwordHash,
        });
      }
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch {
      return { ok: false, error: "Error de conexión al crear la cuenta." };
    }
  };

  const loginDemoRole = async (role: UserRole): Promise<AuthResult> => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "demo", role }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error || "No se pudo abrir la sesión." };
      }
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch {
      return { ok: false, error: "Error de conexión." };
    }
  };

  const loginWithPasskey = async (
    role: UserRole,
    displayName?: string,
    signal?: AbortSignal
  ): Promise<AuthResult> => {
    try {
      const session = await registerOrConnectPasskey(
        displayName ||
          (role === "client"
            ? "Cliente Aegis"
            : role === "arbiter"
            ? "Árbitro Aegis"
            : "Profesional Aegis")
      );
      if (!session || signal?.aborted) {
        return {
          ok: false,
          error: "Passkey cancelada o no disponible. No se inició sesión.",
        };
      }
      const res = await fetch("/api/auth/login", {
        signal,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "passkey",
          role,
          name: displayName,
          stellarAddress: session.smartAccountAddress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error || "Error con Passkey." };
      }
      if (signal?.aborted) return { ok: false };
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch {
      return {
        ok: false,
        error: "No se pudo completar el acceso con Passkey. No se inició sesión.",
      };
    }
  };

  const loginWithWallet = async (
    provider: string,
    role: UserRole,
    customAddress?: string,
    signal?: AbortSignal
  ): Promise<AuthResult> => {
    try {
      const res = await fetch("/api/auth/login", {
        signal,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "wallet",
          provider,
          role,
          stellarAddress: customAddress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error || "Error al conectar billetera." };
      }
      if (signal?.aborted) return { ok: false };
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch {
      return { ok: false, error: "Error al conectar billetera." };
    }
  };

  const updateProfile = async (updates: {
    name?: string;
    org?: string;
    stellarAddress?: string;
  }): Promise<AuthResult> => {
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error || "No se pudo actualizar." };
      }
      setUser(data.user);
      return { ok: true, user: data.user };
    } catch {
      return { ok: false, error: "Error de conexión." };
    }
  };

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // ignore
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        loginWithEmail,
        registerAccount,
        loginDemoRole,
        loginWithPasskey,
        loginWithWallet,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
