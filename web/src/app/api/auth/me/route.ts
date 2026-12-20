import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  buildSessionCookieHeader,
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
} from "@/lib/session-server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    const user = verifySessionToken(token);

    if (!user) {
      return NextResponse.json({ authenticated: false, user: null });
    }

    return NextResponse.json({ authenticated: true, user });
  } catch (err) {
    console.error("[auth/me] Session verification failed:", err);
    return NextResponse.json(
      {
        authenticated: false,
        user: null,
        error: "Error de configuración de sesión en el servidor.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  let current;
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    current = verifySessionToken(token);
  } catch (err) {
    console.error("[auth/me] Session verification failed:", err);
    return NextResponse.json(
      { error: "Error de configuración de sesión en el servidor." },
      { status: 500 }
    );
  }

  if (!current) {
    return NextResponse.json({ error: "No autenticado." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "No se pudo actualizar el perfil." },
      { status: 400 }
    );
  }

  try {
    const updated = {
      ...current,
      name:
        typeof body?.name === "string" && body.name.trim().length >= 2
          ? body.name.trim()
          : current.name,
      org:
        typeof body?.org === "string" && body.org.trim().length >= 2
          ? body.org.trim()
          : current.org,
      stellarAddress:
        typeof body?.stellarAddress === "string" &&
        body.stellarAddress.trim().length >= 20
          ? body.stellarAddress.trim()
          : current.stellarAddress,
    };

    const nextToken = signSessionToken(updated);
    const res = NextResponse.json({ user: updated });
    res.cookies.set(buildSessionCookieHeader(nextToken));
    return res;
  } catch (err) {
    console.error("[auth/me] Session signing failed:", err);
    return NextResponse.json(
      { error: "Error de configuración de sesión en el servidor." },
      { status: 500 }
    );
  }
}
