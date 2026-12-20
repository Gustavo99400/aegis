import React from "react";
import { Icono, type IconoNombre } from "@/components/brand/Iconos";
import type { Lang } from "@/context/LanguageContext";
import { ROLE_DEFINITIONS, type UserRole } from "@/lib/auth";

export const ROLES: UserRole[] = ["freelancer", "client", "arbiter"];

export const ICONO_ROL: Record<UserRole, IconoNombre> = {
  freelancer: "persona",
  client: "equipo",
  arbiter: "reparto",
};

export const rolCorto = (rol: UserRole, lang: Lang) =>
  lang === "es" ? ROLE_DEFINITIONS[rol].shortEs : ROLE_DEFINITIONS[rol].shortEn;

interface TipoDeCuentaProps {
  lang: Lang;
  valor: UserRole;
  onCambio: (rol: UserRole) => void;
  disabled?: boolean;
}

/** Elige el rol de la cuenta que se va a abrir. Con la sesión abierta, el rol sale de ella. */
export default function TipoDeCuenta({ lang, valor, onCambio, disabled }: TipoDeCuentaProps) {
  return (
    <fieldset className="roles" disabled={disabled}>
      <legend>{lang === "es" ? "Tipo de cuenta" : "Account type"}</legend>
      <div>
        {ROLES.map((rol) => (
          <label key={rol}>
            <input type="radio" name="rol" value={rol} checked={valor === rol} onChange={() => onCambio(rol)} />
            <span>
              <Icono nombre={ICONO_ROL[rol]} />
              {rolCorto(rol, lang)}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
