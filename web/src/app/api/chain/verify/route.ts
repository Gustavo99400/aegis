import { NextResponse } from "next/server";
import { verifyEvidenceHashOnChain } from "@/lib/soroban-reader";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const hash = String(searchParams.get("hash") || "").trim().toLowerCase();

  if (!/^[0-9a-f]{64}$/.test(hash)) {
    return NextResponse.json(
      { error: "La huella SHA-256 debe tener exactamente 64 caracteres hexadecimales." },
      { status: 400 }
    );
  }

  try {
    const result = await verifyEvidenceHashOnChain(hash);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: "No se pudo consultar Soroban Testnet RPC para verificar esta huella.",
        detail: err instanceof Error ? err.message : "RPC error",
      },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
