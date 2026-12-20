"use client";

import { moneySign } from "@/lib/money";
import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import evidence from "@/lib/testnet-evidence-data.json";
import type { RingSegmentState } from "@/components/VaultRing";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/auth";

export type WalletProviderName =
  | "Passkey"
  | "Freighter"
  | "xBull"
  | "LOBSTR"
  | "Albedo";
export type RolePerspective = UserRole;

export interface AnchoredProof {
  id: string;
  vaultId: string;
  vaultTitle: string;
  milestoneId: string;
  milestoneTitle: string;
  fileName: string;
  fileSize: string;
  sha256: string;
  anchoredAt: string; // ISO date
  ledgerNumber: number;
  txHash: string;
  authorName: string;
  zkVerified?: boolean;
}

export interface DisputeInfo {
  reason: string;
  details: string;
  proposedFreelancerPct: number;
  settledFreelancerPct?: number;
  openedBy: RolePerspective;
  openedAt: string;
  deadlineAt: string;
  status: "open" | "resolved";
}

export interface VaultMilestone {
  id: string;
  number: number;
  title: string;
  description: string;
  amountUsdc: number;
  dueDate: string;
  state: RingSegmentState;
  reviewDeadlineIso?: string;
  proof?: AnchoredProof;
  dispute?: DisputeInfo;
  releasedAt?: string;
}

export interface VaultActivityItem {
  id: string;
  timestamp: string;
  titleEs: string;
  titleEn: string;
  actor: string;
  txHash?: string;
  ledger?: number;
}

export interface VaultRecord {
  id: string;
  title: string;
  category: string;
  currency: "USDC" | "XLM" | "EURC";
  totalUsdc: number;
  releasedUsdc: number;
  refundedUsdc?: number;
  arbiterAddress?: string;
  autoReleaseDays: number;
  autoReleaseSeconds?: number;
  requireHashProof: boolean;
  disputePolicy: "split_mediation" | "neutral_panel";
  createdAt: string;
  contractAddress: string;
  client: {
    name: string;
    org: string;
    address: string;
    email: string;
  };
  freelancer: {
    name: string;
    org: string;
    address: string;
    email: string;
  };
  milestones: VaultMilestone[];
  activities: VaultActivityItem[];
}

export interface TransactionReceipt {
  id: string;
  vaultId: string;
  vaultTitle: string;
  milestoneTitle: string;
  type: "funding" | "proof_anchored" | "milestone_released" | "auto_released" | "dispute_split" | "refund";
  amountUsdc: number;
  feeUsdc: number;
  currency: string;
  timestamp: string;
  settlementSeconds: number;
  fromAddress: string;
  toAddress: string;
  txHash: string;
  sha256Proof?: string;
  ledgerNumber: number;
  networkFeeXlm?: number;
  source?: "simulation" | "testnet_snapshot";
}

export interface ToastNotice {
  id: string;
  message: string;
  variant: "success" | "info" | "warning" | "error";
}

interface CreateVaultPayload {
  role: RolePerspective;
  title: string;
  counterpartyName: string;
  counterpartyContact: string;
  currency: "USDC" | "XLM" | "EURC";
  autoReleaseDays: number;
  autoReleaseSeconds?: number;
  requireHashProof: boolean;
  disputePolicy: "split_mediation" | "neutral_panel";
  milestones: {
    title: string;
    description: string;
    amountUsdc: number;
    dueDate: string;
  }[];
}

interface MockVaultContextValue {
  hydrated: boolean;
  /** Role of the signed-in account; null without a session, so every role check fails closed. */
  roleView: RolePerspective | null;
  wallet: {
    connected: boolean;
    provider: WalletProviderName | null;
    address: string;
    displayName: string;
  };
  preferredFiat: "PEN" | "COP" | "BRL" | "MXN" | "ARS" | "EUR";
  setPreferredFiat: (
    fiat: "PEN" | "COP" | "BRL" | "MXN" | "ARS" | "EUR"
  ) => void;
  isOfflineSimulated: boolean;
  setIsOfflineSimulated: (val: boolean) => void;

  vaults: VaultRecord[];
  proofsRegistry: AnchoredProof[];
  transactions: TransactionReceipt[];

  // Modals State
  walletModalOpen: boolean;
  setWalletModalOpen: (open: boolean) => void;
  anchorModalTarget: { vaultId: string; milestoneId: string } | null;
  setAnchorModalTarget: (
    target: { vaultId: string; milestoneId: string } | null
  ) => void;
  disputeModalTarget: { vaultId: string; milestoneId: string } | null;
  setDisputeModalTarget: (
    target: { vaultId: string; milestoneId: string } | null
  ) => void;
  celebrationReceipt: TransactionReceipt | null;
  setCelebrationReceipt: (receipt: TransactionReceipt | null) => void;
  guideOpen: boolean;
  setGuideOpen: (open: boolean) => void;
  journeyProgress: {
    createdAgreement: boolean;
    loggedDelivery: boolean;
    releasedPayout: boolean;
  };

  // Core Actions
  createVault: (payload: CreateVaultPayload) => VaultRecord;
  anchorProof: (
    vaultId: string,
    milestoneId: string,
    fileData: {
      fileName: string;
      fileSize: string;
      sha256: string;
      zkVerified?: boolean;
    }
  ) => AnchoredProof;
  releaseMilestone: (
    vaultId: string,
    milestoneId: string,
    isAuto?: boolean
  ) => TransactionReceipt | null;
  openDispute: (
    vaultId: string,
    milestoneId: string,
    input: { reason: string; details: string; proposedFreelancerPct: number }
  ) => void;
  /** True only for the signed-in arbiter designated in that agreement. */
  canResolveDispute: (vault: VaultRecord) => boolean;
  resolveDispute: (
    vaultId: string,
    milestoneId: string,
    freelancerPct: number
  ) => void;

  toasts: ToastNotice[];
  pushToast: (message: string, variant?: ToastNotice["variant"]) => void;
  dismissToast: (id: string) => void;
}

const PROOF_500: AnchoredProof = {
  id: "PRF-500",
  vaultId: "VLT-500",
  vaultTitle: "Identidad Visual y App Web — Estudio Lima",
  milestoneId: "M-500-1",
  milestoneTitle: "Entrega 1 · Identidad Visual y Wireframes",
  fileName: "Entrega-01-Identidad-Visual-Estudio-Lima.pdf",
  fileSize: "Original no incluido en la evidencia",
  sha256: "e60ea78b2e2ff68e1d27b5ebbaa6a3fac8b21236eea473b490d4f353c2f30119",
  anchoredAt: "2026-12-19T18:04:30Z",
  ledgerNumber: 6335963,
  txHash: "493734400ed995ec9552938695f6db8d4ccfbadb9da2962eee13a7e421b9fcf2",
  authorName: "Camila Paredes",
};

