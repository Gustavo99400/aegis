"use client";

import React from "react";
import { PINZA_D } from "@/components/brand/Iconos";

export type LumaMood =
  | "idle"
  | "wave"
  | "pointing"
  | "thinking"
  | "celebrate"
  | "curious";

interface LumaRobotProps {
  size?: number;
  mood?: LumaMood;
  className?: string;
}

/**
 * Luma — Mascota robot de Aegis.
 * Combina una silueta geométrica amigable (La Pinza: Tinta, Lila, Superficie y Grana)
 * con el emblema oficial de Aegis (la A con la moneda Grana) en el pecho y
 * animaciones expresivas según la acción que esté realizando.
 */
export default function LumaRobot({
  size = 44,
  mood = "idle",
  className = "",
}: LumaRobotProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 72 72"
      fill="none"
      aria-hidden="true"
      data-mood={mood}
      className={`luma-svg ${className}`.trim()}
    >
      {/* Destellos de celebración */}
      <g className="luma-sparkles">
        <circle cx="10" cy="18" r="2.6" fill="var(--grana)" />
        <circle cx="62" cy="16" r="2.2" fill="var(--grana)" />
        <path
          d="M57 8V13M54.5 10.5H59.5"
          stroke="var(--trazo)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M15 9V13M13 11H17"
          stroke="var(--trazo)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>

      <g className="luma-body-group">
        {/* Sombra sutil debajo del cuerpo */}
        <ellipse
          cx="36"
          cy="66.5"
          rx="14"
          ry="2.5"
          fill="var(--trazo)"
          opacity="0.18"
        />

        {/* Brazo izquierdo */}
        <g className="luma-arm-left">
          <path
            d="M18 44C12.5 44 10 47.5 10 51.5C10 54 11.8 55.8 14 55.8C16 55.8 17.5 54.4 18 52.5"
            fill="var(--superficie)"
            stroke="var(--trazo)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12.2" cy="52" r="2.1" fill="var(--grana)" />
        </g>

        {/* Brazo derecho (saluda o señala hacia el elemento destacado) */}
        <g className="luma-arm-right">
          {mood === "pointing" ? (
            <>
              <path
                d="M54 44L64 39.5"
                stroke="var(--trazo)"
                strokeWidth="5.2"
                strokeLinecap="round"
              />
              <path
                d="M54 44L64 39.5"
                stroke="var(--superficie)"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="65.2" cy="39" r="3" fill="var(--grana)" />
            </>
          ) : (
            <>
              <path
                d="M54 44C59.5 44 62 47.5 62 51.5C62 54 60.2 55.8 58 55.8C56 55.8 54.5 54.4 54 52.5"
                fill="var(--superficie)"
                stroke="var(--trazo)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="59.8" cy="52" r="2.1" fill="var(--grana)" />
            </>
          )}
        </g>

        {/* Torso del robot con el emblema oficial de Aegis (la A + moneda Grana) */}
        <rect
          x="18"
          y="39"
          width="36"
          height="24"
          rx="8"
          fill="var(--superficie)"
          stroke="var(--trazo)"
          strokeWidth="2.5"
        />
        {/* Placa interior lila muy suave en el pecho */}
        <rect
          x="22"
          y="42.5"
          width="28"
          height="17"
          rx="4.5"
          fill="var(--lila)"
          opacity="0.55"
        />
        {/* Emblema oficial La Pinza: A + círculo rojo Grana */}
        <g transform="translate(26.7, 43.2) scale(0.58)">
          <path d={PINZA_D} fill="var(--trazo)" />
          <circle cx="16" cy="20.5" r="5.6" fill="var(--grana)" />
        </g>

        {/* Cabeza + antena */}
        <g className="luma-head-group">
          {/* Antena con orbe moneda Grana */}
          <g className="luma-antenna">
            <line
              x1="36"
              y1="14"
              x2="36"
              y2="8.5"
              stroke="var(--trazo)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle
              className="luma-beacon"
              cx="36"
              cy="6.5"
              r="4.2"
              stroke="var(--grana)"
              strokeWidth="1.8"
              fill="none"
            />
            <circle
              cx="36"
              cy="6.5"
              r="3.4"
              fill="var(--grana)"
              stroke="var(--trazo)"
              strokeWidth="1.6"
            />
          </g>

          {/* Orejas laterales */}
          <rect
            x="11.5"
            y="22"
            width="4.5"
            height="10"
            rx="2.2"
            fill="var(--lila)"
            stroke="var(--trazo)"
            strokeWidth="2.2"
          />
          <rect
            x="56"
            y="22"
            width="4.5"
            height="10"
            rx="2.2"
            fill="var(--lila)"
            stroke="var(--trazo)"
            strokeWidth="2.2"
          />

          {/* Carcasa de la cabeza */}
          <rect
            x="16"
            y="14"
            width="40"
            height="24"
            rx="10"
            fill="var(--superficie)"
            stroke="var(--trazo)"
            strokeWidth="2.5"
          />

          {/* Visor Lila */}
          <rect
            x="20.5"
            y="18.2"
            width="31"
            height="15.4"
            rx="6.5"
            fill="var(--lila)"
            stroke="var(--trazo)"
            strokeWidth="1.8"
          />

          {/* Ojos expresivos según el estado */}
          {mood === "celebrate" ? (
            <g stroke="var(--trazo)" strokeWidth="2.4" strokeLinecap="round">
              <path d="M26 26.5C27.2 23.8 29.8 23.8 31 26.5" />
              <path d="M41 26.5C42.2 23.8 44.8 23.8 46 26.5" />
            </g>
          ) : mood === "thinking" ? (
            <g className="luma-scan-dot">
              <circle cx="30" cy="26" r="2.2" fill="var(--trazo)" />
              <circle cx="36" cy="26" r="2.4" fill="var(--grana)" />
              <circle cx="42" cy="26" r="2.2" fill="var(--trazo)" />
            </g>
          ) : mood === "curious" ? (
            <g className="luma-eyes">
              <circle cx="29" cy="26" r="2.6" fill="var(--trazo)" />
              <circle cx="43" cy="25.2" r="3.2" fill="var(--trazo)" />
              <circle cx="44" cy="24.3" r="1" fill="#fff" />
            </g>
          ) : mood === "pointing" ? (
            <g className="luma-eyes">
              <circle cx="30.5" cy="25.8" r="2.7" fill="var(--trazo)" />
              <circle cx="44.2" cy="25.8" r="2.7" fill="var(--trazo)" />
              <circle cx="31.3" cy="24.9" r="0.95" fill="#fff" />
              <circle cx="45" cy="24.9" r="0.95" fill="#fff" />
            </g>
          ) : (
            <g className="luma-eyes">
              <circle cx="29.5" cy="26" r="2.7" fill="var(--trazo)" />
              <circle cx="42.5" cy="26" r="2.7" fill="var(--trazo)" />
              <circle cx="30.3" cy="25.1" r="0.95" fill="#fff" />
              <circle cx="43.3" cy="25.1" r="0.95" fill="#fff" />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}
