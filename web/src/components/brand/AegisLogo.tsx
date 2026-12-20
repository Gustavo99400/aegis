import React from "react";

/**
 * Logo de Aegis: la barra de la A es una moneda que sostienen dos trazos.
 * Trazos copiados de brand/manual-pdf/logos (logo.svg, simbolo.svg y simbolo-16.svg).
 * Las letras siguen currentColor; la moneda es Grana. Para una sola tinta,
 * pasa armColor="currentColor". No se gira, estira ni recolorea: ver DESIGN.md.
 */

export const WORDMARK = {
  viewBox: "0 0 217.3 64",
  solid: "M16.886 10.096H25.329L9.287 54H0.844ZM28.706 10.096H37.15L53.191 54H44.748ZM61.68 54L61.68 10.1L92.21 10.1L91.19 17.26L70.96 17.26L70.96 28.08L89.72 28.08L89.72 35.12L70.96 35.12L70.96 46.83L91.44 46.83L92.47 54L61.68 54ZM118.9 54.64Q115.12 54.64 111.92 53.36Q108.72 52.08 106.36 49.55Q103.99 47.02 102.68 43.25Q101.36 39.47 101.36 34.35L101.36 29.68Q101.36 24.62 102.74 20.82Q104.12 17.01 106.68 14.48Q109.24 11.95 112.66 10.7Q116.08 9.46 120.12 9.46L121.27 9.46Q124.79 9.46 127.86 10.48Q130.93 11.5 133.3 13.52Q135.67 15.54 137.01 18.58Q138.36 21.62 138.36 25.58L129.72 25.58Q129.72 22.26 128.47 20.27Q127.22 18.29 125.14 17.42Q123.06 16.56 120.44 16.56Q118.45 16.56 116.76 17.17Q115.06 17.78 113.81 19.09Q112.56 20.4 111.89 22.54Q111.22 24.69 111.22 27.76L111.22 36.34Q111.22 39.41 111.89 41.55Q112.56 43.7 113.81 45.01Q115.06 46.32 116.76 46.93Q118.45 47.54 120.44 47.54Q122.42 47.54 124.12 47.09Q125.81 46.64 127.09 45.62Q128.37 44.59 129.08 42.86Q129.78 41.14 129.78 38.51L129.78 36.66L119.22 36.66L119.22 30.32L138.36 30.32L138.36 45.42Q138.36 48.56 138.52 50.58Q138.68 52.59 138.74 54L133.62 54L132.15 48.82Q130.16 51.57 126.64 53.1Q123.12 54.64 119.41 54.64L118.9 54.64ZM148.85 54L148.85 47.02L153.97 47.02L153.97 17.07L148.85 17.07L148.85 10.1L168.44 10.1L168.44 17.07L163.32 17.07L163.32 47.02L168.44 47.02L168.44 54L148.85 54ZM194.8 54.64Q190.13 54.64 186.26 53.26Q182.39 51.89 180.05 48.94Q177.72 46 177.72 41.2Q177.72 40.82 177.72 40.46Q177.72 40.11 177.78 39.79L186.42 39.79Q186.36 40.11 186.36 40.37Q186.36 40.62 186.36 40.94Q186.36 42.99 187.35 44.46Q188.34 45.94 190.29 46.7Q192.24 47.47 194.93 47.47Q197.94 47.47 199.86 46.86Q201.78 46.26 202.74 44.98Q203.7 43.7 203.7 41.84Q203.7 39.86 202.32 38.67Q200.95 37.49 198.74 36.78Q196.53 36.08 193.88 35.47Q191.22 34.86 188.56 34.03Q185.91 33.2 183.67 31.79Q181.43 30.38 180.08 28.08Q178.74 25.78 178.74 22.19Q178.74 17.9 181.08 15.09Q183.41 12.27 187.28 10.86Q191.16 9.46 195.7 9.46Q200.24 9.46 203.96 10.77Q207.67 12.08 209.91 14.86Q212.15 17.65 212.15 22.06L212.15 22.9L203.64 22.9L203.64 22.13Q203.64 20.4 202.71 19.12Q201.78 17.84 200.05 17.17Q198.32 16.5 195.83 16.5Q193.52 16.5 191.76 16.98Q190 17.46 189.04 18.51Q188.08 19.57 188.08 21.23Q188.08 23.15 189.43 24.3Q190.77 25.46 193.01 26.13Q195.25 26.8 197.97 27.41Q200.69 28.02 203.35 28.82Q206 29.62 208.24 30.99Q210.48 32.37 211.83 34.64Q213.17 36.91 213.17 40.43Q213.17 45.55 210.74 48.66Q208.31 51.76 204.18 53.2Q200.05 54.64 194.8 54.64Z",
  /** La moneda. Conserva el nombre «arm» porque el recibo ya lo usa. */
  arm: "M17.562 39.647A9.456 9.456 0 1 1 36.474 39.647A9.456 9.456 0 1 1 17.562 39.647Z",
};

export const SYMBOL = {
  viewBox: "0 0 32 32",
  solid: "M10 3H15L5.5 29H0.5ZM17 3H22L31.5 29H26.5Z",
  arm: "M10.4 20.5A5.6 5.6 0 1 1 21.6 20.5A5.6 5.6 0 1 1 10.4 20.5Z",
};

/** Otro dibujo, ajustado a los píxeles, para menos de 24 px. */
export const SYMBOL_16 = {
  viewBox: "0 0 16 16",
  solid: "M4.6 1H7.4L2.9 15H0.1ZM8.6 1H11.4L15.9 15H13.1Z",
  arm: "M5.5 10.9A2.5 2.5 0 1 1 10.5 10.9A2.5 2.5 0 1 1 5.5 10.9Z",
};

/** Alto en px. El mínimo del logo completo es 20. */
const LOGO_PX = { sm: 22, md: 28, lg: 36, xl: 48 } as const;
const MARK_PX = { sm: 24, md: 28, lg: 40, xl: 56 } as const;

interface AegisLogoProps {
  variant?: "full" | "mark";
  size?: keyof typeof LOGO_PX;
  /** Se conservan por compatibilidad; no hacen nada. */
  subtitle?: string;
  animated?: boolean;
  /** Color de la moneda. */
  armColor?: string;
  className?: string;
}

export function AegisMark({
  size = 28,
  armColor = "var(--grana)",
  className = "",
}: {
  size?: number;
  armColor?: string;
  className?: string;
}) {
  const dibujo = size < 24 ? SYMBOL_16 : SYMBOL;
  return (
    <svg
      width={size}
      height={size}
      viewBox={dibujo.viewBox}
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <path fill="currentColor" d={dibujo.solid} />
      <path fill={armColor} d={dibujo.arm} />
    </svg>
  );
}

export default function AegisLogo({
  variant = "full",
  size = "md",
  armColor = "var(--grana)",
  className = "",
}: AegisLogoProps) {
  if (variant === "mark") {
    return (
      <span className={`inline-flex items-center text-vault-text ${className}`}>
        <AegisMark size={MARK_PX[size]} armColor={armColor} />
      </span>
    );
  }
  const alto = LOGO_PX[size];
  return (
    <span className={`inline-flex items-center text-vault-text ${className}`}>
      <svg
        height={alto}
        width={Math.round((alto * 217.3) / 64)}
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
