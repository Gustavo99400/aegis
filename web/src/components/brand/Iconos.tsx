import React from "react";

/**
 * Iconos propios de Aegis, dibujados con las piezas del logo: dos trazos y una moneda.
 * Los trazos usan --trazo y el dinero --dinero (Grana si no se define), así que
 * cambian solos en oscuro y sobre Grana (donde --trazo y --dinero son blancos).
 * Son decorativos: el texto va al lado o el botón aporta el nombre accesible.
 * Con `titulo` se leen en voz alta.
 */
const TRAZO = "var(--trazo)";
const DINERO = "var(--dinero, var(--grana))";
const linea = { fill: "none", stroke: TRAZO, strokeWidth: 5 } as const;

const PIEZAS = {
  sol: (
    <>
      <circle {...linea} cx="24" cy="24" r="9" />
      <path {...linea} d="M24 2V8M24 40V46M2 24H8M40 24H46M8.5 8.5L13 13M35 35L39.5 39.5M8.5 39.5L13 35M35 13L39.5 8.5" />
    </>
  ),
  luna: <path {...linea} d="M28 4A20 20 0 1 0 44 30A19 19 0 0 1 28 4Z" />,
  idioma: (
    <>
      <path {...linea} strokeWidth="3.5" d="M3 34L12 9L21 34M6.5 25H17.5M25 15H45M35 8V15M29 15C29 28 36 36 45 40M41 15C41 27 33 36 25 40" />
    </>
  ),
  despliega: <path {...linea} d="M10 18L24 32L38 18" />,
  avanza: <path {...linea} d="M17 10L31 24L17 38" />,
  /** Ojo abierto inspirado en la Pinza de Aegis: almendra, trazos en A y pupila moneda Grana. */
  ojo: (
    <>
      <path
        fill="none"
        stroke={TRAZO}
        strokeWidth="4.2"
        strokeLinejoin="round"
        d="M4 24C10 12 17 9 24 9C31 9 38 12 44 24C38 36 31 39 24 39C17 39 10 36 4 24Z"
      />
      <path
        fill={TRAZO}
        d="M20.4 14.5H23.2L17.6 32.5H14.6ZM24.8 14.5H27.6L33.4 32.5H30.4Z"
      />
      <circle fill={DINERO} cx="24" cy="26.4" r="4.6" />
    </>
  ),
  /** Ojo oculto inspirado en la Pinza: pupila sin moneda y diagonal de cierre. */
  ojoOculto: (
    <>
      <path
        fill="none"
        stroke={TRAZO}
        strokeWidth="4.2"
        strokeLinejoin="round"
        d="M4 24C10 12 17 9 24 9C31 9 38 12 44 24C38 36 31 39 24 39C17 39 10 36 4 24Z"
      />
      <circle
        fill="none"
        stroke={TRAZO}
        strokeWidth="3"
        strokeDasharray="4 3"
        cx="24"
        cy="24"
        r="6.2"
      />
      <path
        fill="none"
        stroke="var(--superficie)"
        strokeWidth="8.5"
        strokeLinecap="round"
        d="M9 39L39 9"
      />
      <path
        fill="none"
        stroke={DINERO}
        strokeWidth="4.4"
        strokeLinecap="round"
        d="M9 39L39 9"
      />
    </>
  ),
  /** Aprobar: el visto bueno suelta la moneda. */
  aprueba: (
    <>
      <path fill={TRAZO} d="M3 25H11L19 43H11ZM33 5H41L19 43H11Z" />
      <circle fill={DINERO} cx="38" cy="36" r="7" />
    </>
  ),
  /** Plazo de revisión. */
  reloj: (
    <>
      <circle {...linea} cx="24" cy="24" r="19.5" />
      <path {...linea} d="M24 11V26L34 31" />
    </>
  ),
  /** Reparto de una disputa. */
  reparto: (
    <>
      <path fill={DINERO} d="M27 5A19 19 0 0 0 13.2 40.8Z" />
      <path fill={TRAZO} d="M34.8 7.2A19 19 0 0 1 21 43Z" />
    </>
  ),
  /** Devolución al cliente. */
  vuelve: (
    <>
      <path fill={TRAZO} d="M15 8H22L11.5 24L22 40H15L4 24Z" />
      <circle fill={DINERO} cx="35" cy="24" r="9" />
    </>
  ),
  /** Entrega o documento. */
  hoja: (
    <>
      <path {...linea} d="M9.5 4.5H30L38.5 13V43.5H9.5Z" />
      <path {...linea} d="M16 22H32M16 32H27" />
    </>
  ),
  persona: (
    <>
      <circle fill={TRAZO} cx="19" cy="9" r="6.5" />
      <path fill={TRAZO} d="M15 19H24L34 45H24ZM2 40H19V45H2Z" />
    </>
  ),
  equipo: (
    <>
      <circle fill={TRAZO} cx="10" cy="14" r="5" />
      <circle fill={TRAZO} cx="24" cy="8" r="5.5" />
      <circle fill={TRAZO} cx="38" cy="14" r="5" />
      <path fill={TRAZO} d="M8 23H14L7 45H1ZM21 18H27V45H21ZM34 23H40L47 45H41Z" />
    </>
  ),
  /** Tres entregas, tres pagos. */
  hitos: (
    <>
      <path fill={TRAZO} d="M12 5H18L8 31H2ZM26 5H32L22 31H16ZM40 5H46L36 31H30Z" />
      <circle fill={DINERO} cx="6" cy="41" r="5" />
      <circle fill={DINERO} cx="20" cy="41" r="5" />
      <circle fill={DINERO} cx="34" cy="41" r="5" />
    </>
  ),
  /** Passkey. */
  llave: (
    <>
      <circle {...linea} cx="15" cy="24" r="10.5" />
      <path {...linea} d="M25.5 24H45M34 24V34M42 24V31" />
    </>
  ),
  cartera: (
    <>
      <path {...linea} d="M4.5 10.5H43.5V40.5H4.5Z" />
      <circle fill={DINERO} cx="33" cy="25.5" r="5.5" />
    </>
  ),
} as const;

export type IconoNombre = keyof typeof PIEZAS;

interface IconoProps {
  nombre: IconoNombre;
  size?: number;
  className?: string;
  titulo?: string;
}

export function Icono({ nombre, size, className = "ico", titulo }: IconoProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
    >
      {PIEZAS[nombre]}
    </svg>
  );
}

export const PINZA_D = "M10 3H15L5.5 29H0.5ZM17 3H22L31.5 29H26.5Z";

interface PinzaProps {
  /** «dentro»: el dinero sigue en medio. «fuera»: ya se pagó y queda el hueco. */
  moneda?: "dentro" | "fuera";
  size?: number;
  className?: string;
  /** Sustituye la moneda por otra pieza. */
  children?: React.ReactNode;
}

/** La A como estado de un hito. */
export function Pinza({ moneda = "dentro", size, className, children }: PinzaProps) {
  const pieza =
    moneda === "dentro" ? (
      <circle fill={DINERO} cx="16" cy="20.5" r="5.6" />
    ) : (
      <circle fill="none" stroke={TRAZO} strokeWidth=".6" strokeDasharray="1.4 1.2" cx="16" cy="20.5" r="5" />
    );
  return (
    <svg
      viewBox="0.5 3 31 26"
      width={size}
      height={size && (size * 26) / 31}
      className={className}
      aria-hidden="true"
    >
      <path fill={TRAZO} d={PINZA_D} />
      {children ?? pieza}
    </svg>
  );
}
