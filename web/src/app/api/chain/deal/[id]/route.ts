import { NextResponse } from "next/server";
import { readDealCountLive, readDealLive } from "@/lib/soroban-reader";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: { id: string } }
) {
  const rawId = String(context.params?.id || "").trim();
  const dealId = Number(rawId);

  if (!Number.isInteger(dealId) || dealId < 1 || dealId > 10000) {
    return NextResponse.json(
      { error: "ID de acuerdo inválido. Debe ser un entero positivo (ej. 1 o 2)." },
      { status: 400 }
    );
  }

  try {
    const result = await readDealLive(dealId);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Soroban RPC error";
    // Distinguish missing deal ID from RPC connectivity failure
    try {
      const countInfo = await readDealCountLive();
      if (dealId > countInfo.dealCount) {
        return NextResponse.json(
          {
            error: `El Deal #${dealId} no existe todavía en AegisCore (acuerdos actuales en contrato: ${countInfo.dealCount}).`,
            dealCount: countInfo.dealCount,
            latestLedger: countInfo.latestLedger,
            checkedAt: countInfo.checkedAt,
          },
          { status: 404, headers: { "Cache-Control": "no-store" } }
        );
      }
    } catch {
      // RPC unreachable; fall through to 502
    }

    return NextResponse.json(
      {
        error: "No se pudo leer el estado en vivo desde Soroban Testnet RPC.",
        detail: message,
      },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
