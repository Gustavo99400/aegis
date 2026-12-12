"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";

export type RingSegmentState =
  | "pending"
  | "in_vault"
  | "in_progress"
  | "proof_anchored"
  | "in_review"
  | "released"
  | "disputed";

export interface VaultRingSegment {
  id: string;
  label: string;
  amountUsdc: number;
  state: RingSegmentState;
}

interface VaultRingProps {
  segments: VaultRingSegment[];
  size?: number;
  strokeWidth?: number;
  interactive?: boolean;
  centerLabel?: string;
  centerSublabel?: string;
  highlightIndex?: number | null;
  className?: string;
}

const STATE_COLOR: Record<RingSegmentState, string> = {
  pending: "#475569",
  in_vault: "#F5B84B",
  in_progress: "#F5B84B",
  proof_anchored: "#22D3EE",
  in_review: "#22D3EE",
  released: "#34D399",
  disputed: "#FF6B6B",
};

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  return [
    "M",
    start.x.toFixed(2),
    start.y.toFixed(2),
    "A",
    r.toFixed(2),
    r.toFixed(2),
    0,
    largeArcFlag,
    0,
    end.x.toFixed(2),
    end.y.toFixed(2),
  ].join(" ");
}

/**
 * Elemento Firma 1: "Anillo de Bóveda"
 * Segmented orbital ring where each arc represents a milestone state:
 * Slate = pending, Amber = protected in vault, Cyan = proof anchored, Green = released, Coral = disputed.
 */
export default function VaultRing({
  segments,
  size = 140,
  strokeWidth = 10,
  interactive = false,
  centerLabel,
  centerSublabel,
  highlightIndex = null,
  className = "",
}: VaultRingProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const count = Math.max(1, segments.length);
  const cx = size / 2;
  const cy = size / 2;
  const radius = (size - strokeWidth * 2.4) / 2;
  const innerOrbit = Math.max(12, radius - strokeWidth * 1.35);

  const gapDeg = count === 1 ? 0 : Math.min(12, 36 / count);
  const stepDeg = 360 / count;

  const activeIdx = highlightIndex !== null ? highlightIndex : hoveredIdx;
  const activeSeg =
    activeIdx !== null && segments[activeIdx] ? segments[activeIdx] : null;

  return (
    <div
      className={`relative inline-flex select-none items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label="Anillo de Bóveda por hitos"
        className="overflow-visible"
      >
        {/* Subtle inner precision orbit */}
        <circle
          cx={cx}
          cy={cy}
          r={innerOrbit}
          fill="none"
          stroke="currentColor"
          className="text-vault-muted/20"
          strokeWidth={1}
          strokeDasharray="3 4"
        />

        {/* Background base track */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-vault-muted/15"
          strokeWidth={strokeWidth}
        />

        {segments.map((seg, idx) => {
          const start = idx * stepDeg + gapDeg / 2;
          const end = (idx + 1) * stepDeg - gapDeg / 2;
          const color = STATE_COLOR[seg.state];
          const isFocused = activeIdx === idx;

          if (count === 1) {
            return (
              <motion.circle
                key={seg.id}
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth={isFocused ? strokeWidth + 2 : strokeWidth}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.35 }}
              />
            );
          }

          const pathD = describeArc(cx, cy, radius, start, end);

          return (
            <g
              key={seg.id}
              onMouseEnter={() => interactive && setHoveredIdx(idx)}
              onMouseLeave={() => interactive && setHoveredIdx(null)}
              className={interactive ? "cursor-pointer" : ""}
            >
              {/* Soft glow halo for non-pending segments */}
              {seg.state !== "pending" && (
                <path
                  d={pathD}
                  fill="none"
                  stroke={color}
                  strokeWidth={strokeWidth + 4}
                  strokeLinecap="round"
                  opacity={isFocused ? 0.38 : 0.16}
                />
              )}
              <motion.path
                d={pathD}
                fill="none"
                stroke={color}
                strokeWidth={isFocused ? strokeWidth + 2.5 : strokeWidth}
                strokeLinecap="round"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
              />
            </g>
          );
        })}
      </svg>

      {/* Center Telemetry Readout */}
      {(centerLabel || centerSublabel || activeSeg) && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
          {activeSeg ? (
            <>
              <span className="max-w-[82%] truncate font-sans text-[10px] font-semibold uppercase tracking-wider text-vault-muted">
                {activeSeg.label}
              </span>
              <span className="font-mono text-sm font-bold tabular-nums text-vault-text">
                ${activeSeg.amountUsdc.toLocaleString("en-US")}
              </span>
            </>
          ) : (
            <>
              {centerLabel && (
                <span
                  className={`font-display font-bold tabular-nums text-vault-text ${
                    size >= 180
                      ? "text-xl"
                      : size >= 110
                      ? "text-sm"
                      : "text-[11px]"
                  }`}
                >
                  {centerLabel}
                </span>
              )}
              {centerSublabel && (
                <span className="mt-0.5 font-sans text-[10px] font-medium text-vault-muted">
                  {centerSublabel}
                </span>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
