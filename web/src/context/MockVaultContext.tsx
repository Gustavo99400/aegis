"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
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
  autoReleaseDays: number;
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
  type: "funding" | "proof_anchored" | "milestone_released" | "auto_released" | "dispute_split";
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
  roleView: RolePerspective;
  setRoleView: (role: RolePerspective) => void;
  wallet: {
    connected: boolean;
    provider: WalletProviderName | null;
    address: string;
    displayName: string;
  };
  connectSimulatedWallet: (
    provider: WalletProviderName,
    customAddress?: string
  ) => void;
  disconnectSimulatedWallet: () => void;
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
  fileSize: "6.4 MB",
  sha256: "e60ea78b2e2ff68e1d27b5ebbaa6a3fac8b21236eea473b490d4f353c2f30119",
  anchoredAt: "2026-12-19T18:04:30Z",
  ledgerNumber: 6335963,
  txHash: "493734400ed995ec9552938695f6db8d4ccfbadb9da2962eee13a7e421b9fcf2",
  authorName: "Camila Paredes",
};

const PROOF_1: AnchoredProof = {
  id: "PRF-901",
  vaultId: "VLT-204",
  vaultTitle: "Rediseño UX/UI Plataforma Fintech Andina",
  milestoneId: "M-204-1",
  milestoneTitle: "Investigación, Arquitectura y Wireframes",
  fileName: "Arquitectura-UX-Fintech-v1.pdf",
  fileSize: "4.2 MB",
  sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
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
  fileName: "Design-System-Boveda-v2.fig",
  fileSize: "18.6 MB",
  sha256: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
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
  fileName: "Build-Android-iOS-RC2.zip",
  fileSize: "42.1 MB",
  sha256: "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
  anchoredAt: "2026-12-05T11:15:00Z",
  ledgerNumber: 54871109,
  txHash: "9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c",
  authorName: "Abel Luciano Aragon",
};

// Future deadline ~2 days + 14 hours from current session start for live countdown
const futureHours = (hrs: number) =>
  new Date(Date.now() + hrs * 3600 * 1000).toISOString();

