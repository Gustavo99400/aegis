"use client";

import { moneySign } from "@/lib/money";
import React, { useState } from "react";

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
  /** Asset of the segment amounts, so only USDC amounts get a dollar sign. */
  currency?: string;
  highlightIndex?: number | null;
  className?: string;
}

const STATE_COLOR: Record<RingSegmentState, string> = {
  pending: "rgb(var(--vault-muted-rgb) / 0.35)",
  in_vault: "var(--vault-amber)",
  in_progress: "var(--vault-amber)",
  proof_anchored: "var(--vault-cyan)",
  in_review: "var(--vault-cyan)",
  released: "var(--vault-success)",
  disputed: "var(--vault-danger)",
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
 * Milestone gauge: one flat arc per milestone, coloured by state (pending muted,
 * held ochre, delivered ink blue, paid green, dispute red). No glow (DESIGN.md).
 */
export default function VaultRing({
  segments,
  size = 140,
  strokeWidth = 10,
  interactive = false,
  centerLabel,
  centerSublabel,
  currency = "USDC",
  highlightIndex = null,
  className = "",
}: VaultRingProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const count = Math.max(1, segments.length);
  const cx = size / 2;
  const cy = size / 2;
  const radius = (size - strokeWidth * 2.4) / 2;

  const gapDeg = count === 1 ? 0 : Math.min(8, 24 / count);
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

        {/* Background base track */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-vault-muted/10"
          strokeWidth={strokeWidth}
        />

        {segments.map((seg, idx) => {
          const start = idx * stepDeg + gapDeg / 2;
          const end = (idx + 1) * stepDeg - gapDeg / 2;
          const color = STATE_COLOR[seg.state];
          const isFocused = activeIdx === idx;

          if (count === 1) {
            return (
              <circle
                key={seg.id}
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke={color}
                strokeWidth={isFocused ? strokeWidth + 2 : strokeWidth}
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
              <path
                d={pathD}
                fill="none"
                stroke={color}
                strokeWidth={isFocused ? strokeWidth + 2 : strokeWidth}
                strokeLinecap="butt"
                style={{ transition: "stroke-width 160ms var(--ease-out)" }}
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
                {moneySign(currency)}{activeSeg.amountUsdc.toLocaleString("en-US")}
              </span>
            </>
          ) : (
            <>
              {centerLabel && (
                <span
                  className={`font-display font-extrabold tabular-nums text-vault-text ${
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
