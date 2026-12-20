"use client";

import React, { useEffect, useRef, useState } from "react";
import { useMockVaults, type WalletProviderName } from "@/context/MockVaultContext";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import type { AuthUser, UserRole } from "@/lib/auth";
import TipoDeCuenta, { rolCorto } from "@/components/auth/TipoDeCuenta";
import "@/components/auth/acceso.css";

export type MetodoAcceso = "passkey" | "cartera";

const CARTERAS: WalletProviderName[] = ["Freighter", "LOBSTR", "xBull", "Albedo"];

interface DialogoAccesoProps {
  /** Sin método, el diálogo ofrece la passkey junto a las carteras. */
  metodo?: MetodoAcceso;
  /** Cuenta actual, si la nueva sesión debe conservar su rol y su nombre. */
  cuenta?: AuthUser | null;
  onHecho: (user: AuthUser) => void;
  onCancelar: () => void;
}

/** Entrar con passkey o con una cartera simulada. Cerrarlo descarta el intento: no abre sesión. */
export function DialogoAcceso({ metodo, cuenta, onHecho, onCancelar }: DialogoAccesoProps) {
  const { loginWithPasskey, loginWithWallet } = useAuth();
  const { lang } = useLanguage();
  const es = lang === "es";

  const dialogo = useRef<HTMLDialogElement>(null);
  const intento = useRef<AbortController | null>(null);
  const hecho = useRef<AuthUser | null>(null);
  const [rol, setRol] = useState<UserRole>(cuenta?.role ?? "freelancer");
  const [proveedor, setProveedor] = useState<WalletProviderName>(
    metodo === "cartera" ? "Freighter" : "Passkey"
  );
  const [esperando, setEsperando] = useState(false);
  const [fallo, setFallo] = useState("");

  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal();
    return () => intento.current?.abort();
  }, []);

  const conPasskey = proveedor === "Passkey";
  const opciones = metodo === "cartera" ? CARTERAS : (["Passkey", ...CARTERAS] as WalletProviderName[]);

  const confirmar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (esperando) return;
    const actual = new AbortController();
    intento.current = actual;
    setFallo("");
    setEsperando(true);
    const res = conPasskey
      ? await loginWithPasskey(rol, cuenta?.role === rol ? cuenta.name : undefined, actual.signal)
      : await loginWithWallet(proveedor, rol, undefined, actual.signal);
    if (actual.signal.aborted) return;
    setEsperando(false);
    if (!res.ok || !res.user) {
      const motivo = conPasskey
        ? es
          ? "La passkey se canceló o no está disponible."
          : "The passkey was cancelled or is not available."
        : es
        ? "No pudimos abrir la sesión simulada."
        : "We couldn’t open the simulated session.";
      setFallo(`${motivo} ${es ? "No se inició sesión." : "No session was started."}`);
      return;
    }
    hecho.current = res.user;
    dialogo.current?.close();
  };

  // Única salida: Escape, Cancelar y el acceso correcto pasan por aquí, con el foco ya devuelto.
  const alCerrar = () => {
    if (hecho.current) {
      onHecho(hecho.current);
      return;
    }
    intento.current?.abort();
    onCancelar();
  };

  const titulo = !metodo
    ? es ? "Entrar con passkey o cartera" : "Sign in with passkey or wallet"
    : conPasskey
    ? es ? "Entrar con passkey" : "Sign in with passkey"
    : es ? "Entrar con cartera" : "Sign in with wallet";

  return (
    <dialog ref={dialogo} className="d-acceso" aria-labelledby="t-acceso" onClose={alCerrar}>
      <form noValidate onSubmit={confirmar}>
        <h2 id="t-acceso">{titulo}</h2>
        <p>
          {conPasskey
            ? es
              ? "Tu dispositivo te pedirá confirmar. La sesión es simulada y no crea una cartera."
              : "Your device will ask you to confirm. The session is simulated and no wallet is created."
            : es
            ? "Acceso simulado: no se conecta con una cartera."
            : "Simulated access: it does not connect to a wallet."}
        </p>
        {fallo && <p className="fallo" role="alert">{fallo}</p>}
        {metodo !== "passkey" && (
          <fieldset className="carteras" disabled={esperando}>
            <legend>{metodo ? (es ? "Cartera" : "Wallet") : es ? "Acceso" : "Access"}</legend>
            <div>
              {opciones.map((x) => (
                <label key={x}>
                  <input type="radio" name="cartera" value={x} checked={proveedor === x} onChange={() => setProveedor(x)} />
                  <span>{x}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <TipoDeCuenta lang={lang} valor={rol} onCambio={setRol} disabled={esperando} />
        <div className="mandos">
          <button className="boton" type="submit" aria-busy={esperando}>
            {esperando
              ? es ? "Esperando confirmación…" : "Waiting for confirmation…"
              : conPasskey
              ? es ? "Confirmar passkey" : "Confirm passkey"
              : es ? "Confirmar cartera" : "Confirm wallet"}
          </button>
          <button className="boton segundo" type="button" onClick={() => dialogo.current?.close()}>
            {es ? "Cancelar" : "Cancel"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

/** El mismo diálogo, abierto desde Perfil y seguridad. */
export default function WalletModal() {
  const { walletModalOpen, setWalletModalOpen, pushToast } = useMockVaults();
  const { user } = useAuth();
  const { lang } = useLanguage();
  if (!walletModalOpen) return null;

  return (
    <DialogoAcceso
      cuenta={user}
      onCancelar={() => setWalletModalOpen(false)}
      onHecho={(u) => {
        setWalletModalOpen(false);
        pushToast(mensajeEntrada(u, lang), "success");
      }}
    />
  );
}

export const mensajeEntrada = (u: AuthUser, lang: "es" | "en") =>
  lang === "es"
    ? `Entraste como ${u.name}, ${rolCorto(u.role, lang).toLowerCase()}.`
    : `Signed in as ${u.name}, ${rolCorto(u.role, lang).toLowerCase()}.`;
