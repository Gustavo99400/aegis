"use client";

import { useLanguage } from "@/context/LanguageContext";
import evidence from "@/lib/testnet-evidence-data.json";

const NAMES: Record<string, { es: string; en: string }> = {
  createAndFund500: { es: "Crear y fondear", en: "Create and fund" },
  submitMilestone0Sha256: { es: "Registrar entrega 1", en: "Log delivery 1" },
  approveMilestone0Payout: { es: "Aprobar y pagar", en: "Approve and pay" },
  submitMilestone1Sha256: { es: "Registrar entrega 2", en: "Log delivery 2" },
  claimAutoReleaseMilestone1After60s: { es: "Cobrar tras el plazo", en: "Claim after the window" },
};

/** Network fees actually charged in the recorded Testnet run (docs/testnet-evidence.json). */
export default function NetworkFees() {
  const { lang } = useLanguage();
  const date = evidence.generatedAt.slice(0, 10);
  return (
    <div className="mt-4 text-xs text-vault-muted">
      <p>
        {lang === "es"
          ? `Comisiones de red registradas en Testnet · copia del ${date}. Son referencias históricas; la simulación no cobra red. No son una cotización ni incluyen retiro bancario.`
          : `Network fees recorded on Testnet · copy from ${date}. Historical references; the simulation charges no network fee. Not a quote, and bank withdrawal is not included.`}
      </p>
      <dl className="mt-2 grid gap-1">
        {Object.entries(evidence.endToEndFlow.transactions).map(([key, tx]) => (
          <div key={key} className="flex flex-wrap justify-between gap-x-2">
            <dt>{NAMES[key]?.[lang] ?? key}</dt>
            <dd className="font-mono tabular-nums">
              {(tx.feeChargedStroops / 1e7).toFixed(7)} XLM ({tx.feeChargedStroops} stroops)
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