const PROOF_500_SECOND: AnchoredProof = {
    ...PROOF_500, id: "PRF-500-2", milestoneId: "M-500-2", milestoneTitle: "Entrega 2 · Prototipo Interactivo y Handoff",
    fileName: evidence.endToEndFlow.transactions.submitMilestone1Sha256.fileName, fileSize: "Original no incluido en la evidencia",
    sha256: evidence.endToEndFlow.transactions.submitMilestone1Sha256.sha256, anchoredAt: "2026-12-19T18:04:40Z",
    txHash: evidence.endToEndFlow.transactions.submitMilestone1Sha256.hash, ledgerNumber: 6335965,
  };
const PROOF_1: AnchoredProof = {
  id: "PRF-901",
  vaultId: "VLT-204",
  vaultTitle: "Rediseño UX/UI Plataforma Fintech Andina",
  milestoneId: "M-204-1",
  milestoneTitle: "Investigación, Arquitectura y Wireframes",
  fileName: "entrega-1.txt (ejemplo)",
  fileSize: "59 bytes",
  sha256: "b46b0f3f18eed564dadb67f0edaf1a70241c90c4a1037acfa56fd8d7d969ad22",
  anchoredAt: "2026-11-28T15:20:00Z",
  ledgerNumber: 54810204,
  txHash: "7c9a8d4f2e1b6c5a9081f23e4d5c6b7a8901e2f3a4b5c6d7e8f90123456789ab",
  authorName: "Abel Luciano Aragon",
};

const PROOF_2: AnchoredProof = {
  id: "PRF-902",
  vaultId: "VLT-204",
  vaultTitle: "Rediseño UX/UI Plataforma Fintech Andina",
  milestoneId: "M-204-2",
  milestoneTitle: "Sistema de Diseño Figma + Prototipo Interactivo",
  fileName: "entrega-2.txt (ejemplo)",
  fileSize: "59 bytes",
  sha256: "932ddc262327f1423f52a1138ddefdc6bed18e0739b58ae7fd4694afc6cb3a3f",
  anchoredAt: "2026-12-06T18:40:00Z",
  ledgerNumber: 54889412,
  txHash: "4a1f9c8e7d6b5a43210fedcba9876543210abcdef1234567890abcdef1234567",
  authorName: "Abel Luciano Aragon",
};

const PROOF_3: AnchoredProof = {
  id: "PRF-903",
  vaultId: "VLT-206",
  vaultTitle: "App Móvil B2B Exportaciones Pacífico",
  milestoneId: "M-206-2",
  milestoneTitle: "Módulo de Órdenes y Sincronización Offline",
  fileName: "entrega-3.txt (ejemplo)",
  fileSize: "59 bytes",
  sha256: "057472053327d674cc6d70906a9b5b38968ff0baf0e79604d56d0e6107bceee5",
  anchoredAt: "2026-12-05T11:15:00Z",
  ledgerNumber: 54871109,
  txHash: "9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c",
  authorName: "Abel Luciano Aragon",
};

// Values that depend on when the page loaded; the seed fingerprint below leaves them out.
const timeDependentSeedValues = new Set<string>();
// Future deadline ~2 days + 14 hours from current session start for live countdown
const futureHours = (hrs: number) => {
  const iso = new Date(Date.now() + hrs * 3600 * 1000).toISOString();
  timeDependentSeedValues.add(iso);
  return iso;
};

