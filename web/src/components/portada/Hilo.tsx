"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";

const SECTION_LABELS = {
  es: [
    "Inicio",
    "El problema",
    "Cómo funciona",
    "Cuánto cuesta",
    "Para quién es",
    "Tu cliente",
    "Preguntas",
    "Empezar",
  ],
  en: [
    "Home",
    "The problem",
    "How it works",
    "What it costs",
    "Who it's for",
    "Your client",
    "FAQ",
    "Get started",
  ],
} as const;

interface StopPoint {
  scrollStop: number;
  targetY: number;
}

/**
 * El hilo: la moneda recorre de la A de arriba a la A de abajo encajando en el centro
 * de cada círculo vacío (.parada) cuando cada sección se cuadra en pantalla, más el control
 * flotante de avance por tramos.
 */
export default function Hilo() {
  const { lang } = useLanguage();
  const es = lang === "es";

  const via = useRef<HTMLDivElement>(null);
  const currentIdxRef = useRef(0);
  const totalRef = useRef(8);
  const computeStopsRef = useRef<(() => { cero: number; puntos: StopPoint[] }) | null>(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [totalStops, setTotalStops] = useState(8);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const capa = via.current;
    const raiz = capa?.closest<HTMLElement>(".portada");
    const moneda = capa?.querySelector<HTMLElement>("i");
    const inicio = raiz?.querySelector(".la-a");
    const llegada = raiz?.querySelector(".la-a.llega");
    if (!capa || !raiz || !moneda || !inicio || !llegada) return;

    const tramos = Array.from(raiz.querySelectorAll<HTMLElement>("section.tramo"));
    const paradas = Array.from(raiz.querySelectorAll<HTMLElement>(".parada"));
    const granas = Array.from(raiz.querySelectorAll<HTMLElement>(".deuda,.cierre"));
    const lilas = Array.from(raiz.querySelectorAll<HTMLElement>(".lila"));

    totalRef.current = tramos.length;
    setTotalStops(tramos.length);

    const calcularParadas = () => {
      const cero = capa.getBoundingClientRect().top;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );

      const centroA = (a: Element) => {
        const r = a.getBoundingClientRect();
        return r.top - cero + r.width * 0.5645;
      };

      const ejeParada = (p: Element) => {
        const r = p.getBoundingClientRect();
        const beforeTop = parseFloat(getComputedStyle(p, "::before").top) || 0;
        return r.top - cero + beforeTop;
      };

      const puntos: StopPoint[] = tramos.map((tramo, i) => {
        const r = tramo.getBoundingClientRect();
        const docTop = r.top + window.scrollY;
        let scrollStop: number;
        if (i === 0) {
          scrollStop = 0;
        } else if (i === tramos.length - 1) {
          scrollStop = maxScroll;
        } else {
          // Centra el tramo verticalmente en la pantalla (si es más alto que la pantalla, alinea su inicio arriba)
          const centered = docTop - Math.max(0, (window.innerHeight - r.height) / 2);
          scrollStop = Math.min(maxScroll, Math.max(0, centered));
        }

        const p = tramo.querySelector(".parada");
        let targetY: number;
        if (i === 0) {
          targetY = centroA(inicio);
        } else if (i === tramos.length - 1) {
          targetY = centroA(llegada);
        } else if (p) {
          targetY = ejeParada(p);
        } else {
          targetY = r.top - cero + r.height / 2;
        }

        return { scrollStop, targetY };
      });

      for (let i = 1; i < puntos.length; i++) {
        if (puntos[i].scrollStop <= puntos[i - 1].scrollStop) {
          puntos[i].scrollStop = Math.min(maxScroll, puntos[i - 1].scrollStop + 1);
        }
      }

      return { cero, puntos };
    };

    computeStopsRef.current = calcularParadas;

    let cuadro = 0;
    const pintar = () => {
      cuadro = 0;
      const { cero, puntos } = calcularParadas();
      if (!puntos.length) return;

      const sy = window.scrollY;
      let y = puntos[0].targetY;

      if (sy <= puntos[0].scrollStop) {
        y = puntos[0].targetY;
      } else if (sy >= puntos[puntos.length - 1].scrollStop) {
        y = puntos[puntos.length - 1].targetY;
      } else {
        for (let i = 0; i < puntos.length - 1; i++) {
          const a = puntos[i];
          const b = puntos[i + 1];
          if (sy >= a.scrollStop && sy <= b.scrollStop) {
            const span = b.scrollStop - a.scrollStop;
            const t = span > 0 ? (sy - a.scrollStop) / span : 0;
            y = a.targetY + (b.targetY - a.targetY) * t;
            break;
          }
        }
      }

      let closest = 0;
      let bestDist = Infinity;
      for (let i = 0; i < puntos.length; i++) {
        const d = Math.abs(sy - puntos[i].scrollStop);
        if (d < bestDist) {
          bestDist = d;
          closest = i;
        }
      }
      if (closest !== currentIdxRef.current) {
        currentIdxRef.current = closest;
        setCurrentIdx(closest);
      }

      const absY = y + cero;
      const blanca = granas.some((s) => {
        const r = s.getBoundingClientRect();
        return absY >= r.top && absY < r.bottom;
      });
      const enLila =
        !blanca &&
        lilas.some((s) => {
          const r = s.getBoundingClientRect();
          return absY >= r.top && absY < r.bottom;
        });

      let enParada = false;
      paradas.forEach((p) => {
        const r = p.getBoundingClientRect();
        const beforeTop = parseFloat(getComputedStyle(p, "::before").top) || 0;
        const py = r.top - cero + beforeTop;
        const cerca = Math.abs(y - py) < 4;
        if (cerca) enParada = true;
        p.classList.toggle("pasada", py - 2 <= y);
        p.classList.toggle("activa", cerca);
      });

      moneda.style.transform = `translateY(${y}px)`;
      capa.classList.toggle("suelta", y - puntos[0].targetY > 12);
      capa.classList.toggle("blanca", blanca);
      capa.classList.toggle("en-lila", enLila);
      capa.classList.toggle("en-parada", enParada);
    };

    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(pintar);
    };

    raiz.classList.add("viva");
    setReady(true);
    pintar();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    // El alto también cambia al abrir una pregunta, al cambiar de idioma o al cargar la letra.
    const tamano = new ResizeObserver(pedir);
    tamano.observe(raiz);

    return () => {
      cancelAnimationFrame(cuadro);
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      tamano.disconnect();
      computeStopsRef.current = null;
    };
  }, []);

  const scrollToStop = useCallback((index: number) => {
    const compute = computeStopsRef.current;
    if (!compute) return;
    const { puntos } = compute();
    if (!puntos.length) return;
    const clamped = Math.max(0, Math.min(puntos.length - 1, index));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: Math.round(puntos[clamped].scrollStop),
      behavior: reduced ? "auto" : "smooth",
    });
  }, []);

  const labels = SECTION_LABELS[lang];
  const isLast = currentIdx >= totalStops - 1;
  const nextLabel = isLast
    ? es
      ? "Volver al inicio"
      : "Back to top"
    : labels[currentIdx + 1] || (es ? `Sección ${currentIdx + 2}` : `Section ${currentIdx + 2}`);

  return (
    <>
      <div ref={via} className="viajera" aria-hidden="true">
        <div className="centro">
          <i />
        </div>
      </div>

      {ready && (
        <nav
          className="guia-salto no-print"
          data-fin={isLast ? "true" : "false"}
          aria-label={es ? "Navegar por secciones" : "Navigate sections"}
        >
          <button
            type="button"
            className="salto-subir"
            hidden={currentIdx === 0}
            onClick={() => scrollToStop(currentIdx - 1)}
            aria-label={es ? "Ir a la sección anterior" : "Go to previous section"}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              width={18}
              height={18}
              aria-hidden="true"
            >
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>

          <button
            type="button"
            className="salto-sig"
            onClick={() => scrollToStop(isLast ? 0 : currentIdx + 1)}
            aria-label={
              isLast
                ? es
                  ? "Volver al inicio"
                  : "Back to top"
                : es
                ? `Bajar a ${nextLabel}`
                : `Scroll to ${nextLabel}`
            }
          >
            <span className="salto-meta">
              <span className="salto-paso">
                <span className="salto-punto" aria-hidden="true" />
                <span>
                  {currentIdx + 1} / {totalStops}
                </span>
              </span>
              <span className="salto-destino">{nextLabel}</span>
            </span>
            <span className="salto-flecha" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.4}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14M19 12l-7 7-7-7" />
              </svg>
            </span>
          </button>
        </nav>
      )}
    </>
  );
}
