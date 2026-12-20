"use client";

import React, { useEffect, useRef } from "react";
import { Icono, Pinza } from "@/components/brand/Iconos";
import type { RingSegmentState } from "@/components/VaultRing";
import { useLanguage } from "@/context/LanguageContext";
import "./panel.css";

export function Estado({ state }: { state: RingSegmentState }) {
  const { lang } = useLanguage();
  const labels = {
    pending: ["Pendiente", "Pending"], in_vault: ["En medio", "Held"],
    in_progress: ["En curso", "In progress"], proof_anchored: ["Entrega registrada", "Delivery logged"],
    in_review: ["En revisión", "Under review"], released: ["Pagado", "Paid"], disputed: ["En disputa", "Disputed"],
  };
  return <span className={`p-estado ${state}`}>
    {state === "in_review" ? <Icono nombre="reloj" /> : state === "disputed" ? <Icono nombre="reparto" /> : <Pinza moneda={state === "released" ? "fuera" : "dentro"} />}
    {labels[state][lang === "es" ? 0 : 1]}
  </span>;
}

export function Vacio({ title, children }: { title: string; children?: React.ReactNode }) {
  return <div className="p-vacio"><Pinza size={48} /><h2>{title}</h2>{children}</div>;
}

/** Native modal: focus trap, inert background, Escape and return focus. */
export function PanelDialog({ title, children, onClose, className = "" }: {
  title: string; children: React.ReactNode; onClose: () => void; className?: string;
}) {
  const { lang } = useLanguage();
  const ref = useRef<HTMLDialogElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus();
    };
  }, []);
  return <dialog ref={ref} className={`producto p-dialog ${className}`} aria-label={title}
    onCancel={e => { e.preventDefault(); closeRef.current(); }}>
    <div className="p-dialog-head no-print"><h2>{title}</h2><button className="p-icon-button" type="button" onClick={onClose} aria-label={lang === "es" ? "Cerrar" : "Close"}>×</button></div>
    {children}
  </dialog>;
}
