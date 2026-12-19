"use client";

import React from "react";

/**
 * Aegis logo · "la E que avanza" (logo-design skill, round 5, variant B2).
 * AEGIS in heavy geometric capitals leaning 15° forward. The E's middle arm is the same
 * piece as the others, moved one module ahead: the milestone that has already been paid.
 * Solid parts follow currentColor (the ink); the advancing arm takes `armColor`, by default
 * the brand green (Esmeralda, --vault-primary). Pass armColor="currentColor" for one colour.
 * Colours, clear space and usage: see DESIGN.md (section Logo).
 */

export const WORDMARK = {
  viewBox: "0 64 696 128",
  solid: "M4 188L88.15 68L124.15 68L144 188L106 188L102.03 164L58.83 164L42 188ZM93.83 114L75.66 140L98.06 140ZM208.15 68L244.15 68L212 188L176 188ZM208.15 68L304.15 68L296.65 96L200.65 96ZM183.5 160L279.5 160L272 188L176 188ZM476.08 128C467.98 158.22 439.85 184.32 408.61 190.6C377.37 196.88 351.53 181.64 346.64 154.03C341.74 126.43 359.13 93.98 388.33 76.22C417.54 58.46 450.61 60.22 467.65 80.44L436.39 107.19C428.93 98.35 414.47 97.58 401.69 105.35C388.91 113.12 381.31 127.31 383.45 139.39C385.59 151.47 396.89 158.14 410.56 155.39C424.23 152.64 436.53 141.22 440.08 128ZM414.61 126L476.61 126L468.57 156L406.57 156ZM520.15 68L556.15 68L524 188L488 188ZM616.86 140C591.72 140 573 128.43 571.72 112.1C570.44 95.77 586.94 78.99 611.51 71.64C636.07 64.3 662.21 68.32 674.54 81.34L644.07 96.45C639.38 92.11 629.66 90.77 620.63 93.21C611.6 95.66 605.66 101.26 606.3 106.7C606.93 112.14 613.98 116 623.29 116ZM623.29 116C648.44 116 667.15 127.57 668.43 143.9C669.71 160.23 653.22 177.01 628.65 184.36C604.08 191.7 577.94 187.68 565.61 174.66L596.08 159.55C600.78 163.89 610.5 165.23 619.52 162.79C628.55 160.34 634.49 154.74 633.86 149.3C633.22 143.86 626.17 140 616.86 140Z",
  arm: "M247.83 114L307.83 114L300.33 142L240.33 142Z",
};

export const SYMBOL = {
  viewBox: "0 0 256 256",
  solid: "M78.87 48L118.87 48L76 208L36 208ZM78.87 48L198.87 48L189.23 84L69.23 84ZM45.65 172L165.65 172L156 208L36 208Z",
  arm: "M118.26 110L218.26 110L208.61 146L108.61 146Z",
};

/** Cap height in px for each size (the tight wordmark viewBox is 696 × 128). */
const WORD_HEIGHT = { sm: 16, md: 20, lg: 30, xl: 44 } as const;
const MARK_PX = { sm: 24, md: 28, lg: 40, xl: 56 } as const;

interface AegisLogoProps {
  variant?: "full" | "mark";
  size?: keyof typeof WORD_HEIGHT;
  /** Kept for compatibility with older call sites; ignored. */
  subtitle?: string;
  /** Kept for compatibility; the logo does not animate. */
  animated?: boolean;
  /** Colour of the advancing arm. Defaults to the brand green; "currentColor" gives one colour. */
  armColor?: string;
  className?: string;
}

export function AegisMark({
  size = 28,
  armColor = "var(--vault-primary)",
  className = "",
}: {
  size?: number;
  armColor?: string;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={SYMBOL.viewBox}
      aria-hidden="true"
      className={`shrink-0 text-vault-text ${className}`}
    >
      <path fill="currentColor" d={SYMBOL.solid} />
      <path fill={armColor} d={SYMBOL.arm} />
    </svg>
  );
}

export default function AegisLogo({
  variant = "full",
  size = "md",
  armColor = "var(--vault-primary)",
  className = "",
}: AegisLogoProps) {
  if (variant === "mark") {
    return (
      <span className={`inline-flex items-center ${className}`}>
        <AegisMark size={MARK_PX[size]} armColor={armColor} />
      </span>
    );
  }
  const h = WORD_HEIGHT[size];
  return (
    <span className={`inline-flex items-center text-vault-text ${className}`}>
      <svg
        height={h}
        width={Math.round((h * 696) / 128)}
        viewBox={WORDMARK.viewBox}
        role="img"
        aria-label="Aegis"
      >
        <path fill="currentColor" d={WORDMARK.solid} />
        <path fill={armColor} d={WORDMARK.arm} />
      </svg>
    </span>
  );
}