const INITIAL_VAULTS: VaultRecord[] = [
  {
    id: "VLT-500",
    title: "Identidad Visual y App Web — Estudio Lima",
    category: "Diseño de Marca & Producto (Copia de evidencia 500 XLM)",
    currency: "XLM",
    totalUsdc: 500,
    releasedUsdc: 500,
    autoReleaseDays: 60 / 86400,
    autoReleaseSeconds: 60,
    requireHashProof: true,
    disputePolicy: "split_mediation",
    createdAt: "2026-12-19T18:04:20Z",
    contractAddress: "CDJAZ6GLBEDV2FQZF5TO75WXRJMRPVC6UKQW3Q5WQMJXZ6Q6DWCFUVY2",
    client: {
      name: "Gustavo Alexander Flores",
      org: "NorthBridge FinTech (Cliente Internacional)",
      address: "GAHVK25KAU6RBVCGAV7QCDPKOYTQFXONVR65YVJGZBKG4Y3NFCYQIHQP",
      email: "gustavo@northbridge.io",
    },
    freelancer: {
      name: "Camila Paredes",
      org: "Estudio Lima Diseño (Perú)",
      address: "GA3XIRHLP3ZYZGICZOLQUCXZAFYVPUP7K5WKY3FEN6KJUIPHREKEX6LE",
      email: "camila@estudiolima.pe",
    },
    milestones: [
      {
        id: "M-500-1",
        number: 1,
        title: "Entrega 1 · Identidad Visual y Wireframes",
        description:
          "Sistema gráfico principal, paleta de color y 8 pantallas base listas para revisión.",
        amountUsdc: 250,
        dueDate: "2026-12-21",
        state: "released",
        proof: PROOF_500,
        releasedAt: "2026-12-19T18:04:35Z",
      },
      {
        id: "M-500-2",
        number: 2,
        title: "Entrega 2 · Prototipo Interactivo y Handoff",
        description:
          "Prototipo navegable responsive y archivos finales listos para implementación.",
        amountUsdc: 250,
        dueDate: "2026-12-26",
        state: "released",
        proof: PROOF_500_SECOND,
        reviewDeadlineIso: "2026-12-19T18:05:40Z",
        releasedAt: "2026-12-19T18:05:55Z",
      },
    ],
    activities: [{ id: "ACT-500-AUTO", timestamp: "2026-12-19T18:05:55Z", titleEs: "Copia testnet: Entrega 2 pagada tras 60 s, 250 XLM (248,75 netos)", titleEn: "Testnet snapshot: Delivery 2 paid after 60 s, 250 XLM (248.75 net)", actor: "Camila Paredes", txHash: evidence.endToEndFlow.transactions.claimAutoReleaseMilestone1After60s.hash, ledger: 6335980 },
      {
        id: "ACT-500-1",
        timestamp: "2026-12-19T18:04:35Z",
        titleEs:
          "Entrega 1 aprobada y pagada en Stellar Testnet (248,75 neto + 1,25 tarifa propuesta 0,5% · 4,85 s observados)",
        titleEn:
          "Delivery 1 approved & paid on Stellar Testnet (248.75 net + 1.25 proposed 0.5% fee · 4.85 s observed)",
        actor: "Gustavo Alexander Flores",
        txHash: "d4431b93c87bde56c0beb6fb61533836e77431796decbbc927c24434068037ca",
        ledger: 6335964,
      },
      {
        id: "ACT-500-2",
        timestamp: "2026-12-19T18:04:30Z",
        titleEs: "Huella local SHA-256 registrada para Entrega 1 en Testnet",
        titleEn: "Local SHA-256 fingerprint registered for Delivery 1 on Testnet",
        actor: "Camila Paredes",
        txHash: "493734400ed995ec9552938695f6db8d4ccfbadb9da2962eee13a7e421b9fcf2",
        ledger: 6335963,
      },
      {
        id: "ACT-500-3",
        timestamp: "2026-12-19T18:04:20Z",
        titleEs: "Acuerdo creado y fondeado (500 XLM · 2 entregas de 250 XLM) en AegisCore Testnet",
        titleEn: "Agreement created & funded (500 XLM · 2 deliveries of 250 XLM) on AegisCore Testnet",
        actor: "Gustavo Alexander Flores",
        txHash: "a6cf9ed88261af3815e0b3385e1e101760e4d607640da6d42289c8ef8d4a21e2",
        ledger: 6335961,
      },
    ],
  },
  {
    id: "VLT-204",
    title: "Rediseño UX/UI Plataforma Fintech Andina",
    category: "Diseño de Producto & UI",
    currency: "USDC",
    totalUsdc: 4800,
    releasedUsdc: 1400,
    autoReleaseDays: 5,
    requireHashProof: true,
    disputePolicy: "split_mediation",
    createdAt: "2026-11-24T14:00:00Z",
    contractAddress: "CB7AEGISVAULTSOROBANSEP41PROTOCOL30LATAMBRIDGE99204X",
    client: {
      name: "Gustavo Alexander Flores",
      org: "NorthBridge FinTech (Lima / Miami)",
      address: "GB7GUSTAVOFLORESVERANORTHBRIDGECLIENTSTELLARVAULT772A",
      email: "gustavo@northbridge.io",
    },
    freelancer: {
      name: "Abel Luciano Aragon",
      org: "Estudio Aegis Digital (Cusco)",
      address: "GA3ABELLUCIANOARAGONALVAROFREELANCERSTELLARVAULT883B",
      email: "abel@aegis.studio",
    },
    milestones: [
      {
        id: "M-204-1",
        number: 1,
        title: "Investigación, Arquitectura y Wireframes",
        description:
          "Mapa completo de flujos, arquitectura de información y 18 wireframes de baja/media fidelidad.",
        amountUsdc: 1400,
        dueDate: "2026-11-29",
        state: "released",
        proof: PROOF_1,
        releasedAt: "2026-11-28T19:05:00Z",
      },
      {
        id: "M-204-2",
        number: 2,
        title: "Sistema de Diseño Figma + Prototipo Interactivo",
        description:
          "Tokens de color oscuro/claro, librería de componentes accesibles WCAG AA y prototipo navegable.",
        amountUsdc: 1800,
        dueDate: "2026-12-10",
        state: "in_review",
        reviewDeadlineIso: futureHours(62),
        proof: PROOF_2,
      },
      {
        id: "M-204-3",
        number: 3,
        title: "Entrega Handoff Frontend + Pruebas de Usabilidad",
        description:
          "Documentación final de estados, guía de animaciones y sesión grabada con 5 usuarios reales.",
        amountUsdc: 1600,
        dueDate: "2026-12-18",
        state: "in_vault",
      },
    ],
    activities: [
      {
        id: "ACT-1",
        timestamp: "2026-12-06T18:40:00Z",
        titleEs: "Prueba SHA-256 anclada en Hito 2 · Cuenta regresiva de 5 días iniciada",
        titleEn: "SHA-256 proof anchored on Milestone 2 · 5-day review timer started",
        actor: "Abel Luciano Aragon",
        txHash: PROOF_2.txHash,
        ledger: PROOF_2.ledgerNumber,
      },
      {
        id: "ACT-2",
        timestamp: "2026-11-28T19:05:00Z",
        titleEs: "Hito 1 aprobado y liberado ($1,400 USDC en 4,8 s)",
        titleEn: "Milestone 1 approved & released ($1,400 USDC in 4.8 s)",
        actor: "Gustavo Alexander Flores",
        txHash: "2f8e1d4c5b6a79081726354433221100ffeeddccbbaa99887766554433221100",
        ledger: 54812900,
      },
      {
        id: "ACT-3",
        timestamp: "2026-11-24T14:02:00Z",
        titleEs: "Bóveda fondeada con $4,800 USDC · Fondos protegidos en Soroban",
        titleEn: "Vault funded with $4,800 USDC · Funds protected in Soroban",
        actor: "Gustavo Alexander Flores",
        txHash: "1a2b3c4d5e6f7081920a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcd",
        ledger: 54760112,
      },
    ],
  },
  {
    id: "VLT-205",
    title: "Desarrollo API Pasarela B2B Multi-Moneda",
    category: "Ingeniería Backend & Cloud",
    currency: "USDC",
    totalUsdc: 3200,
    releasedUsdc: 1200,
    autoReleaseDays: 7,
    requireHashProof: true,
    disputePolicy: "split_mediation",
    createdAt: "2026-12-01T10:30:00Z",
    contractAddress: "CD9AEGISVAULTAPIBACKENDCORDILLERALABSPROTOCOL3088205Y",
    client: {
      name: "Valeria Mendoza",
      org: "AndesPay S.A.C. (Bogotá)",
      address: "GD4VALERIAMENDOZAANDESPAYBOGOTACLIENTSTELLARVAULT441C",
      email: "valeria@andespay.co",
    },
    freelancer: {
      name: "Abel Luciano Aragon",
      org: "Estudio Aegis Digital (Cusco)",
      address: "GA3ABELLUCIANOARAGONALVAROFREELANCERSTELLARVAULT883B",
      email: "abel@aegis.studio",
    },
    milestones: [
      {
        id: "M-205-1",
        number: 1,
        title: "Especificación OpenAPI 3.1 y Esquema de Seguridad",
        description: "Contratos de endpoints, autenticación mTLS y entorno sandbox.",
        amountUsdc: 1200,
        dueDate: "2026-12-04",
        state: "released",
        releasedAt: "2026-12-04T16:20:00Z",
      },
      {
        id: "M-205-2",
        number: 2,
        title: "Motor de Liquidación + Suite de Tests Integrales",
        description: "Cobertura >90%, webhooks firmados con HMAC y pruebas de carga.",
        amountUsdc: 1100,
        dueDate: "2026-12-13",
        state: "in_progress",
      },
      {
        id: "M-205-3",
        number: 3,
        title: "Despliegue Producción + Documentación Operativa",
        description: "Infraestructura Terraform, monitoreo y transferencia al equipo.",
        amountUsdc: 900,
        dueDate: "2026-12-20",
        state: "pending",
      },
    ],
    activities: [
      {
        id: "ACT-205-1",
        timestamp: "2026-12-04T16:20:00Z",
        titleEs: "Hito 1 liberado ($1,200 USDC en 4,6 s)",
        titleEn: "Milestone 1 released ($1,200 USDC in 4.6 s)",
        actor: "Valeria Mendoza",
        ledger: 54860118,
      },
    ],
  },
  {
    id: "VLT-206",
    title: "App Móvil B2B Exportaciones Pacífico",
    category: "Desarrollo Móvil React Native",
    currency: "USDC",
    totalUsdc: 5400,
    releasedUsdc: 1800,
    autoReleaseDays: 5,
    requireHashProof: true,
    disputePolicy: "split_mediation",
    createdAt: "2026-11-19T09:15:00Z",
    contractAddress: "CA2AEGISVAULTMOBILEPACIFICOEXPORTACIONESSTELLAR77206Z",
    client: {
      name: "Gustavo Alexander Flores",
      org: "NorthBridge FinTech (Lima / Miami)",
      address: "GB7GUSTAVOFLORESVERANORTHBRIDGECLIENTSTELLARVAULT772A",
      email: "gustavo@northbridge.io",
    },
    freelancer: {
      name: "Sofía Alarcón",
      org: "Pacífico Mobile Studio (Santiago)",
      address: "GC8SOFIAALARCONPACIFICOMOBILESTUDIOSANTIAGOVAULT912D",
      email: "sofia@pacificomobile.cl",
    },
    milestones: [
      {
        id: "M-206-1",
        number: 1,
        title: "Autenticación Biométrica y Catálogo Base",
        description: "Login seguro, navegación offline-first y vistas de inventario.",
        amountUsdc: 1800,
        dueDate: "2026-11-26",
        state: "released",
        releasedAt: "2026-11-26T17:10:00Z",
      },
      {
        id: "M-206-2",
        number: 2,
        title: "Módulo de Órdenes y Sincronización Offline",
        description: "Cola local encriptada y sincronización automática al recuperar señal.",
        amountUsdc: 2000,
        dueDate: "2026-12-06",
        state: "disputed",
        proof: PROOF_3,
        dispute: {
          reason: "Diferencia parcial en criterios de aceptación iOS",
          details:
            "El flujo en Android está completo (100%), pero queda pendiente ajustar la reconexión en segundo plano en iOS 18. Proponemos liberar el 75% ahora y cerrar este entregable de mutuo acuerdo.",
          proposedFreelancerPct: 75,
          openedBy: "client",
          openedAt: "2026-12-07T14:00:00Z",
          deadlineAt: futureHours(48),
          status: "open",
        },
      },
      {
        id: "M-206-3",
        number: 3,
        title: "Publicación App Store & Google Play",
        description: "Builds firmados, fichas de tienda y soporte de lanzamiento.",
        amountUsdc: 1600,
        dueDate: "2026-12-19",
        state: "in_vault",
      },
    ],
    activities: [
      {
        id: "ACT-206-1",
        timestamp: "2026-12-07T14:00:00Z",
        titleEs: "Revisión pausada · Propuesta de resolución parcial (75% / 25%)",
        titleEn: "Review paused · Partial split resolution proposed (75% / 25%)",
        actor: "Gustavo Alexander Flores",
        ledger: 54894010,
      },
    ],
  },
  {
    id: "VLT-201",
    title: "Auditoría Frontend & Optimización Core Web Vitals",
    category: "Performance Web & Accesibilidad",
    currency: "USDC",
    totalUsdc: 2100,
    releasedUsdc: 2100,
    autoReleaseDays: 3,
    requireHashProof: true,
    disputePolicy: "split_mediation",
    createdAt: "2026-11-10T12:00:00Z",
    contractAddress: "CC5AEGISVAULTCOMPLETEDWEBVITALSPROTOCOL30VERIFIED201W",
    client: {
      name: "Lucas Thorne",
      org: " HarborGrid Commerce (Austin)",
      address: "GA9LUCASTHORNEHARBORGRIDCOMMERCEAUSTINCLIENTVAULT334E",
      email: "lucas@harborgrid.com",
    },
    freelancer: {
      name: "Abel Luciano Aragon",
      org: "Estudio Aegis Digital (Cusco)",
      address: "GA3ABELLUCIANOARAGONALVAROFREELANCERSTELLARVAULT883B",
      email: "abel@aegis.studio",
    },
    milestones: [
      {
        id: "M-201-1",
        number: 1,
        title: "Diagnóstico Lighthouse + Plan de Remediación",
        description: "Reporte técnico completo de LCP, CLS, INP y contraste WCAG AA.",
        amountUsdc: 900,
        dueDate: "2026-11-14",
        state: "released",
        releasedAt: "2026-11-14T15:00:00Z",
      },
      {
        id: "M-201-2",
        number: 2,
        title: "Implementación PRs y Validación en Producción",
        description: "Score 99/100 verificado en móvil y escritorio.",
        amountUsdc: 1200,
        dueDate: "2026-11-20",
        state: "released",
        releasedAt: "2026-11-20T18:30:00Z",
      },
    ],
    activities: [
      {
        id: "ACT-201-1",
        timestamp: "2026-11-20T18:30:00Z",
        titleEs: "Bóveda completada al 100% · $2,100 USDC liquidados sin disputas",
        titleEn: "Vault 100% completed · $2,100 USDC settled with zero disputes",
        actor: "Lucas Thorne",
        ledger: 54710882,
      },
    ],
  },
];

