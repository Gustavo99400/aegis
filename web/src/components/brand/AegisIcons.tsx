"use client";

import React from "react";

export interface AegisIconProps {
  size?: number;
  className?: string;
}

export type IconTone = "indigo" | "cyan" | "gold" | "emerald" | "coral";

/**
 * Flat tile for feature, KPI, modal and step icons (Talonario: no gradient, no glow).
 */
export function IconBadge({
  tone = "cyan",
  size = "md",
  children,
  className = "",
}: {
  tone?: IconTone;
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  className?: string;
}) {
  // Talonario: one flat tile for every tone; icons are monochrome and follow the ink colour.
  // The tone prop is kept for compatibility (status meaning lives in labels and chips).
  const tones: Record<IconTone, string> = {
    indigo: "border-vault-border bg-vault-elevated text-vault-text",
    cyan: "border-vault-border bg-vault-elevated text-vault-text",
    gold: "border-vault-border bg-vault-elevated text-vault-text",
    emerald: "border-vault-border bg-vault-elevated text-vault-text",
    coral: "border-vault-border bg-vault-elevated text-vault-text",
  };

  const boxes = {
    sm: "h-9 w-9 rounded-xl",
    md: "h-12 w-12 rounded-2xl",
    lg: "h-14 w-14 rounded-2xl",
  };

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center border ${tones[tone]} ${boxes[size]} ${className}`}
    >
      {children}
    </div>
  );
}

/* ============================================================================
   1. CORE PRODUCT & KPI ICONS (28x28 Precision Duotone Grid)
   ============================================================================ */

/** Bóveda Segura / Dinero Resguardado */
export function IconVaultLock({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <circle cx="14" cy="14" r="11" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.6" strokeDasharray="4 2.5" />
      <rect x="8.5" y="12.5" width="11" height="8.5" rx="2.5" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.7" />
      <path d="M10.8 12.5V10.2C10.8 8.43 12.23 7 14 7C15.77 7 17.2 8.43 17.2 10.2V12.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="14" cy="16.7" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** Pago Instantáneo en ~5 Segundos */
export function IconInstantBolt({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <circle cx="14" cy="14" r="11" fill="currentColor" fillOpacity="0.14" />
      <path d="M5.5 14C5.5 9.3 9.3 5.5 14 5.5C17.2 5.5 20 7.26 21.45 9.88" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M22.5 14C22.5 18.7 18.7 22.5 14 22.5C10.8 22.5 8 20.74 6.55 18.12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M15.2 6.8L9.8 14.6H14.1L12.8 21.2L18.2 13.4H13.9L15.2 6.8Z" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
    </svg>
  );
}

/** Sello Digital de Entrega (Sin Subir Archivos) */
export function IconFileSeal({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <path d="M7.5 5.5C7.5 4.4 8.4 3.5 9.5 3.5H16.2L21 8.3V21.5C21 22.6 20.1 23.5 19 23.5H9.5C8.4 23.5 7.5 22.6 7.5 21.5V5.5Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
      <path d="M16 3.7V8.5H20.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="10.3" y="11.2" width="3" height="3" rx="0.7" fill="currentColor" />
      <rect x="14.7" y="11.2" width="3" height="3" rx="0.7" fill="currentColor" />
      <rect x="10.3" y="15.4" width="3" height="3" rx="0.7" fill="currentColor" />
      <circle cx="19.5" cy="19.8" r="4.4" fill="var(--vault-elevated)" stroke="currentColor" strokeWidth="1.6" />
      <path d="M17.7 19.8L19 21.1L21.5 18.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Reloj de Liberación Automática */
export function IconAutoTimer({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <circle cx="14" cy="15" r="9.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.7" />
      <path d="M11.2 3.5H16.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M14 10.2V15L17.4 17.1" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="21.4" cy="8.2" r="2.3" fill="currentColor" />
    </svg>
  );
}

/** Acceso Biométrico con Huella o Rostro */
export function IconBiometricKey({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <rect x="4" y="4" width="20" height="20" rx="6" fill="currentColor" fillOpacity="0.14" />
      <path d="M8.5 5.5H6.8C5.8 5.5 5 6.3 5 7.3V9M19.5 5.5H21.2C22.2 5.5 23 6.3 23 7.3V9M8.5 22.5H6.8C5.8 22.5 5 21.7 5 20.7V19M19.5 22.5H21.2C22.2 22.5 23 21.7 23 20.7V19" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
      <path d="M10.2 12.2C10.9 10.5 12.3 9.5 14 9.5C15.7 9.5 17.1 10.5 17.8 12.2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
      <path d="M9.4 15.2C9.7 13 11.6 11.8 14 11.8C16.4 11.8 18.3 13 18.6 15.2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
      <path d="M11.6 17.8C12 16 12.9 14.5 14 14.5C15.1 14.5 16 16 16.4 17.8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="14" cy="18.8" r="1.15" fill="currentColor" />
    </svg>
  );
}

/** Bot Guía Paso a Paso / Concierge Estelar */
export function IconGuideConcierge({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <rect x="4.5" y="8" width="19" height="14.5" rx="6" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.7" />
      <path d="M14 4V8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="14" cy="3.6" r="1.8" fill="currentColor" />
      <circle cx="10.6" cy="14.2" r="1.5" fill="currentColor" />
      <circle cx="17.4" cy="14.2" r="1.5" fill="currentColor" />
      <path d="M11 18.2C11.9 19.1 13 19.5 14 19.5C15 19.5 16.1 19.1 17 18.2" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
      <path d="M2.5 14.5H4.5M23.5 14.5H25.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/* ============================================================================
   2. PROBLEM & SOLUTION STORYTELLING ICONS
   ============================================================================ */

/** Comisiones Altas vs Escudo 0,5% */
export function IconFeeShield({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <circle cx="13.5" cy="14" r="9.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.65" />
      <path d="M10 17.8L17.5 10.3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="10.7" cy="11.2" r="1.5" fill="currentColor" />
      <circle cx="16.8" cy="17" r="1.5" fill="currentColor" />
    </svg>
  );
}

/** Silencio / Clientes que dejan de responder */
export function IconNoGhosting({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <path d="M6 8.5C6 6.57 7.57 5 9.5 5H18.5C20.43 5 22 6.57 22 8.5V16.5C22 18.43 20.43 20 18.5 20H12L7.2 23.2V20C6.5 19.4 6 18.04 6 16.5V8.5Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeDasharray="4 2.2" />
      <circle cx="10.8" cy="12.5" r="1.35" fill="currentColor" />
      <circle cx="14" cy="12.5" r="1.35" fill="currentColor" />
      <circle cx="17.2" cy="12.5" r="1.35" fill="currentColor" fillOpacity="0.45" />
    </svg>
  );
}

/** Equilibrio y Resolución Justa */
export function IconFairBalance({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <path d="M14 5V22.5M9.5 22.5H18.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M6.5 9.5H21.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M6.5 9.5L4.2 15.5H8.8L6.5 9.5Z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M21.5 9.5L19.2 15.5H23.8L21.5 9.5Z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="14" cy="5.5" r="1.8" fill="currentColor" />
    </svg>
  );
}

/* ============================================================================
   3. AUDIENCE, VERIFICATION, RECEIPT & CURRENCY ICONS
   ============================================================================ */

/** Profesionales Independientes / Voy a cobrar */
export function IconFreelancerCraft({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <rect x="4.5" y="5.5" width="19" height="14" rx="3.2" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.65" />
      <path d="M3.5 22.5H24.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M11 10.5L8.5 12.6L11 14.7M17 10.5L19.5 12.6L17 14.7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="12.6" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** Estudios y Agencias / Proyectos por Etapas */
export function IconAgencyStages({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <rect x="5" y="5.5" width="11" height="4.5" rx="1.6" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.55" />
      <rect x="8.5" y="11.8" width="11" height="4.5" rx="1.6" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.55" />
      <rect x="12" y="18.1" width="11" height="4.5" rx="1.6" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.55" />
    </svg>
  );
}

/** Clientes y Empresas Internacionales / Voy a pagar */
export function IconGlobalBuyer({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <circle cx="13.5" cy="14" r="9.2" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.65" />
      <ellipse cx="13.5" cy="14" rx="4.2" ry="9.2" stroke="currentColor" strokeWidth="1.45" />
      <path d="M4.6 14H22.4" stroke="currentColor" strokeWidth="1.45" />
      <circle cx="20.5" cy="20.2" r="4" fill="var(--vault-elevated)" stroke="currentColor" strokeWidth="1.55" />
      <path d="M18.9 20.2L20 21.3L22.2 19.1" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Recibo Oficial Certificado */
export function IconReceiptCheck({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <path d="M7 5.5C7 4.4 7.9 3.5 9 3.5H19C20.1 3.5 21 4.4 21 5.5V23.5L18.5 21.7L16.2 23.5L14 21.7L11.8 23.5L9.5 21.7L7 23.5V5.5Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" />
      <path d="M10.8 11.8L13.1 14.1L17.5 9.7" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10.5 17.2H17.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Escáner Verificador de Archivos */
export function IconVerifyScanner({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <circle cx="13" cy="13" r="7.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.75" />
      <path d="M18.6 18.6L23.2 23.2" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M10.4 13L12.2 14.8L15.8 11.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Moneda Local en Tiempo Real */
export function IconLocalCurrency({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <circle cx="11.5" cy="12" r="6.5" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.65" />
      <circle cx="17" cy="16.5" r="6" fill="var(--vault-elevated)" stroke="currentColor" strokeWidth="1.65" />
      <path d="M17 13.8V19.2M15.4 15.3H18C18.7 15.3 19.2 15.8 19.2 16.4C19.2 17 18.7 17.5 18 17.5H15.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Privacidad Total de Archivos */
export function IconPrivacyShield({ size = 24, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" className={className}>
      <path d="M14 4L22.5 7.4V14.1C22.5 19.5 18.9 23.4 14 25C9.1 23.4 5.5 19.5 5.5 14.1V7.4L14 4Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <rect x="11" y="13.2" width="6" height="5" rx="1.4" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12.3 13.2V11.6C12.3 10.66 13.06 9.9 14 9.9C14.94 9.9 15.7 10.66 15.7 11.6V13.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/* ============================================================================
   4. BESPOKE NAVIGATION BAR ICONS (Desktop & Mobile Tab Bar)
   ============================================================================ */

export function IconNavHome({ size = 18, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 10.5L12 4L20 10.5V19C20 19.83 19.33 20.5 18.5 20.5H5.5C4.67 20.5 4 19.83 4 19V10.5Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M9.5 20.5V14.5H14.5V20.5" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    </svg>
  );
}

export function IconNavAgreements({ size = 18, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.75" strokeDasharray="5 2.5" />
      <circle cx="12" cy="12" r="3.6" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

export function IconNavCreate({ size = 18, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5.5" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 8.2V15.8M8.2 12H15.8" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export function IconNavVerify({ size = 18, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M12 3.5L19 6.3V11.8C19 16.3 16 19.6 12 21C8 19.6 5 16.3 5 11.8V6.3L12 3.5Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M9.2 12.1L11.1 14L15 10.1" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconNavReceipts({ size = 18, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M6 4.5H18V19.8L15.8 18.2L13.9 19.8L12 18.2L10.1 19.8L8.2 18.2L6 19.8V4.5Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M9 9.2H15M9 13H13.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function IconNavSettings({ size = 18, className = "" }: AegisIconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M4 8H20M4 16H20" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="9" cy="8" r="2.6" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="15" cy="16" r="2.6" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}
