"use client";

import { moneySign } from "@/lib/money";
import React, { useState } from "react";
import {
  Download,
  Search,
  CheckCircle2,
  Lock,
  FileCheck2,
  Scale,
} from "lucide-react";
import AuthGuard from "@/components/auth/AuthGuard";
import {
  useMockVaults,
  type TransactionReceipt,
} from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { HashBlock, VaultButton } from "@/components/ui/Primitives";
import { csvCell } from "@/lib/downloads";
import NetworkFees from "@/components/NetworkFees";
import { IconReceiptCheck } from "@/components/brand/AegisIcons";

/**
 * Pantalla 11: HISTORIAL Y RECIBOS
 * Tabla con filtros, exportar CSV real, detalle de cada transacción con hash y enlace simulado al explorador.
 */
function HistoryContent() {
  const { transactions, setCelebrationReceipt, pushToast } = useMockVaults();
  const { lang } = useLanguage();

  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selectedTx, setSelectedTx] = useState<TransactionReceipt | null>(
    transactions[0] || null
  );

  const filtered = transactions.filter((tx) => {
    if (typeFilter !== "all" && tx.type !== typeFilter) return false;
    if (
      search.trim() &&
      !tx.vaultTitle.toLowerCase().includes(search.toLowerCase()) &&
      !tx.id.toLowerCase().includes(search.toLowerCase()) &&
      !tx.txHash.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleExportCsv = () => {
    const header = "Mode,ID,Vault,Milestone,Type,Amount,Currency,Protocol_Fee,Network_Fee_XLM,Reference_Seconds,Ledger,Tx_Hash,Timestamp\r\n";
    const rows = filtered.map(r => [r.source === "testnet_snapshot" ? "Historical Testnet copy" : "Simulation", r.id, r.vaultTitle, r.milestoneTitle, r.type, r.amountUsdc, r.currency, r.feeUsdc, r.networkFeeXlm ?? "No network transaction", r.settlementSeconds, r.ledgerNumber, r.txHash, r.timestamp].map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Aegis-Historial-Recibos.csv";
    a.click();
    URL.revokeObjectURL(url);
    pushToast(
      lang === "es" ? "Historial exportado en CSV" : "History exported to CSV",
      "success"
    );
  };

  const renderTypeBadge = (type: TransactionReceipt["type"]) => {
    switch (type) {
      case "funding":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-vault-amber/15 px-2.5 py-1 text-xs font-semibold text-vault-amber">
            <Lock className="h-3.5 w-3.5" strokeWidth={1.75} />
            {lang === "es" ? "Fondeo" : "Vault funded"}
          </span>
        );
      case "proof_anchored":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-vault-cyan/15 px-2.5 py-1 text-xs font-semibold text-vault-cyan">
            <FileCheck2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            {lang === "es" ? "Prueba anclada" : "Proof anchored"}
          </span>
        );
      case "refund":
        return <span className="text-xs text-vault-muted">{lang === "es" ? "Reembolso sin comisión" : "Zero-fee refund"}</span>;
      case "dispute_split":
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-vault-elevated px-2.5 py-1 text-xs font-semibold text-vault-cyan">
            <Scale className="h-3.5 w-3.5" strokeWidth={1.75} />
            {lang === "es" ? "Acuerdo parcial" : "Split settlement"}
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-vault-success/15 px-2.5 py-1 text-xs font-semibold text-vault-success">
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            {lang === "es" ? "Pago liberado" : "Payment released"}
          </span>
        );
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-vault-text">
            {lang === "es" ? "Historial y Recibos" : "History & Receipts"}
          </h1>
          <p className="mt-1 text-sm text-vault-muted">
            {lang === "es"
              ? "Consulta y descarga los comprobantes de simulación de cada depósito, entrega y pago recibido."
              : "View and download simulation receipts for every deposit, delivery, and payment."}
          </p>
        </div>

        <VaultButton
          variant="secondary"
          onClick={handleExportCsv}
          icon={<Download className="h-4 w-4" strokeWidth={1.75} />}
        >
          {lang === "es" ? "Exportar CSV" : "Export CSV"}
        </VaultButton>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-vault-muted"
            strokeWidth={1.5}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === "es" ? "Buscar proyecto o recibo..." : "Search project or receipt..."
            }
            className="min-h-[44px] w-64 rounded-2xl border border-vault-border bg-vault-surface pl-10 pr-4 text-xs text-vault-text"
          />
        </div>

        <div className="flex flex-wrap gap-1 rounded-2xl border border-vault-border bg-vault-surface p-1 text-xs">
          {[
            { id: "all", es: "Todos", en: "All" },
            { id: "milestone_released", es: "Pagos liberados", en: "Released" },
            { id: "proof_anchored", es: "Pruebas", en: "Proofs" },
            { id: "funding", es: "Fondeos", en: "Funding" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setTypeFilter(f.id)}
              className={`min-h-[36px] rounded-xl px-3 font-semibold transition ${
                typeFilter === f.id
                  ? "bg-vault-text text-vault-bg"
                  : "text-vault-muted hover:text-vault-text"
              }`}
            >
              {lang === "es" ? f.es : f.en}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Table + Selected Receipt Inspector */}
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="vault-card overflow-x-auto rounded-3xl lg:col-span-8">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-vault-border text-[11px] uppercase tracking-wider text-vault-muted">
              <tr>
                <th className="px-5 py-4">ID / Tipo</th>
                <th className="px-5 py-4">
                  {lang === "es" ? "Bóveda e Hito" : "Vault & Milestone"}
                </th>
                <th className="px-5 py-4">
                  {lang === "es" ? "Monto" : "Amount"}
                </th>
                <th className="px-5 py-4">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vault-border">
              {filtered.map((tx) => {
                const isSelected = selectedTx?.id === tx.id;
                return (
                  <tr
                    key={tx.id}
                    onClick={() => setSelectedTx(tx)}
                    className={`cursor-pointer transition ${
                      isSelected
                        ? "bg-vault-elevated"
                        : "hover:bg-vault-elevated/50"
                    }`}
                  >
                    <td className="px-5 py-4">
                      <div className="font-mono font-bold text-vault-text">
                        {tx.id}
                      </div>
                      <div className="mt-1">{renderTypeBadge(tx.type)}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-vault-text">
                        {tx.vaultTitle}
                      </div>
                      <div className="mt-0.5 text-vault-muted">
                        {tx.milestoneTitle}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-mono font-bold tabular-nums text-vault-text">
                      {moneySign(tx.currency)}{tx.amountUsdc.toLocaleString("en-US")} {tx.currency}
                    </td>
                    <td className="px-5 py-4 font-mono text-vault-muted">
                      {new Date(tx.timestamp).toLocaleDateString(
                        lang === "es" ? "es-LA" : "en-US"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Receipt Inspector Panel */}
        <div className="vault-card rounded-3xl p-6 lg:col-span-4">
          {selectedTx ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-display text-base font-extrabold text-vault-text">
                  <IconReceiptCheck size={20} />
                  {selectedTx.id}
                </span>
                <span className="font-mono text-xs text-vault-success">
                  {selectedTx.settlementSeconds} s
                </span>
              </div>

              <div>
                <div className="font-display text-2xl font-extrabold tabular-nums text-vault-text">
                  {moneySign(selectedTx.currency)}{selectedTx.amountUsdc.toLocaleString("en-US")}{" "}
                  <span className="text-sm text-vault-cyan">
                    {selectedTx.currency}
                  </span>
                </div>
                <div className="text-xs text-vault-muted">
                  {selectedTx.vaultTitle} · {selectedTx.milestoneTitle}
                </div>
              </div>

              <p className="text-xs text-vault-muted">{selectedTx.source === "testnet_snapshot" ? (lang === "es" ? "Copia histórica de Testnet" : "Historical Testnet copy") : (lang === "es" ? "Simulación local; sin operación en cadena" : "Local simulation; nothing on chain")}</p>
              <p className="text-xs text-vault-muted">{lang === "es" ? "Red:" : "Network:"} {selectedTx.networkFeeXlm === undefined ? (lang === "es" ? "sin transacción" : "no transaction") : `${selectedTx.networkFeeXlm.toFixed(7)} XLM`}</p>
              <HashBlock
                label={
                  lang === "es"
                    ? "Código de operación (copia / simulación)"
                    : "Operation ID (copy / simulation)"
                }
                value={selectedTx.txHash}
                truncate
              />

              {selectedTx.sha256Proof && (
                <HashBlock
                  label={
                    lang === "es"
                      ? "Sello del archivo entregado"
                      : "Delivered file stamp"
                  }
                  value={selectedTx.sha256Proof}
                  showIdenticon
                  truncate
                />
              )}

              <div className="flex items-center justify-between pt-2 text-xs">
                <span className="inline-flex items-center gap-1 font-mono text-vault-cyan">
                  {lang === "es" ? "Registro" : "Record"} #{selectedTx.ledgerNumber.toLocaleString("en-US")}
                </span>
                <VaultButton
                  variant="primary"
                  size="sm"
                  onClick={() => setCelebrationReceipt(selectedTx)}
                >
                  {lang === "es" ? "Abrir recibo" : "Open receipt"}
                </VaultButton>
              </div>
            </div>
          ) : (
            <p className="text-xs text-vault-muted">
              {lang === "es"
                ? "Selecciona una operación para inspeccionar su recibo."
                : "Select a transaction to inspect its receipt."}
            </p>
          )}
        </div>
      </div>
      <NetworkFees />
    </div>
  );
}

export default function HistoryPage() {
  return (
    <AuthGuard>
      <HistoryContent />
    </AuthGuard>
  );
}
