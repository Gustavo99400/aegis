import { NextResponse } from "next/server";
import type { AuthUser } from "@/lib/auth";
import {
  buildSessionCookieHeader,
  findDemoAccountByEmail,
  generateDeterministicStellarAddress,
  hashPassword,
  isValidRole,
  signSessionToken,
} from "@/lib/session-server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const org = String(body?.org || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");
    const role = body?.role;
    const rawStellarAddress = String(body?.stellarAddress || "").trim();

    if (!isValidRole(role)) {
      return NextResponse.json(
        { error: "Elige un tipo de usuario válido: Profesional, Cliente o Árbitro." },
        { status: 400 }
      );
    }

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Ingresa tu nombre completo (mínimo 2 caracteres)." },
        { status: 400 }
      );
    }

    if (!email.includes("@") || !email.includes(".")) {
      return NextResponse.json(
        { error: "Ingresa un correo electrónico válido." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 8 caracteres." },
        { status: 400 }
      );
    }

    if (findDemoAccountByEmail(email)) {
      return NextResponse.json(
        {
          error:
            "Ese correo corresponde a una cuenta existente. Inicia sesión desde la pestaña Entrar.",
        },
        { status: 409 }
      );
    }

    const stellarAddress =
      rawStellarAddress.startsWith("G") && rawStellarAddress.length === 56
        ? rawStellarAddress
        : generateDeterministicStellarAddress(email, role);

    const passwordHash = hashPassword(password);
    const user: AuthUser = {
      id: `usr-${role}-${Date.now().toString(36)}`,
      email,
      name,
      org:
        org ||
        (role === "freelancer"
          ? "Profesional Independiente"
          : role === "client"
          ? "Empresa Contratante"
          : "Mediación Independiente"),
      role,
      stellarAddress,
      authMethod: "password",
      walletProvider: "Passkey",
      createdAt: new Date().toISOString(),
    };

    const token = signSessionToken(user);
    const res = NextResponse.json(
      { user, passwordHash },
      { status: 201 }
    );
    res.cookies.set(buildSessionCookieHeader(token));
    return res;
  } catch (err) {
    console.error("[auth/register] Failed to create account:", err);
    return NextResponse.json(
      { error: "No pudimos crear la cuenta en este momento." },
      { status: 500 }
    );
  }
}