const EVIDENCE_TITLES: Record<string, string> = {
  createAndFund500: "Depósito completo (2 entregas)",
  submitMilestone0Sha256: "Entrega 1 · Huella registrada",
  approveMilestone0Payout: "Entrega 1 · Aprobada y pagada",
  submitMilestone1Sha256: "Entrega 2 · Huella registrada",
  claimAutoReleaseMilestone1After60s: "Entrega 2 · Cobrada tras el plazo de 60 s",
};

const INITIAL_TRANSACTIONS: TransactionReceipt[] = [
    ...Object.entries(evidence.endToEndFlow.transactions).map(([key, tx]) => ({
      id: "TX-500-" + key, vaultId: "VLT-500", vaultTitle: "Identidad Visual y App Web — Estudio Lima", milestoneTitle: EVIDENCE_TITLES[key] ?? key,
      type: (key.startsWith("create") ? "funding" : key.startsWith("submit") ? "proof_anchored" : key.startsWith("claim") ? "auto_released" : "milestone_released") as TransactionReceipt["type"],
      amountUsdc: key.startsWith("create") ? 500 : 250, feeUsdc: key.startsWith("approve") || key.startsWith("claim") ? 1.25 : 0,
      currency: "XLM", timestamp: tx.createdAt, settlementSeconds: tx.observedRoundtripSecs,
      fromAddress: key.startsWith("create") ? evidence.accounts.client.address : evidence.contracts.aegisCore.id,
      toAddress: key.startsWith("submit") || key.startsWith("create") ? evidence.contracts.aegisCore.id : evidence.accounts.freelancer.address,
      txHash: tx.hash, ledgerNumber: tx.ledger, networkFeeXlm: tx.feeChargedStroops / 1e7, source: "testnet_snapshot" as const,
      sha256Proof: "sha256" in tx ? tx.sha256 : undefined,
    })),
  {
    id: "TX-8841",
    vaultId: "VLT-204",
    vaultTitle: "Rediseño UX/UI Plataforma Fintech Andina",
    milestoneTitle: "Hito 2 · Sistema de Diseño Figma + Prototipo Interactivo",
    type: "proof_anchored",
    amountUsdc: 1800,
    feeUsdc: 0,
    currency: "USDC",
    timestamp: "2026-12-06T18:40:00Z",
    settlementSeconds: 4.5,
    fromAddress: "GA3ABELLUCIANOARAGONALVAROFREELANCERSTELLARVAULT883B",
    toAddress: "CB7AEGISVAULTSOROBANSEP41PROTOCOL30LATAMBRIDGE99204X",
    txHash: PROOF_2.txHash,
    sha256Proof: PROOF_2.sha256,
    ledgerNumber: PROOF_2.ledgerNumber,
  },
  {
    id: "TX-8832",
    vaultId: "VLT-205",
    vaultTitle: "Desarrollo API Pasarela B2B Multi-Moneda",
    milestoneTitle: "Hito 1 · Especificación OpenAPI 3.1 y Esquema de Seguridad",
    type: "milestone_released",
    amountUsdc: 1200,
    feeUsdc: 6,
    currency: "USDC",
    timestamp: "2026-12-04T16:20:00Z",
    settlementSeconds: 4.6,
    fromAddress: "CD9AEGISVAULTAPIBACKENDCORDILLERALABSPROTOCOL3088205Y",
    toAddress: "GA3ABELLUCIANOARAGONALVAROFREELANCERSTELLARVAULT883B",
    txHash: "5e4d3c2b1a0987654321fedcba0987654321abcdef0123456789abcdef543210",
    ledgerNumber: 54860118,
  },
  {
    id: "TX-8819",
    vaultId: "VLT-204",
    vaultTitle: "Rediseño UX/UI Plataforma Fintech Andina",
    milestoneTitle: "Hito 1 · Investigación, Arquitectura y Wireframes",
    type: "milestone_released",
    amountUsdc: 1400,
    feeUsdc: 7,
    currency: "USDC",
    timestamp: "2026-11-28T19:05:00Z",
    settlementSeconds: 4.8,
    fromAddress: "CB7AEGISVAULTSOROBANSEP41PROTOCOL30LATAMBRIDGE99204X",
    toAddress: "GA3ABELLUCIANOARAGONALVAROFREELANCERSTELLARVAULT883B",
    txHash: "2f8e1d4c5b6a79081726354433221100ffeeddccbbaa99887766554433221100",
    sha256Proof: PROOF_1.sha256,
    ledgerNumber: 54812900,
  },
  {
    id: "TX-8804",
    vaultId: "VLT-204",
    vaultTitle: "Rediseño UX/UI Plataforma Fintech Andina",
    milestoneTitle: "Depósito inicial de bóveda completa (3 hitos)",
    type: "funding",
    amountUsdc: 4800,
    feeUsdc: 0,
    currency: "USDC",
    timestamp: "2026-11-24T14:02:00Z",
    settlementSeconds: 4.9,
    fromAddress: "GB7GUSTAVOFLORESVERANORTHBRIDGECLIENTSTELLARVAULT772A",
    toAddress: "CB7AEGISVAULTSOROBANSEP41PROTOCOL30LATAMBRIDGE99204X",
    txHash: "1a2b3c4d5e6f7081920a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcd",
    ledgerNumber: 54760112,
  },
];

