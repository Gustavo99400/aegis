"use client";

import React, { useState } from "react";
import type { Lang } from "@/context/LanguageContext";

const COMISION = 0.005;

interface SimuladorProps {
  lang: Lang;
  t: {
    monto: string;
    recibes: string;
    comision: string;
    devuelve: string;
    aCliente: string;
    corte: string;
    dibujo: string;
  };
}

/** $1 500,00 en español (espacio en los miles, coma decimal) y $1,500.00 en inglés. */
export function cifra(n: number, lang: Lang) {
  const [entero, decimal] = n.toFixed(2).split(".");
  const miles = entero.replace(/\B(?=(\d{3})+$)/g, lang === "es" ? "\u00a0" : ",");
  return `$${miles}${lang === "es" ? "," : "."}${decimal}`;
}

export default function Simulador({ lang, t }: SimuladorProps) {
  const [monto, setMonto] = useState(500);
  const comision = Math.round(monto * COMISION * 100) / 100;
  const usdc = (n: number) => `${cifra(n, lang)}\u00a0USDC`;
  const tope = (n: number) => cifra(n, lang).slice(0, -3);

  return (
    <div className="simula">
      <div>
        <label htmlFor="s-monto">
          {t.monto}{" "}
          <output id="s-valor" htmlFor="s-monto">
            {usdc(monto)}
          </output>
        </label>
        <input
          id="s-monto"
          type="range"
          min={50}
          max={5000}
          step={50}
          value={monto}
          onChange={(e) => setMonto(Number(e.target.value))}
          aria-valuetext={`${usdc(monto)}, ${t.recibes.toLowerCase()} ${usdc(monto - comision)}`}
          style={{ "--v": `${(monto - 50) / 49.5}%` } as React.CSSProperties}
        />
        <div className="topes" aria-hidden="true">
          <span>{tope(50)}</span>
          <span>{tope(5000)}</span>
        </div>
        <dl className="cuenta">
          <div>
            <dt>{t.recibes}</dt>
            <dd className="cifra">
              {cifra(monto - comision, lang)} <small>USDC</small>
            </dd>
          </div>
          <div>
            <dt>{t.comision}</dt>
            <dd>{usdc(comision)}</dd>
          </div>
          <div>
            <dt>{t.devuelve}</dt>
            <dd>
              {usdc(monto)} {t.aCliente}
            </dd>
          </div>
        </dl>
      </div>
      <div className="escala">
        <svg viewBox="18 18 364 364" role="img" aria-label={t.dibujo}>
          <circle className="gr" cx="200" cy="200" r="180" />
          <path
            fill="var(--lila)"
            d="M200 200L379.98 197.17A180 180 0 0 1 379.98 202.83Z"
            transform="rotate(-62 200 200)"
          />
        </svg>
        <p>{t.corte}</p>
      </div>
    </div>
  );
}