const INITIAL_VAULTS: VaultRecord[] = [
  {
    id: "VLT-500",
    title: "Identidad Visual y App Web — Estudio Lima",
    category: "Diseño de Marca & Producto (Demo 500 USDC)",
    currency: "USDC",
    totalUsdc: 500,
    releasedUsdc: 250,
    autoReleaseDays: 5,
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
        state: "in_progress",
      },
    ],
    activities: [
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
        titleEs: "Acuerdo creado y fondeado ($500 · 2 entregas de $250) en AegisCore Testnet",
        titleEn: "Agreement created & funded ($500 · 2 deliveries of $250) on AegisCore Testnet",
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

const INITIAL_TRANSACTIONS: TransactionReceipt[] = [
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

const MockVaultContext = createContext<MockVaultContextValue | null>(null);

function randomHex(len: number): string {
  const chars = "0123456789abcdef";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function MockVaultProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, logout } = useAuth();
  const [roleView, setRoleView] = useState<RolePerspective>("freelancer");
  const [wallet, setWallet] = useState<{
    connected: boolean;
    provider: WalletProviderName | null;
    address: string;
    displayName: string;
  }>({
    connected: false,
    provider: null,
    address: "GA3XIRHLP3ZYZGICZOLQUCXZAFYVPUP7K5WKY3FEN6KJUIPHREKEX6LE",
    displayName: "Invitado",
  });

  // Keep vault role & wallet synchronized with the authenticated session user
  useEffect(() => {
    if (isAuthenticated && user) {
      setRoleView(user.role);
      setWallet({
        connected: true,
        provider:
          (user.walletProvider as WalletProviderName) ||
          (user.authMethod === "passkey" ? "Passkey" : "Freighter"),
        address: user.stellarAddress,
        displayName: user.name,
      });
    } else {
      setWallet((prev) => ({ ...prev, connected: false, provider: null }));
    }
  }, [isAuthenticated, user]);
  const [isOfflineSimulated, setIsOfflineSimulated] = useState(false);
  // Default local reference currency (BRL is live on Reflector Testnet SEP-0040)
  const [preferredFiat, setPreferredFiat] = useState<
    "PEN" | "COP" | "BRL" | "MXN" | "ARS" | "EUR"
  >("BRL");

  const [vaults, setVaults] = useState<VaultRecord[]>(INITIAL_VAULTS);
  const [proofsRegistry, setProofsRegistry] = useState<AnchoredProof[]>([
    PROOF_500,
    PROOF_1,
    PROOF_2,
    PROOF_3,
  ]);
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

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSetRoleView = (nextRole: RolePerspective) => {
    setRoleView(nextRole);
    if (wallet.connected) {
      setWallet((prev) => ({
        ...prev,
        address:
          nextRole === "freelancer"
            ? "GA3ABELLUCIANOARAGONALVAROFREELANCERSTELLARVAULT883B"
            : "GB7GUSTAVOFLORESVERANORTHBRIDGECLIENTSTELLARVAULT772A",
        displayName:
          nextRole === "freelancer"
            ? "Abel Luciano Aragon"
            : "Gustavo Alexander Flores",
      }));
    }
  };

  const connectSimulatedWallet = (
    provider: WalletProviderName,
    customAddress?: string
  ) => {
    const defaultAddr =
      roleView === "freelancer"
        ? "GA3ABELLUCIANOARAGONALVAROFREELANCERSTELLARVAULT883B"
        : "GB7GUSTAVOFLORESVERANORTHBRIDGECLIENTSTELLARVAULT772A";
    setWallet({
      connected: true,
      provider,
      address: customAddress || defaultAddr,
      displayName:
        roleView === "freelancer"
          ? "Abel Luciano Aragon"
          : "Gustavo Alexander Flores",
    });
    pushToast(
      provider === "Passkey"
        ? "¡Sesión iniciada con tu huella o rostro de forma segura!"
        : `Cuenta ${provider} conectada correctamente`,
      "success"
    );
  };

  const disconnectSimulatedWallet = () => {
    setWallet((prev) => ({ ...prev, connected: false, provider: null }));
    void logout();
    pushToast("Sesión cerrada correctamente", "info");
  };

  const createVault = (payload: CreateVaultPayload): VaultRecord => {
    const nextNum = 207 + vaults.length;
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
      requireHashProof: payload.requireHashProof,
      disputePolicy: payload.disputePolicy,
      createdAt: nowIso,
      contractAddress,
      client: isCreatorClient
        ? {
            name: user?.name || "Gustavo Alexander Flores",
            org: user?.org || "NorthBridge FinTech",
            address:
              user?.stellarAddress ||
              "GAHVK25KAU6RBVCGAV7QCDPKOYTQFXONVR65YVJGZBKG4Y3NFCYQIHQP",
            email: user?.email || "gustavo@northbridge.io",
          }
        : {
            name: payload.counterpartyName || "Cliente Internacional",
            org: "Empresa Compradora",
            address: counterpartyAddr,
            email: payload.counterpartyContact,
          },
      freelancer: !isCreatorClient
        ? {
            name: user?.name || "Camila Paredes",
            org: user?.org || "Estudio Lima Diseño",
            address:
              user?.stellarAddress ||
              "GA3XIRHLP3ZYZGICZOLQUCXZAFYVPUP7K5WKY3FEN6KJUIPHREKEX6LE",
            email: user?.email || "camila@estudiolima.pe",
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
          titleEs: `Bóveda creada y fondeada con $${total.toLocaleString("en-US")} ${payload.currency} · Tu dinero está protegido en la bóveda`,
          titleEn: `Vault created & funded with $${total.toLocaleString("en-US")} ${payload.currency} · Funds protected in vault`,
          actor: isCreatorClient
            ? "Gustavo Alexander Flores"
            : "Abel Luciano Aragon",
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
    pushToast("¡Listo! El dinero ya está resguardado en la bóveda", "success");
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
        const deadlineIso = futureHours(v.autoReleaseDays * 24);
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
              titleEs: `Prueba anclada en "${targetMs?.title}" · Nadie puede alterarla`,
              titleEn: `Proof anchored on "${targetMs?.title}" · Immutable record`,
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
    pushToast("Entrega registrada con fecha y sello inalterable.", "success");
    return createdProof;
  };

  const releaseMilestone = (
    vaultId: string,
    milestoneId: string,
    isAuto = false
  ): TransactionReceipt | null => {
    const targetVault = vaults.find((v) => v.id === vaultId);
    const targetMs = targetVault?.milestones.find((m) => m.id === milestoneId);
    if (!targetVault || !targetMs) return null;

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
              titleEs: `Pago liberado en 4,8 segundos ($${targetMs.amountUsdc.toLocaleString("en-US")} ${v.currency})`,
              titleEn: `Payment released in 4.8 seconds ($${targetMs.amountUsdc.toLocaleString("en-US")} ${v.currency})`,
              actor: isAuto ? "Contrato Inteligente Soroban" : v.client.name,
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

  const resolveDispute = (
    vaultId: string,
    milestoneId: string,
    freelancerPct: number
  ) => {
    const targetVault = vaults.find((v) => v.id === vaultId);
    const targetMs = targetVault?.milestones.find((m) => m.id === milestoneId);
    if (!targetVault || !targetMs) return;

    const nowIso = new Date().toISOString();
    const ledger = 54925100 + Math.floor(Math.random() * 500);
    const txHash = randomHex(64);
    const freelancerAmount = Math.round(
      (targetMs.amountUsdc * freelancerPct) / 100
    );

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
          milestones: v.milestones.map((m) =>
            m.id === milestoneId
              ? {
                  ...m,
                  state: "released",
                  releasedAt: nowIso,
                  dispute: m.dispute
                    ? { ...m.dispute, status: "resolved" }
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
              actor:
                roleView === "arbiter"
                  ? `${user?.name || "Daniel Casas"} (Árbitro Neutral)`
                  : "Acuerdo Mutuo en Soroban",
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
  };

  return (
    <MockVaultContext.Provider
      value={{
        roleView,
        setRoleView: handleSetRoleView,
        wallet,
        connectSimulatedWallet,
        disconnectSimulatedWallet,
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
