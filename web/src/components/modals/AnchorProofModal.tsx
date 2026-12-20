"use client";
import React, { useEffect, useRef, useState } from "react";
import { useMockVaults, type VaultRecord, type VaultMilestone } from "@/context/MockVaultContext";
import { useLanguage } from "@/context/LanguageContext";
import { sha256Hex } from "@/lib/crypto";
import { PanelDialog } from "@/components/panel/Panel";
import { Icono } from "@/components/brand/Iconos";
function DeliveryForm({ vault, milestone, close }: { vault: VaultRecord; milestone: VaultMilestone; close: () => void }) {
  const { anchorProof } = useMockVaults(), { lang } = useLanguage(); const es = lang === "es";
  const [file, setFile] = useState<{ name: string; size: string; sha256: string } | null>(null);
  const [phase, setPhase] = useState<"choose" | "hashing" | "ready" | "saved">("choose");
  const [error, setError] = useState("");
  const saved = useRef(false), job = useRef(0);
  useEffect(() => () => { job.current++; }, []);
  async function process(file: File) {
    if (saved.current) return;
    const current = ++job.current;
    setPhase("hashing"); setError("");
    try {
      const sha256 = await sha256Hex(await file.arrayBuffer());
      if (current !== job.current) return;
      setFile({ name: file.name, size: `${file.size.toLocaleString(es ? "es-PE" : "en-US")} bytes`, sha256 }); setPhase("ready");
    } catch { if (current === job.current) { setPhase("choose"); setError(es ? "No se pudo leer el archivo. Elige otro o vuelve a intentarlo." : "Could not read the file. Choose another or try again."); } }
  }
  return <PanelDialog title={es ? "Registrar entrega" : "Log delivery"} onClose={close}><div className="p-form">
    <h3>{milestone.title}</h3><p className="p-note">{vault.title}</p>
    <div className="p-notice"><Icono nombre="hoja" /><p>{es ? "El archivo se queda en tu dispositivo. Calculamos su huella y guardamos el registro en este navegador." : "The file stays on your device. We compute its fingerprint and save the record in this browser."}</p></div>
    {error && <p role="alert" className="p-error">{error}</p>}
    {phase === "choose" && <div className="p-form" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); if (e.dataTransfer.files[0]) void process(e.dataTransfer.files[0]); }}><label>{es ? "Selecciona o arrastra el archivo entregado" : "Choose or drop the delivered file"}<input type="file" onChange={e => { if (e.target.files?.[0]) void process(e.target.files[0]); }} /></label><button type="button" className="p-button secondary" onClick={() => void process(new File([`Entrega de ejemplo — ${milestone.id}`], "entrega-ejemplo.txt", { type: "text/plain" }))}>{es ? "Usar un archivo de ejemplo" : "Use a sample file"}</button></div>}
    {phase === "hashing" && <p role="status">{es ? "Calculando la huella del archivo…" : "Computing the file fingerprint…"}</p>}
    {file && (phase === "ready" || phase === "saved") && <><h3>{file.name}</h3><p className="p-note">{file.size}</p><div className="p-hash"><span>SHA-256</span><code>{file.sha256}</code></div></>}
    {phase === "ready" && <><p>{es ? "Al confirmar comienza el plazo de revisión del cliente." : "Confirming starts the client's review window."}</p><div className="p-actions end"><button type="button" className="p-button secondary" onClick={() => { setFile(null); setPhase("choose"); }}>{es ? "Elegir otro archivo" : "Choose another file"}</button><button type="button" className="p-button" onClick={() => { if (saved.current || !file) return; saved.current = true; try { anchorProof(vault.id, milestone.id, { fileName: file.name, fileSize: file.size, sha256: file.sha256, zkVerified: false }); setPhase("saved"); } catch (err) { saved.current = false; setError(err instanceof Error ? err.message : (es ? "No se pudo guardar. El archivo sigue seleccionado." : "Could not save. Your file is still selected.")); } }}>{es ? "Confirmar entrega e iniciar revisión" : "Confirm delivery and start review"}</button></div></>}
    {phase === "saved" && <><p role="status">{es ? "Entrega registrada. El plazo de revisión ya empezó." : "Delivery logged. The review window has started."}</p><button type="button" className="p-button" onClick={close}>{es ? "Volver al acuerdo" : "Back to agreement"}</button></>}
    <p className="p-note">{es ? "Registro local. No se certifica la calidad de la entrega ni se genera una prueba ZK." : "Local record. Delivery quality is not certified and no ZK proof is generated."}</p>
  </div></PanelDialog>;
}
export default function AnchorProofModal() {
  const { anchorModalTarget: target, setAnchorModalTarget, vaults } = useMockVaults();
  if (!target) return null;
  const vault = vaults.find(v => v.id === target.vaultId), milestone = vault?.milestones.find(m => m.id === target.milestoneId);
  if (!vault || !milestone) return null;
  return <DeliveryForm key={`${vault.id}/${milestone.id}`} vault={vault} milestone={milestone} close={() => setAnchorModalTarget(null)} />;
}
