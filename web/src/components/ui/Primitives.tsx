"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  Clock,
  Lock,
  CheckCircle2,
  AlertTriangle,
  FileCheck2,
  CircleDashed,
  Loader2,
  Sparkles,
} from "lucide-react";
import type { RingSegmentState } from "@/components/VaultRing";
import HashIdenticon from "@/components/HashIdenticon";
import { useLanguage } from "@/context/LanguageContext";

/* ==========================================================================
   1. ACCESSIBLE VAULT BUTTON (44px min touch target, 1.5px icon stroke)
   ========================================================================== */

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "success";

interface VaultButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  icon?: React.ReactNode;
}

export function VaultButton({
  variant = "primary",
  size = "md",
  loading = false,
  icon,
  children,
  className = "",
  disabled,
  ...rest
}: VaultButtonProps) {
  const variantClasses: Record<ButtonVariant, string> = {
    primary:
      "bg-vault-primary text-vault-on-primary border border-vault-text/10 hover:brightness-105",
    secondary:
      "bg-vault-elevated text-vault-text border border-vault-border hover:border-vault-border-strong",
    ghost:
      "bg-transparent text-vault-muted hover:text-vault-text hover:bg-vault-elevated/60 border border-transparent",
    danger:
      "bg-vault-danger/15 text-vault-danger border border-vault-danger/35 hover:bg-vault-danger/25",
    success:
      "bg-vault-success text-vault-on-accent font-bold hover:brightness-105",
  };

  const sizeClasses = {
    sm: "min-h-[44px] px-3.5 py-2 text-xs rounded-xl",
    md: "min-h-[44px] px-5 py-2.5 text-sm rounded-xl",
    lg: "min-h-[52px] px-6 py-3.5 text-[15px] rounded-2xl",
  };

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 vault-press font-sans font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
      ) : (
        icon
      )}
      <span>{children}</span>
    </button>
  );
}

/* ==========================================================================
   2. SEMANTIC STATUS CHIP (Always Icon + Text, never color alone)
   ========================================================================== */

export function StatusChip({
  state,
  className = "",
}: {
  state: RingSegmentState;
  className?: string;
}) {
  const { t } = useLanguage();

  const map: Record<
    RingSegmentState,
    { label: string; classes: string; Icon: React.ElementType }
  > = {
    pending: {
      label: t.status.pending,
      classes: "bg-slate-500/15 text-vault-muted border-vault-border",
      Icon: CircleDashed,
    },
    in_vault: {
      label: t.status.in_vault,
      classes: "bg-vault-amber/15 text-vault-amber border-vault-amber/35",
      Icon: Lock,
    },
    in_progress: {
      label: t.status.in_progress,
      classes: "bg-vault-amber/15 text-vault-amber border-vault-amber/35",
      Icon: Sparkles,
    },
    proof_anchored: {
      label: t.status.proof_anchored,
      classes: "bg-vault-cyan/15 text-vault-cyan border-vault-cyan/35",
      Icon: FileCheck2,
    },
    in_review: {
      label: t.status.in_review,
      classes: "bg-vault-cyan/15 text-vault-cyan border-vault-cyan/35",
      Icon: Clock,
    },
    released: {
      label: t.status.released,
      classes: "bg-vault-success/15 text-vault-success border-vault-success/35",
      Icon: CheckCircle2,
    },
    disputed: {
      label: t.status.disputed,
      classes: "bg-vault-danger/15 text-vault-danger border-vault-danger/35",
      Icon: AlertTriangle,
    },
  };

  const cfg = map[state];
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-xs font-semibold ${cfg.classes} ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
      <span>{cfg.label}</span>
    </span>
  );
}

/* ==========================================================================
   3. COPYABLE HASH / ADDRESS BLOCK (With optional Huella Visual)
   ========================================================================== */

export function HashBlock({
  label,
  value,
  showIdenticon = false,
  truncate = false,
}: {
  label?: string;
  value: string;
  showIdenticon?: boolean;
  truncate?: boolean;
}) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const displayValue = truncate
    ? `${value.slice(0, 14)}...${value.slice(-12)}`
    : value;

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-vault-border bg-vault-elevated/70 p-3">
      {showIdenticon && <HashIdenticon hash={value} size={46} />}
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-medium text-vault-muted">
          {label || t.common.hashExplain}
        </div>
        <div className="mt-0.5 break-all font-mono text-xs font-medium text-vault-text">
          {displayValue}
        </div>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={t.common.copy}
        className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-vault-border bg-vault-surface px-3 text-xs font-semibold text-vault-text transition hover:border-vault-cyan"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-vault-success" strokeWidth={1.75} />
            <span className="hidden sm:inline text-vault-success">
              {t.common.copied}
            </span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 text-vault-muted" strokeWidth={1.5} />
            <span className="hidden sm:inline">{t.common.copy}</span>
          </>
        )}
      </button>
    </div>
  );
}

/* ==========================================================================
   4. SKELETON LOADER CARD
   ========================================================================== */

export function VaultSkeletonCard() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando bóveda"
      className="vault-card animate-pulse rounded-3xl p-6"
    >
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-vault-elevated" />
        <div className="flex-1 space-y-2.5">
          <div className="h-3.5 w-28 rounded-full bg-vault-elevated" />
          <div className="h-5 w-3/4 rounded-full bg-vault-elevated" />
        </div>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3">
        <div className="h-12 rounded-2xl bg-vault-elevated" />
        <div className="h-12 rounded-2xl bg-vault-elevated" />
        <div className="h-12 rounded-2xl bg-vault-elevated" />
      </div>
    </div>
  );
}

/* ==========================================================================
   5. ABSTRACT GEOMETRIC VAULT ILLUSTRATION (For Empty States — Zero Stock)
   ========================================================================== */

export function GeometricVaultIllustration({ size = 120 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      role="img"
      aria-label="Ilustración geométrica de bóveda estelar"
      className="mx-auto"
    >
      <circle
        cx="60"
        cy="60"
        r="52"
        stroke="var(--vault-primary)"
        strokeOpacity="0.24"
        strokeWidth="1.5"
        strokeDasharray="4 5"
      />
      <circle
        cx="60"
        cy="60"
        r="38"
        stroke="var(--vault-cyan)"
        strokeOpacity="0.4"
        strokeWidth="2"
      />
      <rect
        x="43"
        y="52"
        width="34"
        height="26"
        rx="6"
        fill="var(--vault-elevated)"
        stroke="var(--vault-amber)"
        strokeWidth="2"
      />
      <path
        d="M50 52V45C50 39.4772 54.4772 35 60 35C65.5228 35 70 39.4772 70 45V52"
        stroke="var(--vault-amber)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="60" cy="65" r="3.5" fill="var(--vault-success)" />
    </svg>
  );
}
