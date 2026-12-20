export type UserRole = "freelancer" | "client" | "arbiter";

export type AuthMethod = "password" | "passkey" | "wallet";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  org: string;
  role: UserRole;
  stellarAddress: string;
  authMethod: AuthMethod;
  walletProvider?: string;
  createdAt: string;
}

export type Permission =
  | "create_funded_vault"
  | "create_proposal"
  | "submit_delivery"
  | "approve_milestone"
  | "claim_auto_release"
  | "open_dispute"
  | "resolve_arbitration"
  | "recover_guardian";

export interface RoleDefinition {
  id: UserRole;
  labelEs: string;
  labelEn: string;
  shortEs: string;
  shortEn: string;
  summaryEs: string;
  summaryEn: string;
  permissionsEs: string[];
  permissionsEn: string[];
  homeRoute: string;
  badgeClasses: string;
  permissions: Permission[];
}

export const ROLE_DEFINITIONS: Record<UserRole, RoleDefinition> = {
  freelancer: {
    id: "freelancer",
    labelEs: "Profesional / Freelancer",
    labelEn: "Professional / Freelancer",
    shortEs: "Profesional",
    shortEn: "Freelancer",
    summaryEs:
      "Recibe pagos por entregas, registra huellas locales de archivos y reclama pagos tras vencer el plazo.",
    summaryEn:
      "Gets paid by milestones, logs local file fingerprints, and claims payouts after the review window closes.",
    permissionsEs: [
      "Registrar entregas con huella local SHA-256 o prueba ZK",
      "Solicitar liberación tras vencer el plazo (claim_auto_release)",
      "Crear propuestas de cobro en borrador para clientes",
    ],
    permissionsEn: [
      "Log deliverables with local SHA-256 or ZK proof",
      "Request post-deadline payout (claim_auto_release)",
      "Create draft payment proposals for clients",
    ],
    homeRoute: "/dashboard",
    badgeClasses:
      "border-vault-success/35 bg-vault-success/12 text-vault-primary-ink",
    permissions: [
      "create_proposal",
      "submit_delivery",
      "claim_auto_release",
      "open_dispute",
    ],
  },
  client: {
    id: "client",
    labelEs: "Cliente / Empresa",
    labelEn: "Client / Company",
    shortEs: "Cliente",
    shortEn: "Client",
    summaryEs:
      "Crea y fondea acuerdos en bóveda, revisa entregables verificables y aprueba pagos hito a hito.",
    summaryEn:
      "Creates and funds milestone vaults, reviews verifiable deliverables, and approves payouts stage by stage.",
    permissionsEs: [
      "Crear acuerdos y depositar fondos en bóveda Soroban",
      "Aprobar entregables y liberar cada pago en cadena",
      "Pausar el plazo de revisión y solicitar ajustes o arbitraje",
    ],
    permissionsEn: [
      "Create agreements and deposit funds into Soroban vaults",
      "Approve deliverables and release each milestone payout",
      "Pause the review window and request revisions or arbitration",
    ],
    homeRoute: "/dashboard",
    badgeClasses: "border-vault-cyan/35 bg-vault-cyan/12 text-vault-cyan",
    permissions: [
      "create_funded_vault",
      "approve_milestone",
      "open_dispute",
    ],
  },
  arbiter: {
    id: "arbiter",
    labelEs: "Árbitro Neutral & Guardián",
    labelEn: "Neutral Arbiter & Guardian",
    shortEs: "Árbitro",
    shortEn: "Arbiter",
    summaryEs:
      "Resuelve disputas de forma imparcial por puntos base (0–100 %) y autoriza recuperación social de Passkeys.",
    summaryEn:
      "Resolves disputes impartially in basis points (0–100%) and authorizes Passkey social recovery.",
    permissionsEs: [
      "Inspeccionar huellas SHA-256 y evidencia en casos en disputa",
      "Dictar reparto imparcial en puntos base (resolve_dispute)",
      "Autorizar rotación de Passkey como Guardián de recuperación",
    ],
    permissionsEn: [
      "Inspect anchored SHA-256 proofs & evidence in disputed cases",
      "Issue impartial basis-point split rulings (resolve_dispute)",
      "Authorize Passkey key rotation as Social Recovery Guardian",
    ],
    homeRoute: "/arbiter",
    badgeClasses: "border-vault-amber/40 bg-vault-amber/12 text-vault-amber",
    permissions: ["resolve_arbitration", "recover_guardian"],
  },
};

export function hasPermission(
  role: UserRole | undefined | null,
  permission: Permission
): boolean {
  if (!role) return false;
  return ROLE_DEFINITIONS[role].permissions.includes(permission);
}

export interface DemoAccountDescriptor {
  email: string;
  demoPasswordHint: string;
  user: AuthUser;
}

/**
 * Three pre-configured accounts linked directly to the real funded Stellar Testnet
 * identities used in docs/testnet-evidence.json so evaluators can switch roles cleanly.
 */
export const DEMO_ACCOUNTS: Record<UserRole, DemoAccountDescriptor> = {
  freelancer: {
    email: "camila@estudiolima.pe",
    demoPasswordHint: "Aegis2026!",
    user: {
      id: "usr-freelancer-camila",
      email: "camila@estudiolima.pe",
      name: "Camila Paredes",
      org: "Estudio Lima Diseño (Perú)",
      role: "freelancer",
      stellarAddress:
        "GA3XIRHLP3ZYZGICZOLQUCXZAFYVPUP7K5WKY3FEN6KJUIPHREKEX6LE",
      authMethod: "password",
      walletProvider: "Passkey",
      createdAt: "2026-11-20T14:00:00Z",
    },
  },
  client: {
    email: "gustavo@northbridge.io",
    demoPasswordHint: "Aegis2026!",
    user: {
      id: "usr-client-gustavo",
      email: "gustavo@northbridge.io",
      name: "Gustavo Alexander Flores",
      org: "NorthBridge FinTech",
      role: "client",
      stellarAddress:
        "GAHVK25KAU6RBVCGAV7QCDPKOYTQFXONVR65YVJGZBKG4Y3NFCYQIHQP",
      authMethod: "password",
      walletProvider: "Freighter",
      createdAt: "2026-11-18T10:30:00Z",
    },
  },
  arbiter: {
    email: "daniel@aegis-arbitraje.org",
    demoPasswordHint: "Aegis2026!",
    user: {
      id: "usr-arbiter-daniel",
      email: "daniel@aegis-arbitraje.org",
      name: "Daniel Casas",
      org: "Consejo de Mediación Aegis",
      role: "arbiter",
      stellarAddress:
        "GAPJFACE5I6MLCBHZ3WVEROCUPF4MT3NRRRKMSGES5LZBALAFDI2YNKU",
      authMethod: "password",
      walletProvider: "Freighter",
      createdAt: "2026-11-15T09:00:00Z",
    },
  },
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AG";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
