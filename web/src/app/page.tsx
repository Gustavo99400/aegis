"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { useMockVaults } from "@/context/MockVaultContext";
import { Icono, Pinza, PINZA_D } from "@/components/brand/Iconos";
import Flujo from "@/components/portada/Flujo";
import Hilo from "@/components/portada/Hilo";
import Simulador, { cifra } from "@/components/portada/Simulador";
import { TEXTOS, type Punto } from "@/components/portada/textos";
import "./portada.css";

const EJEMPLO = "/vaults/VLT-204";

/** La A donde nace y muere el hilo. Su moneda solo se ve sin JavaScript: después la lleva Hilo. */
function LaA({ llega = false }: { llega?: boolean }) {
  return (
    <svg className={llega ? "la-a llega" : "la-a"} viewBox="0.5 3 31 26" aria-hidden="true">
      <path d={PINZA_D} />
      <circle cx="16" cy="20.5" r="5.6" />
    </svg>
  );
}

function Puntos({ lista, clase }: { lista: Punto[]; clase?: string }) {
  return (
    <ul className={clase}>
      {lista.map((x) => (
        <li key={x.titulo}>
          <Icono nombre={x.icono} />
          <div>
            <h3>{x.titulo}</h3>
            <p>{x.texto}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Portada de la marca. Textos en components/portada/textos.ts; reglas en /DESIGN.md. */
export default function LandingPage() {
  const { lang } = useLanguage();
  const { pushToast } = useMockVaults();
  const t = TEXTOS[lang];
  const mensaje = useRef<HTMLDivElement>(null);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(t.mensaje.join("\n\n"));
      pushToast(t.copiado, "success");
    } catch {
      if (mensaje.current) getSelection()?.selectAllChildren(mensaje.current);
      pushToast(t.noCopiado, "warning");
    }
  };

  return (
    <div className="portada" id="portada">
      <Hilo />

      <section className="hero tramo primero lila nace">
        <div className="centro">
          <div className="cuerpo">
            <LaA />
            <div className="dicho">
              <h1>{t.h1}</h1>
              <p>{t.entrada}</p>
              <div className="acciones">
                <Link className="boton" href="/vaults/new">{t.crear}</Link>
                <a className="boton segundo" href="#como-funciona">{t.comoFunciona}</a>
              </div>
              <ul className="claves">
                {(["hitos", "reloj", "aprueba"] as const).map((icono, i) => (
                  <li key={icono}>
                    <Icono nombre={icono} />
                    <p>{t.claves[i]}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div className="muestra">
              <h2>{t.ejemplo}</h2>
              <p className="cifra">{cifra(1500, lang)} <small>USDC</small></p>
              <p>{t.depositado}</p>
              <ol>
                {t.hitos.map(([nombre, estado], i) => (
                  <li key={nombre}>
                    <Pinza moneda={i === 0 ? "fuera" : "dentro"} />
                    <b>{nombre}</b>
                    <b>{cifra([500, 700, 300][i], lang)}</b>
                    <small>{estado}</small>
                  </li>
                ))}
              </ol>
              <Link href={EJEMPLO}>{t.verAcuerdo}</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="deuda tramo">
        <div className="centro">
          <div className="parada"><h2>{t.deuda}</h2></div>
          <div className="vias">
            <div className="via">
              <h3>{t.sin.titulo}</h3>
              <svg viewBox="0 0 480 190" aria-hidden="true">
                <path className="l" d="M0 189H480" />
                <path className="b" d="M66 60H84L54 188H36ZM98 60H116L86 188H68ZM130 60H148L118 188H100Z" />
                <path className="g" d="M160 162H362" />
                <circle className="g" cx="400" cy="162" r="25" />
              </svg>
              <ol>{t.sin.pasos.map((p) => <li key={p}>{p}</li>)}</ol>
              <p>{t.sin.texto}</p>
            </div>
            <div className="via">
              <h3>{t.con.titulo}</h3>
              <svg viewBox="0 0 480 190" aria-hidden="true">
                <path className="l" d="M0 189H480" />
                <path className="b" d="M52 62H76L29 188H5ZM86 62H110L157 188H133Z" />
                <circle className="b" cx="81" cy="147" r="27" />
                <path className="b" d="M226 60H244L214 188H196ZM258 60H276L246 188H228ZM290 60H308L278 188H260Z" />
                <circle className="b" cx="400" cy="161" r="27" />
              </svg>
              <ol>{t.con.pasos.map((p) => <li key={p}>{p}</li>)}</ol>
              <p>{t.con.texto}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="tramo" id="como-funciona">
        <div className="centro">
          <Flujo {...t.flujo} />
          <dl className="finales">
            {t.finales.map((x) => (
              <div key={x.titulo}>
                <Icono nombre={x.icono} />
                <dt>{x.titulo}</dt>
                <dd>{x.texto}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="tramo lila" id="costo">
        <div className="centro">
          <div className="parada"><h2>{t.costo}</h2></div>
          <p className="entrada">{t.costoEntrada}</p>
          <Simulador lang={lang} t={t.simulador} />
        </div>
      </section>

      <section className="tramo" id="para-quien">
        <div className="centro">
          <div className="parada"><h2>{t.para}</h2></div>
          <div className="para">
            <Puntos lista={t.paraLista} />
            <div className="mundo" aria-hidden="true">
              <svg viewBox="0 0 600 400">
                <path className="li" d="M70 399A230 230 0 0 1 530 399Z" />
                <path className="ln" d="M70 399A230 230 0 0 1 530 399M300 169V399M190 399C190 290 235 200 300 169C365 200 410 290 410 399M101 284H499" />
                <g transform="translate(6)">
                  <path className="tz" d="M265 14H289L243.4 139H219.4ZM299 14H323L368.6 139H344.6Z" />
                  <circle className="gr" cx="294" cy="98" r="27" />
                </g>
                <path className="ln" d="M0 399H600" />
                <circle className="tz" cx="76" cy="226" r="20" />
                <path className="tz" d="M62 254H92L46 399H16Z" />
                <path className="tz" d="M76 254H92L134 312L120 322Z" />
                <circle className="tz" cx="524" cy="226" r="20" />
                <path className="tz" d="M508 254H538L584 399H554Z" />
                <path className="tz" d="M508 254H524L480 322L466 312Z" />
              </svg>
              <div><span>{t.tuCliente}</span><span>{t.tu}</span></div>
            </div>
          </div>
          <p className="limite"><b>{t.limite[0]}</b> {t.limite[1]}</p>
        </div>
      </section>

      <section className="tramo lila" id="tu-cliente">
        <div className="centro">
          <div className="parada"><h2>{t.cliente}</h2></div>
          <p className="entrada">{t.clienteEntrada}</p>
          <div className="trato">
            <div className="carta">
              <h3>{t.carta}</h3>
              <div ref={mensaje}>{t.mensaje.map((p) => <p key={p}>{p}</p>)}</div>
              <button className="boton" type="button" onClick={copiar}>{t.copiar}</button>
            </div>
            <Puntos lista={t.gana} clase="gana" />
          </div>
        </div>
      </section>

      <section className="tramo" id="preguntas">
        <div className="centro">
          <div className="faq">
            <div>
              <div className="parada"><h2>{t.faq}</h2></div>
              <Link className="enlace-x" href={EJEMPLO}>{t.verAcuerdo}</Link>
              <svg className="gran" viewBox="18 2 224 218" aria-hidden="true">
                <path className="li" d="M20 4H240V168H132L92 216V168H20Z" />
                <path className="gz" d="M20.5 4.5H239.5V168H132L92 214V168H20.5Z" />
                <path className="tz" d="M106 34H124L86 138H68ZM136 34H154L192 138H174Z" />
                <circle className="gr" cx="130" cy="104" r="22" />
              </svg>
            </div>
            <div>
              {t.preguntas.map(([pregunta, respuesta]) => (
                <details key={pregunta}>
                  <summary>
                    {pregunta}
                    <Pinza><circle cx="16" cy="20.5" r="4.8" /></Pinza>
                  </summary>
                  <p>{respuesta}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="cierre tramo muere">
        <div className="centro">
          <div className="cuerpo">
            <LaA llega />
            <h2>{t.cierre}</h2>
            <div className="acciones">
              <Link className="boton claro" href="/vaults/new">{t.crear}</Link>
            </div>
            <ul className="lleva" aria-label={t.necesitas}>
              {t.lleva.map((x) => (
                <li key={x.titulo}>
                  <Icono nombre={x.icono} />
                  <h3>{x.titulo}</h3>
                  <p>{x.texto}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