const INITIAL_PROOFS: AnchoredProof[] = [
  PROOF_500,
  PROOF_500_SECOND,
  PROOF_1,
  PROOF_2,
  PROOF_3,
];

const DEMO_STORAGE_KEY = "aegis-demo-v2";

/**
 * Fingerprint of the sample data. A saved copy is used only while it matches, so a seed change
 * the team deploys replaces older copies instead of staying hidden behind them.
 */
const SEED_FINGERPRINT = (() => {
  const json = JSON.stringify(
    { vaults: INITIAL_VAULTS, proofs: INITIAL_PROOFS, transactions: INITIAL_TRANSACTIONS },
    (_key, value) =>
      typeof value === "string" && timeDependentSeedValues.has(value) ? undefined : value
  );
  let hash = 0x811c9dc5; // FNV-1a
  for (let i = 0; i < json.length; i++) {
    hash ^= json.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
})();

interface SavedDemo {
  vaults: VaultRecord[];
  proofs: AnchoredProof[];
  transactions: TransactionReceipt[];
}

const isText = (value: unknown): value is string => typeof value === "string";
const isAmount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

const isSavedVault = (v: VaultRecord) =>
  isText(v?.id) &&
  isText(v.title) &&
  isAmount(v.totalUsdc) &&
  Array.isArray(v.milestones) &&
  v.milestones.every((m) => isAmount(m?.amountUsdc) && m.amountUsdc > 0);

const isSavedProof = (p: AnchoredProof) =>
  [p?.id, p?.vaultId, p?.vaultTitle, p?.milestoneId, p?.milestoneTitle, p?.fileName, p?.fileSize, p?.sha256, p?.anchoredAt, p?.txHash, p?.authorName].every(isText) &&
  isAmount(p.ledgerNumber);

const isSavedReceipt = (t: TransactionReceipt) =>
  [t?.id, t?.vaultId, t?.vaultTitle, t?.milestoneTitle, t?.type, t?.currency, t?.timestamp, t?.fromAddress, t?.toAddress, t?.txHash].every(isText) &&
  [t.amountUsdc, t.feeUsdc, t.settlementSeconds, t.ledgerNumber].every(isAmount);

/**
 * Reads a saved copy of the demo. Returns "stale" when it was saved from other sample data,
 * and throws when the agreements in it cannot be used. Receipts or proofs with missing fields
 * are dropped instead of breaking the pages that list them.
 */
function readSavedDemo(raw: string): SavedDemo | "stale" {
  const data = JSON.parse(raw);
  if (!data || data.seed !== SEED_FINGERPRINT) return "stale";
  if (
    !Array.isArray(data.vaults) ||
    !data.vaults.every(isSavedVault) ||
    !Array.isArray(data.proofs) ||
    !Array.isArray(data.transactions)
  ) {
    throw new Error("Invalid demo data");
  }
  return {
    vaults: data.vaults,
    proofs: data.proofs.filter(isSavedProof),
    transactions: data.transactions.filter(isSavedReceipt),
  };
}

const MockVaultContext = createContext<MockVaultContextValue | null>(null);

function randomHex(len: number): string {
  const chars = "0123456789abcdef";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return "SIM-" + out;
}

export function MockVaultProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [hydrated, setHydrated] = useState(false);
  const settled = useRef(new Set<string>());
  // Role and simulated wallet always come from the session, never from this browser's saved data.
  const roleView: RolePerspective | null = user?.role ?? null;
  const wallet: MockVaultContextValue["wallet"] = {
    connected: Boolean(user),
    provider: user
      ? (user.walletProvider as WalletProviderName) ||
        (user.authMethod === "passkey" ? "Passkey" : "Freighter")
      : null,
    address: user?.stellarAddress ?? "",
    displayName: user?.name ?? "Invitado",
  };
  const [isOfflineSimulated, setIsOfflineSimulated] = useState(false);
  // Default local reference currency (BRL is live on Reflector Testnet SEP-0040)
  const [preferredFiat, setPreferredFiat] = useState<
    "PEN" | "COP" | "BRL" | "MXN" | "ARS" | "EUR"
  >("BRL");

  const [vaults, setVaults] = useState<VaultRecord[]>(INITIAL_VAULTS);
  const [proofsRegistry, setProofsRegistry] = useState<AnchoredProof[]>(INITIAL_PROOFS);
  const [transactions, setTransactions] =
    useState<TransactionReceipt[]>(INITIAL_TRANSACTIONS);

  // Modals
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [anchorModalTarget, setAnchorModalTarget] = useState<{
    vaultId: string;
    milestoneId: string;
  } | null>(null);
  const [disputeModalTarget, setDisputeModalTarget] = useState<{
    vaultId: string;
    milestoneId: string;
  } | null>(null);
  const [celebrationReceipt, setCelebrationReceipt] =
    useState<TransactionReceipt | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [journeyProgress, setJourneyProgress] = useState({
    createdAgreement: false,
    loggedDelivery: false,
    releasedPayout: false,
  });
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const pushToast = (
    message: string,
    variant: ToastNotice["variant"] = "success"
  ) => {
    const id = `tst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4400);
  };

  // Last copy this tab read or wrote, so taking another tab's copy does not write it straight back.
  const lastSaved = useRef<string | null>(null);
  const applySavedDemo = (data: SavedDemo) => {
    setVaults(data.vaults);
    setProofsRegistry(data.proofs);
    setTransactions(data.transactions);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DEMO_STORAGE_KEY);
      if (saved) {
        const data = readSavedDemo(saved);
        if (data === "stale") {
          pushToast("Los datos de ejemplo cambiaron desde tu última visita, así que la demo empezó de nuevo en este navegador.", "info");
        } else {
          lastSaved.current = saved;
          applySavedDemo(data);
        }
      }
    } catch { pushToast("No se pudieron recuperar los datos locales. Se muestran ejemplos; revisa el almacenamiento del navegador.", "warning"); }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    const raw = JSON.stringify({ seed: SEED_FINGERPRINT, vaults, proofs: proofsRegistry, transactions });
    if (raw === lastSaved.current) return;
    try { localStorage.setItem(DEMO_STORAGE_KEY, raw); lastSaved.current = raw; }
    catch { pushToast("No se pudieron guardar los cambios: mantén esta pestaña abierta y habilita almacenamiento local.", "error"); }
  }, [hydrated, vaults, proofsRegistry, transactions]);
  // Another tab saved its changes: take its copy, so the next save here does not erase them.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== DEMO_STORAGE_KEY || !event.newValue) return;
      try {
        const data = readSavedDemo(event.newValue);
        if (data === "stale") return;
        lastSaved.current = event.newValue;
        applySavedDemo(data);
      } catch {
        // A copy this tab cannot read is ignored; its own next save replaces it.
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const createVault = (payload: CreateVaultPayload): VaultRecord => {
    if (!user || user.role === "arbiter" || payload.role !== user.role) throw new Error("Solo un cliente o profesional con sesión puede crear acuerdos");
    if (!payload.milestones.length || payload.milestones.some(m => !Number.isFinite(m.amountUsdc) || m.amountUsdc <= 0) || !Number.isFinite(payload.autoReleaseSeconds ?? payload.autoReleaseDays * 86400) || (payload.autoReleaseSeconds ?? payload.autoReleaseDays * 86400) <= 0) throw new Error("Cada importe y el plazo deben ser mayores que cero");
    const nextNum = Math.max(500, ...vaults.map(v => Number(v.id.replace("VLT-", "")) || 0)) + 1;
    const newId = `VLT-${nextNum}`;
    const total = payload.milestones.reduce((s, m) => s + m.amountUsdc, 0);
    const nowIso = new Date().toISOString();
    const ledger = 54905100 + Math.floor(Math.random() * 900);
    const txHash = randomHex(64);
    const contractAddress = `CB${randomHex(26).toUpperCase()}AEGISVAULT${nextNum}S`;

    const isCreatorClient = payload.role === "client";
    const counterpartyAddr = payload.counterpartyContact.startsWith("G")
      ? payload.counterpartyContact
      : `GD7INVITEDCOUNTERPARTY${randomHex(22).toUpperCase()}STELLAR9P`;

    const newVault: VaultRecord = {
      id: newId,
      title: payload.title,
      category: "Acuerdo Internacional Protegido",
      currency: payload.currency,
      totalUsdc: total,
      releasedUsdc: 0,
      autoReleaseDays: payload.autoReleaseDays,
      autoReleaseSeconds: payload.autoReleaseSeconds ?? payload.autoReleaseDays * 86400,
      refundedUsdc: 0,
      arbiterAddress: evidence.accounts.arbiterAndGuardian.address,
      requireHashProof: payload.requireHashProof,
      disputePolicy: payload.disputePolicy,
      createdAt: nowIso,
      contractAddress,
      client: isCreatorClient
        ? {
            name: user.name,
            org: user.org,
            address: user.stellarAddress,
            email: user.email,
          }
        : {
            name: payload.counterpartyName || "Cliente Internacional",
            org: "Empresa Compradora",
            address: counterpartyAddr,
            email: payload.counterpartyContact,
          },
      freelancer: !isCreatorClient
        ? {
            name: user.name,
            org: user.org,
            address: user.stellarAddress,
            email: user.email,
          }
        : {
            name: payload.counterpartyName || "Talento Global",
            org: "Estudio Independiente",
            address: counterpartyAddr,
            email: payload.counterpartyContact,
          },
      milestones: payload.milestones.map((m, idx) => ({
        id: `M-${nextNum}-${idx + 1}`,
        number: idx + 1,
        title: m.title,
        description: m.description,
        amountUsdc: m.amountUsdc,
        dueDate: m.dueDate,
        state: idx === 0 ? "in_progress" : "in_vault",
      })),
      activities: [
        {
          id: `ACT-${Date.now()}`,
          timestamp: nowIso,
          titleEs: `Bóveda creada y fondeada con ${moneySign(payload.currency)}${total.toLocaleString("en-US")} ${payload.currency} (simulación local)`,
          titleEn: `Vault created & funded with ${moneySign(payload.currency)}${total.toLocaleString("en-US")} ${payload.currency} (local simulation)`,
          actor: user.name,
          txHash,
          ledger,
        },
      ],
    };

    const fundingReceipt: TransactionReceipt = {
      id: `TX-${8900 + transactions.length}`,
      vaultId: newId,
      vaultTitle: payload.title,
      milestoneTitle: `Fondeo completo (${payload.milestones.length} hitos)`,
      type: "funding",
      amountUsdc: total,
      feeUsdc: 0,
      currency: payload.currency,
      timestamp: nowIso,
      settlementSeconds: 4.7,
      fromAddress: newVault.client.address,
      toAddress: contractAddress,
      txHash,
      ledgerNumber: ledger,
    };

    setVaults((prev) => [newVault, ...prev]);
    setTransactions((prev) => [fundingReceipt, ...prev]);
    setJourneyProgress((prev) => ({ ...prev, createdAgreement: true }));
    pushToast("Acuerdo simulado guardado en este navegador. No se movieron fondos.", "success");
    return newVault;
  };

  const anchorProof = (
    vaultId: string,
    milestoneId: string,
    fileData: {
      fileName: string;
      fileSize: string;
      sha256: string;
      zkVerified?: boolean;
    }
  ): AnchoredProof => {
    const targetVault = vaults.find((v) => v.id === vaultId);
    const targetMs = targetVault?.milestones.find((m) => m.id === milestoneId);
    if (!targetVault || !targetMs || roleView !== "freelancer" || !["in_progress", "in_vault", "pending"].includes(targetMs.state)) throw new Error("Entrega no disponible para este rol o estado");
    const nowIso = new Date().toISOString();
    const ledger = 54912000 + Math.floor(Math.random() * 950);
    const txHash = randomHex(64);

    const createdProof: AnchoredProof = {
      id: `PRF-${910 + proofsRegistry.length}`,
      vaultId,
      vaultTitle: targetVault?.title || "Bóveda Aegis",
      milestoneId,
      milestoneTitle: targetMs?.title || "Entregable",
      fileName: fileData.fileName,
      fileSize: fileData.fileSize,
      sha256: fileData.sha256,
      anchoredAt: nowIso,
      ledgerNumber: ledger,
      txHash,
      authorName: targetVault?.freelancer.name || "Abel Luciano Aragon",
      zkVerified: Boolean(fileData.zkVerified),
    };

    setProofsRegistry((prev) => [createdProof, ...prev]);

    setVaults((prev) =>
      prev.map((v) => {
        if (v.id !== vaultId) return v;
        const deadlineIso = new Date(Date.parse(nowIso) + (v.autoReleaseSeconds ?? v.autoReleaseDays * 86400) * 1000).toISOString();
        return {
          ...v,
          milestones: v.milestones.map((m) =>
            m.id === milestoneId
              ? {
                  ...m,
                  state: "in_review",
                  proof: createdProof,
                  reviewDeadlineIso: deadlineIso,
                }
              : m
          ),
          activities: [
            {
              id: `ACT-${Date.now()}`,
              timestamp: nowIso,
              titleEs: `Huella registrada en "${targetMs?.title}" (simulación local)`,
              titleEn: `Fingerprint logged on "${targetMs?.title}" (local simulation)`,
              actor: v.freelancer.name,
              txHash,
              ledger,
            },
            ...v.activities,
          ],
        };
      })
    );

    setTransactions((prev) => [
      {
        id: `TX-${8900 + prev.length + 1}`,
        vaultId,
        vaultTitle: targetVault?.title || "Bóveda Aegis",
        milestoneTitle: targetMs?.title || "Entregable",
        type: "proof_anchored",
        amountUsdc: targetMs?.amountUsdc || 0,
        feeUsdc: 0,
        currency: targetVault?.currency || "USDC",
        timestamp: nowIso,
        settlementSeconds: 4.4,
        fromAddress: targetVault?.freelancer.address || wallet.address,
        toAddress: targetVault?.contractAddress || "CB7AEGIS...",
        txHash,
        sha256Proof: fileData.sha256,
        ledgerNumber: ledger,
      },
      ...prev,
    ]);

    setJourneyProgress((prev) => ({ ...prev, loggedDelivery: true }));
    pushToast("Entrega simulada guardada; la huella SHA-256 se calculó localmente.", "success");
    return createdProof;
  };

  const releaseMilestone = (
    vaultId: string,
    milestoneId: string,
    isAuto = false
  ): TransactionReceipt | null => {
    const targetVault = vaults.find((v) => v.id === vaultId);
    const targetMs = targetVault?.milestones.find((m) => m.id === milestoneId);
    if (!targetVault || !targetMs || targetMs.state !== "in_review") return null;
    if ((isAuto && (roleView !== "freelancer" || !targetMs.reviewDeadlineIso || !Number.isFinite(Date.parse(targetMs.reviewDeadlineIso)) || Date.now() < Date.parse(targetMs.reviewDeadlineIso))) || (!isAuto && roleView !== "client")) {
      pushToast("Acción no permitida: solo el cliente aprueba; el profesional cobra después del vencimiento.", "warning"); return null;
    }
    const actionKey = vaultId + "/" + milestoneId;
    if (settled.current.has(actionKey)) return null;
    settled.current.add(actionKey);

    const nowIso = new Date().toISOString();
    const ledger = 54918400 + Math.floor(Math.random() * 800);
    const txHash = randomHex(64);
    const fee = Number((targetMs.amountUsdc * 0.005).toFixed(2));

    const receipt: TransactionReceipt = {
      id: `TX-${8910 + transactions.length}`,
      vaultId,
      vaultTitle: targetVault.title,
      milestoneTitle: `Hito ${targetMs.number} · ${targetMs.title}`,
      type: isAuto ? "auto_released" : "milestone_released",
      amountUsdc: targetMs.amountUsdc,
      feeUsdc: fee,
      currency: targetVault.currency,
      timestamp: nowIso,
      settlementSeconds: 4.8,
      fromAddress: targetVault.contractAddress,
      toAddress: targetVault.freelancer.address,
      txHash,
      sha256Proof: targetMs.proof?.sha256,
      ledgerNumber: ledger,
    };

    setVaults((prev) =>
      prev.map((v) => {
        if (v.id !== vaultId) return v;
        let promoteNext = false;
        const nextMilestones = v.milestones.map((m) => {
          if (m.id === milestoneId) {
            promoteNext = true;
            return { ...m, state: "released" as RingSegmentState, releasedAt: nowIso };
          }
          if (promoteNext && (m.state === "in_vault" || m.state === "pending")) {
            promoteNext = false;
            return { ...m, state: "in_progress" as RingSegmentState };
          }
          return m;
        });

        return {
          ...v,
          releasedUsdc: v.releasedUsdc + targetMs.amountUsdc,
          milestones: nextMilestones,
          activities: [
            {
              id: `ACT-${Date.now()}`,
              timestamp: nowIso,
              titleEs: `Pago simulado liberado (${moneySign(v.currency)}${targetMs.amountUsdc.toLocaleString("en-US")} ${v.currency})`,
              titleEn: `Simulated payment released (${moneySign(v.currency)}${targetMs.amountUsdc.toLocaleString("en-US")} ${v.currency})`,
              actor: isAuto ? v.freelancer.name : v.client.name,
              txHash,
              ledger,
            },
            ...v.activities,
          ],
        };
      })
    );

    setTransactions((prev) => [receipt, ...prev]);
    setJourneyProgress((prev) => ({ ...prev, releasedPayout: true }));
    setCelebrationReceipt(receipt);
    return receipt;
  };

  const openDispute = (
    vaultId: string,
    milestoneId: string,
    input: { reason: string; details: string; proposedFreelancerPct: number }
  ) => {
    const target = vaults.find(v => v.id === vaultId)?.milestones.find(m => m.id === milestoneId);
    if (!target || !["in_review", "disputed"].includes(target.state) || !roleView || roleView === "arbiter" || !Number.isFinite(input.proposedFreelancerPct) || input.proposedFreelancerPct < 0 || input.proposedFreelancerPct > 100) return;
    const nowIso = new Date().toISOString();
    setVaults((prev) =>
      prev.map((v) => {
        if (v.id !== vaultId) return v;
        return {
          ...v,
          milestones: v.milestones.map((m) =>
            m.id === milestoneId
              ? {
                  ...m,
                  state: "disputed",
                  dispute: {
                    reason: input.reason,
                    details: input.details,
                    proposedFreelancerPct: input.proposedFreelancerPct,
                    openedBy: roleView,
                    openedAt: nowIso,
                    deadlineAt: futureHours(72),
                    status: "open",
                  },
                }
              : m
          ),
          activities: [
            {
              id: `ACT-${Date.now()}`,
              timestamp: nowIso,
              titleEs: `Cuenta regresiva pausada · Propuesta de resolución parcial (${input.proposedFreelancerPct}% / ${100 - input.proposedFreelancerPct}%)`,
              titleEn: `Countdown paused · Partial resolution proposed (${input.proposedFreelancerPct}% / ${100 - input.proposedFreelancerPct}%)`,
              actor:
                roleView === "client" ? v.client.name : v.freelancer.name,
            },
            ...v.activities,
          ],
        };
      })
    );
    pushToast(
      "Revisión pausada. Propuesta de acuerdo enviada a la contraparte.",
      "warning"
    );
  };

  // Every simulated agreement names the Aegis mediation council as arbiter, so any signed-in
  // arbiter (demo card, Passkey, wallet or a registered account) acts for it. An agreement
  // that names another address can only be settled from that address.
  const canResolveDispute = (vault: VaultRecord) => {
    if (roleView !== "arbiter" || !wallet.address) return false;
    const council = evidence.accounts.arbiterAndGuardian.address;
    const designated = vault.arbiterAddress ?? council;
    return designated === council || wallet.address === designated;
  };

  const resolveDispute = (
    vaultId: string,
    milestoneId: string,
    freelancerPct: number
  ) => {
    const targetVault = vaults.find((v) => v.id === vaultId);
    const targetMs = targetVault?.milestones.find((m) => m.id === milestoneId);
    if (!targetVault || !targetMs || targetMs.state !== "disputed" || targetMs.dispute?.status !== "open") return;
    if (!canResolveDispute(targetVault)) { pushToast("Solo el árbitro designado puede resolver la disputa (simulación)", "warning"); return; }
    if (!Number.isFinite(freelancerPct) || freelancerPct < 0 || freelancerPct > 100) return;
    const actionKey = vaultId + "/" + milestoneId;
    if (settled.current.has(actionKey)) return;
    settled.current.add(actionKey);

    const nowIso = new Date().toISOString();
    const ledger = 54925100 + Math.floor(Math.random() * 500);
    const txHash = randomHex(64);
    const freelancerAmount = Number(((targetMs.amountUsdc * freelancerPct) / 100).toFixed(7));
    const refundAmount = Number((targetMs.amountUsdc - freelancerAmount).toFixed(7));

    const receipt: TransactionReceipt = {
      id: `TX-${8920 + transactions.length}`,
      vaultId,
      vaultTitle: targetVault.title,
      milestoneTitle: `Acuerdo parcial (${freelancerPct}% / ${100 - freelancerPct}%) · ${targetMs.title}`,
      type: "dispute_split",
      amountUsdc: freelancerAmount,
      feeUsdc: Number((freelancerAmount * 0.005).toFixed(2)),
      currency: targetVault.currency,
      timestamp: nowIso,
      settlementSeconds: 4.8,
      fromAddress: targetVault.contractAddress,
      toAddress: targetVault.freelancer.address,
      txHash,
      sha256Proof: targetMs.proof?.sha256,
      ledgerNumber: ledger,
    };

    setVaults((prev) =>
      prev.map((v) => {
        if (v.id !== vaultId) return v;
        return {
          ...v,
          releasedUsdc: v.releasedUsdc + freelancerAmount,
          refundedUsdc: (v.refundedUsdc ?? 0) + refundAmount,
          milestones: v.milestones.map((m) =>
            m.id === milestoneId
              ? {
                  ...m,
                  state: "released",
                  releasedAt: nowIso,
                  dispute: m.dispute
                    ? { ...m.dispute, status: "resolved", settledFreelancerPct: freelancerPct }
                    : undefined,
                }
              : m
          ),
          activities: [
            {
              id: `ACT-${Date.now()}`,
              timestamp: nowIso,
              titleEs: `Disputa resuelta (${freelancerPct}% freelancer / ${100 - freelancerPct}% reembolso sin comisión)`,
              titleEn: `Dispute settled (${freelancerPct}% freelancer / ${100 - freelancerPct}% zero-fee client refund)`,
              actor: "Árbitro designado (simulación)",
              txHash,
              ledger,
            },
            ...v.activities,
          ],
        };
      })
    );

    setTransactions((prev) => [receipt, ...(refundAmount > 0 ? [{ ...receipt, id: receipt.id + "-REFUND", type: "refund" as const, amountUsdc: refundAmount, feeUsdc: 0, toAddress: targetVault.client.address, milestoneTitle: "Reembolso sin comisión · " + targetMs.title }] : []), ...prev]);
    setJourneyProgress((prev) => ({ ...prev, releasedPayout: true }));
    setCelebrationReceipt(receipt);
  };

  return (
    <MockVaultContext.Provider
      value={{
        hydrated,
        roleView,
        wallet,
        preferredFiat,
        setPreferredFiat,
        isOfflineSimulated,
        setIsOfflineSimulated,
        vaults,
        proofsRegistry,
        transactions,
        walletModalOpen,
        setWalletModalOpen,
        anchorModalTarget,
        setAnchorModalTarget,
        disputeModalTarget,
        setDisputeModalTarget,
        celebrationReceipt,
        setCelebrationReceipt,
        guideOpen,
        setGuideOpen,
        journeyProgress,
        createVault,
        anchorProof,
        releaseMilestone,
        openDispute,
        canResolveDispute,
        resolveDispute,
        toasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </MockVaultContext.Provider>
  );
}

export function useMockVaults() {
  const ctx = useContext(MockVaultContext);
  if (!ctx) {
    throw new Error("useMockVaults must be used within MockVaultProvider");
  }
  return ctx;
}
