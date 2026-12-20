"use client";

import React, { useCallback, useEffect, useRef } from "react";

const PLAZO = 432000; // 5 días, en segundos
const QUEDA = 115200 / PLAZO; // 1d 08h
const dos = (n: number) => String(n).padStart(2, "0");
const lienzo = { viewBox: "0 0 240 180", preserveAspectRatio: "xMidYMax meet", "aria-hidden": true } as const;

interface FlujoProps {
  titulo: string;
  toca: string;
  repetir: string;
  /** Cuatro pasos: depósito, entrega, revisión y pago. */
  pasos: { titulo: string; texto: string }[];
}

/** El flujo entero: corre una vez al entrar en pantalla (4,4 s), queda completo y se repite al tocarlo. */
export default function Flujo({ titulo, toca, repetir, pasos }: FlujoProps) {
  const escena = useRef<HTMLDivElement>(null);
  const arco = useRef<SVGCircleElement>(null);
  const lectura = useRef<HTMLElement>(null);
  const cuadro = useRef(0);

  const reloj = useCallback((q: number) => {
    const s = Math.round(q * PLAZO);
    const horas = dos(Math.floor((s % 86400) / 3600));
    const minutos = dos(Math.floor((s % 3600) / 60));
    escena.current?.style.setProperty("--queda", String(q));
    arco.current?.setAttribute("stroke-dasharray", `${q * 100} 100`);
    if (lectura.current)
      lectura.current.textContent = `${Math.floor(s / 86400)}d ${horas}h ${minutos}:${dos(s % 60)}`;
  }, []);

  const completar = useCallback(() => {
    cancelAnimationFrame(cuadro.current);
    escena.current?.classList.remove("corre", "espera");
    reloj(QUEDA);
  }, [reloj]);

  const correr = useCallback(() => {
    const e = escena.current;
    completar();
    if (!e || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    // Distancia real entre la A y tú, en unidades del dibujo
    const mia = e.querySelector<SVGElement>(".rueda-c")!;
    const m = mia.getBoundingClientRect();
    const sale = e.querySelector(".sale")!.getBoundingClientRect();
    if (m.width) mia.style.setProperty("--viaje", `${(sale.left - m.left) / (m.width / 30)}px`);
    void e.offsetWidth;
    e.classList.add("corre");
    reloj(1);
    const t0 = performance.now();
    const paso = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0 - 1700) / 1500));
      reloj(1 - (1 - QUEDA) * p);
      if (t - t0 < 4400) cuadro.current = requestAnimationFrame(paso);
      else completar();
    };
    paso(t0);
  }, [completar, reloj]);

  useEffect(() => {
    const e = escena.current;
    if (!e) return;
    const quieto = matchMedia("(prefers-reduced-motion:reduce)");
    if (!quieto.matches) e.classList.add("espera");
    const ojo = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        ojo.disconnect();
        correr();
      },
      { threshold: 0.4 }
    );
    ojo.observe(e);
    quieto.addEventListener("change", completar);
    return () => {
      ojo.disconnect();
      quieto.removeEventListener("change", completar);
      completar();
    };
  }, [correr, completar]);

  const dibujos = [
    <svg key="deposita" {...lienzo}>
      <path className="li" d="M117 40H127L174.5 179H69.5Z" />
      <path className="tz" d="M92 40H117L69.5 179H44.5ZM127 40H152L199.5 179H174.5Z" />
      <circle className="gr cae" cx="106" cy="163" r="15" />
      <circle className="gu sale" cx="138" cy="163" r="14" />
      <circle className="gr cae c" cx="122" cy="135" r="15" />
    </svg>,
    <svg key="entrega" {...lienzo}>
      <g className="hoja-e">
        <path className="tz" d="M98 8H170V126H98Z" />
      </g>
      <g className="hoja-e dos-e">
        <path className="li" d="M74 22H126L148 44V138H74Z" />
        <path className="gz" d="M74 22H126L148 44V138H74Z" />
        <path className="gz" d="M88 58H122M88 76H132M88 94H104" />
        <path className="tz" d="M100 104H109L119 126H110ZM144 78H153L119 126H110Z" />
      </g>
    </svg>,
    <svg key="revisa" {...lienzo}>
      <circle className="li" cx="120" cy="74" r="60" />
      <circle
        ref={arco}
        cx="120"
        cy="74"
        r="60"
        fill="none"
        stroke="var(--trazo)"
        strokeWidth="13"
        pathLength="100"
        strokeDasharray="26.7 100"
        transform="matrix(0 -1 -1 0 194 194)"
      />
      <path className="ln" d="M120 24V34M120 114V124M70 74H80M160 74H170" />
      <g className="aguja">
        <path className="tz" d="M117 30H123L125 82H115Z" />
      </g>
    </svg>,
    <svg key="paga" {...lienzo}>
      <circle className="tz" cx="140" cy="36" r="17" />
      <path className="tz" d="M127 60H153L198 179H172Z" />
      <path className="tz" d="M127 60H142L112 128L98 121Z" />
      <circle className="gu" cx="106" cy="163" r="14" />
      <circle className="gr rueda-c" cx="106" cy="163" r="15" />
    </svg>,
  ];

  return (
    <>
      <div className="parada">
        <div className="flujo-cab">
          <h2>{titulo}</h2>
          <p className="suave toca">{toca}</p>
        </div>
      </div>
      <div ref={escena} className="escena">
        <ol>
          {pasos.map((paso, i) => (
            <li key={i}>
              {dibujos[i]}
              <h3>{paso.titulo}</h3>
              {i === 2 && (
                <div className="reloj">
                  <b ref={lectura}>1d 08h 00:00</b>
                  <i />
                </div>
              )}
              <p>{paso.texto}</p>
            </li>
          ))}
        </ol>
        <button id="repetir" type="button" aria-label={repetir} onClick={correr} />
      </div>
    </>
  );
}
