"use client";

import React from "react";

interface HashIdenticonProps {
  hash: string;
  size?: number;
  className?: string;
}

const PALETTE = [
  // Theme tokens only (no violet): ink, brand green, ink blue, ochre, muted ink
  "var(--vault-text)",
  "var(--vault-primary)",
  "var(--vault-cyan)",
  "var(--vault-amber)",
  "var(--vault-muted)",
];

/**
 * Elemento Firma 2: "Huella Visual"
 * Deterministic symmetrical geometric matrix + orbital seal derived from a 64-char SHA-256 hash.
 * Enables users to visually recognize a file's anchored proof at a glance.
 */
export default function HashIdenticon({
  hash,
  size = 56,
  className = "",
}: HashIdenticonProps) {
  const clean = (
    hash.replace(/^0x/i, "").padEnd(64, "a1b2c3d4") || "0".repeat(64)
  ).slice(0, 64);

  const byteAt = (i: number) =>
    parseInt(clean.slice((i * 2) % 62, ((i * 2) % 62) + 2), 16) || 0;

  const primaryColor = PALETTE[byteAt(0) % PALETTE.length];
  const secondaryColor = PALETTE[(byteAt(1) + 2) % PALETTE.length];

  // Build a horizontally symmetric 5x5 grid (columns 0,1,2 mirrored to 4,3)
  const cells: { x: number; y: number; color: string }[] = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      const idx = row * 3 + col + 2;
      const val = byteAt(idx);
      if (val % 2 === 0 || (row === 2 && col === 2)) {
        const fill = val % 3 === 0 ? secondaryColor : primaryColor;
        cells.push({ x: col, y: row, color: fill });
        if (col < 2) {
          cells.push({ x: 4 - col, y: row, color: fill });
        }
      }
    }
  }

  const padding = 8;
  const inner = 64 - padding * 2;
  const cellSize = inner / 5;

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-vault-border bg-vault-elevated ${className}`}
      style={{ width: size, height: size }}
      title={`Huella visual · ${clean.slice(0, 12)}...`}
    >
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        role="img"
        aria-label={`Huella visual del hash ${clean.slice(0, 8)}`}
      >
        <circle
          cx="32"
          cy="32"
          r="29"
          fill="none"
          stroke={primaryColor}
          strokeOpacity="0.22"
          strokeWidth="1"
        />
        {cells.map((c, i) => (
          <rect
            key={i}
            x={padding + c.x * cellSize + 1}
            y={padding + c.y * cellSize + 1}
            width={cellSize - 2}
            height={cellSize - 2}
            rx={2.4}
            fill={c.color}
            fillOpacity={0.9}
          />
        ))}
      </svg>
    </div>
  );
}
