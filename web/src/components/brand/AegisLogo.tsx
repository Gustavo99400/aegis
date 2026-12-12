"use client";

import React, { useId } from "react";
import { motion } from "framer-motion";

interface AegisLogoProps {
  variant?: "full" | "mark";
  size?: "sm" | "md" | "lg" | "xl";
  subtitle?: string;
  animated?: boolean;
  className?: string;
}

const MARK_PX = {
  sm: 34,
  md: 42,
  lg: 56,
  xl: 84,
} as const;

/**
 * AEGIS Official Brand Emblem & Wordmark ("El Escudo Orbital")
 * Combines a faceted protective shield, an architectural 'A' vault pillar,
 * an emerald settlement meridian arc, and a golden 4-point Stellar keystone star.
 */
export default function AegisLogo({
  variant = "full",
  size = "md",
  subtitle,
  animated = false,
  className = "",
}: AegisLogoProps) {
  const uid = useId().replace(/:/g, "");
  const px = MARK_PX[size];

  const mark = (
    <motion.div
      whileHover={animated ? { scale: 1.05, rotate: -1 } : undefined}
      transition={{ duration: 0.22 }}
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: px, height: px }}
    >
      {/* Subtle Ambient Aura Behind Emblem */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-tr from-[#5B6CFF]/30 via-[#22D3EE]/25 to-[#34D399]/20 blur-md"
      />

      <svg
        width={px}
        height={px}
        viewBox="0 0 64 64"
        fill="none"
        role="img"
        aria-label="Aegis Logo"
        className="relative z-10 drop-shadow-[0_6px_16px_rgba(34,211,238,0.22)]"
      >
        <defs>
          <linearGradient
            id={`bg-${uid}`}
            x1="8"
            y1="4"
            x2="56"
            y2="60"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#162142" />
            <stop offset="55%" stopColor="#0C1328" />
            <stop offset="100%" stopColor="#060914" />
          </linearGradient>

          <linearGradient
            id={`rim-${uid}`}
            x1="10"
            y1="5"
            x2="54"
            y2="59"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="48%" stopColor="#5B6CFF" />
            <stop offset="100%" stopColor="#34D399" />
          </linearGradient>

          <linearGradient
            id={`beam-${uid}`}
            x1="32"
            y1="17"
            x2="32"
            y2="47"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="52%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#5B6CFF" />
          </linearGradient>

          <linearGradient
            id={`arc-${uid}`}
            x1="18"
            y1="36"
            x2="46"
            y2="41"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="50%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#F5B84B" />
          </linearGradient>

          <linearGradient
            id={`star-${uid}`}
            x1="27"
            y1="13"
            x2="37"
            y2="24"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFF6D6" />
            <stop offset="100%" stopColor="#F5B84B" />
          </linearGradient>
        </defs>

        {/* Outer Segmented Vault Orbit Halo */}
        <path
          d="M14 9.5C19.4 6.1 25.5 4.2 32 4.2C38.5 4.2 44.6 6.1 50 9.5"
          stroke="#22D3EE"
          strokeOpacity="0.45"
          strokeWidth="1.3"
          strokeLinecap="round"
          strokeDasharray="3 3"
        />

        {/* Faceted Main Shield */}
        <path
          d="M32 6L52.5 14.2V30.4C52.5 44.1 43.8 54.2 32 58.6C20.2 54.2 11.5 44.1 11.5 30.4V14.2L32 6Z"
          fill={`url(#bg-${uid})`}
          stroke={`url(#rim-${uid})`}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Subtle Left Glass Facet Sheen */}
        <path
          d="M32 7.4L12.9 15V30.3C12.9 42.8 20.5 52.2 32 56.9V7.4Z"
          fill="#FFFFFF"
          fillOpacity="0.035"
        />

        {/* Inner Precision Bevel */}
        <path
          d="M32 10.6L48 17V30.1C48 41.1 41.1 49.4 32 53.2C22.9 49.4 16 41.1 16 30.1V17L32 10.6Z"
          stroke="#22D3EE"
          strokeOpacity="0.24"
          strokeWidth="1.15"
        />

        {/* Architectural 'A' Twin Pillars */}
        <path
          d="M32 19.5L20.8 45.2H25.9L32 30.9L38.1 45.2H43.2L32 19.5Z"
          fill={`url(#beam-${uid})`}
        />

        {/* Vault Lock Keyhole Core Dot */}
        <circle cx="32" cy="36.2" r="2.1" fill="#0B1020" />

        {/* Orbital Settlement Meridian Crossbar */}
        <path
          d="M19.2 36.2C23.3 39.2 27.5 40.6 32 40.6C36.5 40.6 40.7 39.2 44.8 36.2"
          stroke={`url(#arc-${uid})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Golden 4-Point Stellar Keystone Star */}
        <motion.path
          animate={
            animated
              ? { scale: [1, 1.14, 1], opacity: [0.92, 1, 0.92] }
              : undefined
          }
          transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
          style={{ transformOrigin: "32px 18.5px" }}
          d="M32 12.6L33.7 16.8L37.9 18.5L33.7 20.2L32 24.4L30.3 20.2L26.1 18.5L30.3 16.8L32 12.6Z"
          fill={`url(#star-${uid})`}
        />
      </svg>
    </motion.div>
  );

  if (variant === "mark") {
    return <div className={`inline-flex items-center ${className}`}>{mark}</div>;
  }

  const wordSizes = {
    sm: "text-base tracking-[0.14em]",
    md: "text-lg tracking-[0.15em]",
    lg: "text-2xl tracking-[0.16em]",
    xl: "text-3xl tracking-[0.18em]",
  } as const;

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      {mark}
      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-display font-bold leading-none text-vault-text ${wordSizes[size]}`}
          >
            AEGIS
          </span>
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#22D3EE] to-[#34D399] shadow-[0_0_8px_#22D3EE]"
          />
        </div>
        {subtitle && (
          <span className="mt-1 text-[11px] font-semibold tracking-wide text-vault-muted">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
