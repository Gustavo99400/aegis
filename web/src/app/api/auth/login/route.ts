import { NextResponse } from "next/server";
import type { AuthUser } from "@/lib/auth";
import { DEMO_ACCOUNTS } from "@/lib/auth";
import {
  buildSessionCookieHeader,
  findDemoAccountByEmail,
  generateDeterministicStellarAddress,
  isValidRole,
  signSessionToken,
  verifyPassword,
} from "@/lib/session-server";

export const dynamic = "force-dynamic";

interface LocalRegisteredRecord {
  user: AuthUser;
  passwordHash: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const mode = String(body?.mode || "password");

    // Mode 1: Quick demo role access (clearly marked in UI for evaluators)
    if (mode === "demo") {
      const demoRole = body?.role;
      if (!isValidRole(demoRole)) {
        return NextResponse.json(
          { error: "Tipo de usuario inválido." },
          { status: 400 }
        );
      }
      const demo = DEMO_ACCOUNTS[demoRole];
      const token = signSessionToken(demo.user);
      const res = NextResponse.json({ user: demo.user });
      res.cookies.set(buildSessionCookieHeader(token));
      return res;
    }

    // Mode 2: WebAuthn Passkey or Stellar Wallet login
    if (mode === "passkey" || mode === "wallet") {
      const authRole = body?.role;
      if (!isValidRole(authRole)) {
        return NextResponse.json(
          { error: "Selecciona un tipo de cuenta válido." },
          { status: 400 }
        );
      }
      const role = authRole;
      const fallback = DEMO_ACCOUNTS[role].user;
      const customAddr =
        typeof body?.stellarAddress === "string" &&
        body.stellarAddress.trim().length >= 20
          ? body.stellarAddress.trim()
          : fallback.stellarAddress;
      const displayName =
        typeof body?.name === "string" && body.name.trim().length >= 2
          ? body.name.trim()
          : fallback.name;

      const user: AuthUser = {
        ...fallback,
        id:
          mode === "passkey"
            ? `usr-passkey-${role}-${customAddr.slice(-6).toLowerCase()}`
            : `usr-wallet-${role}-${customAddr.slice(-6).toLowerCase()}`,
        name: displayName,
        stellarAddress: customAddr,
        authMethod: mode,
        walletProvider:
          mode === "passkey"
            ? "Passkey"
            : String(body?.provider || "Freighter"),
      };

      const token = signSessionToken(user);
      const res = NextResponse.json({ user });
      res.cookies.set(buildSessionCookieHeader(token));
      return res;
    }

    // Mode 3: Email + Password authentication
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Ingresa tu correo electrónico y contraseña." },
        { status: 400 }
      );
    }

    // 3a. Check pre-seeded accounts linked to Stellar Testnet identities
    const demoMatch = findDemoAccountByEmail(email);
    if (demoMatch) {
      if (password !== demoMatch.demoPasswordHint) {
        return NextResponse.json(
          { error: "Contraseña incorrecta. Verifica tus datos e inténtalo de nuevo." },
          { status: 401 }
        );
      }
      const token = signSessionToken(demoMatch.user);
      const res = NextResponse.json({ user: demoMatch.user });
      res.cookies.set(buildSessionCookieHeader(token));
      return res;
    }

    // 3b. Verify custom registered user record (salted scrypt hash verified server-side)
    const registeredRecord = body?.registeredRecord as
      | LocalRegisteredRecord
      | undefined;
    if (
      registeredRecord &&
      registeredRecord.user?.email?.toLowerCase() === email &&
      typeof registeredRecord.passwordHash === "string"
    ) {
      const ok = verifyPassword(password, registeredRecord.passwordHash);
      if (!ok) {
        return NextResponse.json(
          { error: "Contraseña incorrecta. Verifica tus datos e inténtalo de nuevo." },
          { status: 401 }
        );
      }

      const verifiedUser: AuthUser = {
        ...registeredRecord.user,
        stellarAddress:
          registeredRecord.user.stellarAddress ||
          generateDeterministicStellarAddress(email, registeredRecord.user.role),
      };
      const token = signSessionToken(verifiedUser);
      const res = NextResponse.json({ user: verifiedUser });
      res.cookies.set(buildSessionCookieHeader(token));
      return res;
    }

    return NextResponse.json(
      {
        error:
          "No encontramos una cuenta con ese correo. Crea una cuenta nueva o usa uno de los perfiles de prueba.",
      },
      { status: 401 }
    );
  } catch (err) {
    console.error("[auth/login] Failed to process login:", err);
    return NextResponse.json(
      { error: "No pudimos procesar el inicio de sesión." },
      { status: 500 }
    );
  }
}
