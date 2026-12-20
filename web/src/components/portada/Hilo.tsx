"use client";

import { useEffect, useRef } from "react";

/**
 * El hilo: la moneda va de la A de arriba a la A de abajo según lo que has bajado.
 * Escribe directo en el DOM porque corre en cada desplazamiento.
 */
export default function Hilo() {
  const via = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const capa = via.current;
    const raiz = capa?.closest<HTMLElement>(".portada");
    const moneda = capa?.querySelector("i");
    const inicio = raiz?.querySelector(".la-a");
    const llegada = raiz?.querySelector(".la-a.llega");
    if (!capa || !raiz || !moneda || !inicio || !llegada) return;

    const paradas = Array.from(raiz.querySelectorAll(".parada"));
    const granas = Array.from(raiz.querySelectorAll(".deuda,.cierre"));
    let cuadro = 0;

    const pintar = () => {
      cuadro = 0;
      const cero = capa.getBoundingClientRect().top;
      const centro = (a: Element) => {
        const r = a.getBoundingClientRect();
        return r.top - cero + r.width * 0.5645;
      };
      const eje = (p: Element) =>
        p.getBoundingClientRect().top - cero + parseFloat(getComputedStyle(p, "::before").top);
      const ini = centro(inicio);
      const fin = centro(llegada);
      const max = Math.min(
        document.documentElement.scrollHeight - innerHeight,
        fin + cero + scrollY - innerHeight * 0.45
      );
      const avance = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      const y = ini + (fin - ini) * avance;
      const blanca = granas.some((s) => {
        const r = s.getBoundingClientRect();
        return y + cero >= r.top && y + cero < r.bottom;
      });
      const pasadas = paradas.map((p) => eje(p) - 2 <= y);

      moneda.style.transform = `translateY(${y}px)`;
      capa.classList.toggle("suelta", y - ini > 12);
      capa.classList.toggle("blanca", blanca);
      paradas.forEach((p, i) => p.classList.toggle("pasada", pasadas[i]));
    };
    const pedir = () => {
      if (!cuadro) cuadro = requestAnimationFrame(pintar);
    };

    raiz.classList.add("viva");
    pintar();
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    // El alto también cambia al abrir una pregunta, al cambiar de idioma o al cargar la letra.
    const tamano = new ResizeObserver(pedir);
    tamano.observe(raiz);
    return () => {
      cancelAnimationFrame(cuadro);
      removeEventListener("scroll", pedir);
      removeEventListener("resize", pedir);
      tamano.disconnect();
    };
  }, []);

  return (
    <div ref={via} className="viajera" aria-hidden="true">
      <div className="centro">
        <i />
      </div>
    </div>
  );
}
