"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage, type Lang } from "@/context/LanguageContext";
import { useMockVaults } from "@/context/MockVaultContext";
import { DEMO_ACCOUNTS, ROLE_DEFINITIONS, type AuthUser, type UserRole } from "@/lib/auth";
import { Icono, type IconoNombre } from "@/components/brand/Iconos";
import { DialogoAcceso, mensajeEntrada, type MetodoAcceso } from "@/components/modals/WalletModal";
import TipoDeCuenta, { ICONO_ROL, ROLES, rolCorto } from "./TipoDeCuenta";
import "./acceso.css";

interface AuthScreenProps {
  initialMode: "login" | "register";
}

/** Lo que hace cada cuenta, según los permisos de lib/auth.ts. */
const PUEDE: Record<UserRole, { icono: IconoNombre; es: string; en: string }[]> = {
  freelancer: [
    { icono: "hoja", es: "Registras entregas con huella SHA-256", en: "You log deliveries with a SHA-256 fingerprint" },
    { icono: "reloj", es: "Cobras al vencer el plazo de revisión", en: "You claim payment when the review window ends" },
    { icono: "hitos", es: "Creas acuerdos de cobro", en: "You create agreements to get paid" },
  ],
  client: [
    { icono: "hitos", es: "Creas acuerdos con depósito simulado", en: "You create agreements with a simulated deposit" },
    { icono: "aprueba", es: "Apruebas entregas y liberas cada pago", en: "You approve deliveries and release each payment" },
    { icono: "reparto", es: "Abres disputas y pausas el plazo", en: "You open disputes and pause the window" },
  ],
  arbiter: [
    { icono: "hoja", es: "Revisas las huellas de los casos en disputa", en: "You review the fingerprints of disputed cases" },
    { icono: "reparto", es: "Decides el reparto, del 0 al 100\u00a0%", en: "You decide the split, from 0 to 100%" },
    { icono: "persona", es: "Solo actúas donde eres el árbitro designado", en: "You only act where you are the designated arbiter" },
  ],
};

const ORGANIZACION: Record<UserRole, Record<Lang, string>> = {
  freelancer: { es: "Estudio o especialidad (opcional)", en: "Studio or specialty (optional)" },
  client: { es: "Empresa u organización (opcional)", en: "Company or organization (optional)" },
  arbiter: { es: "Entidad o especialidad (opcional)", en: "Entity or specialty (optional)" },
};

type Campos = "nombre" | "org" | "correo" | "clave" | "otra" | "dir";
const VACIO: Record<Campos, string> = { nombre: "", org: "", correo: "", clave: "", otra: "", dir: "" };

/** Devuelve el error de un campo, o «» si está bien. */
function validar(campo: Campos, v: Record<Campos, string>, registro: boolean, es: boolean): string {
  switch (campo) {
    case "nombre":
      return v.nombre.trim().length < 2 ? (es ? "Escribe tu nombre completo." : "Enter your full name.") : "";
    case "correo":
      if (!v.correo.trim()) return es ? "Escribe tu correo." : "Enter your email.";
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.correo.trim())
        ? ""
        : es ? "Escribe un correo válido, como nombre@correo.com." : "Enter a valid email, like name@mail.com.";
    case "clave":
      if (!registro) return v.clave ? "" : es ? "Escribe tu contraseña." : "Enter your password.";
      return v.clave.length < 8 ? (es ? "Usa 8 caracteres o más." : "Use 8 characters or more.") : "";
    case "otra":
      if (!v.otra) return es ? "Repite la contraseña." : "Repeat the password.";
      return v.otra !== v.clave ? (es ? "Las contraseñas no coinciden." : "The passwords don’t match.") : "";
    case "dir":
      return !v.dir.trim() || /^G[A-Z2-7]{55}$/.test(v.dir.trim())
        ? ""
        : es ? "Empieza por G y tiene 56 caracteres." : "It starts with G and has 56 characters.";
    default:
      return "";
  }
}

interface CampoProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  rotulo: string;
  error?: string;
  ayuda?: string;
  todo?: boolean;
  lang: Lang;
}

function Campo({ id, rotulo, error, ayuda, todo, lang, type, ...resto }: CampoProps) {
  const [visible, setVisible] = useState(false);
  const es = lang === "es";
  const secreto = type === "password";
  const accion = visible ? (es ? "Ocultar" : "Hide") : es ? "Mostrar" : "Show";
  const descrito = [ayuda && `${id}-a`, error && `${id}-e`].filter(Boolean).join(" ");
  const entrada = (
    <input
      {...resto}
      id={id}
      type={secreto && visible ? "text" : type}
      aria-invalid={error ? true : undefined}
      aria-describedby={descrito || undefined}
    />
  );
  return (
    <div className={todo ? "campo todo" : "campo"}>
      <label htmlFor={id}>{rotulo}</label>
      {secreto ? (
        <div className="con-ver">
          {entrada}
          <button
            type="button"
            className="ver"
            aria-label={`${accion}: ${rotulo}`}
            aria-pressed={visible}
            title={accion}
            onClick={() => setVisible((x) => !x)}
          >
            <Icono nombre={visible ? "ojoOculto" : "ojo"} size={26} />
          </button>
        </div>
      ) : (
        entrada
      )}
      {error && <p className="error" id={`${id}-e`}>{error}</p>}
      {ayuda && <p className="ayuda" id={`${id}-a`}>{ayuda}</p>}
    </div>
  );
}

function Permisos({ rol, titulo, lang }: { rol: UserRole; titulo: string; lang: Lang }) {
  return (
    <>
      <h2>{titulo}</h2>
      <ul className="puede">
        {PUEDE[rol].map((p) => (
          <li key={p.es}>
            <Icono nombre={p.icono} />
            <span>{p[lang]}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function AuthScreen({ initialMode }: AuthScreenProps) {
  const registro = initialMode === "register";
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const cambiando = searchParams.get("cambiar") === "1";

  const { user, loginWithEmail, registerAccount, loginDemoRole, logout } = useAuth();
  const { lang } = useLanguage();
  const { pushToast } = useMockVaults();
  const es = lang === "es";

  const [rol, setRol] = useState<UserRole>("freelancer");
  const [valores, setValores] = useState(VACIO);
  const [errores, setErrores] = useState<Partial<Record<Campos, string>>>({});
  const [fallo, setFallo] = useState<{ texto: string; enlace?: boolean } | null>(null);
  const [metodo, setMetodo] = useState<MetodoAcceso | null>(null);
  // Qué control está esperando. Tras entrar no se suelta: la pantalla ya se va.
  const [ocupado, setOcupado] = useState<string | null>(null);
  const enCurso = useRef(false);

  const formulario = useRef<HTMLFormElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const enfocarTitulo = useRef(false);

  // Salir de la pantalla a mitad de un intento no arrastra a la persona a otra.
  const montada = useRef(true);
  useEffect(() => {
    montada.current = true;
    return () => {
      montada.current = false;
    };
  }, []);

  // Con la sesión abierta se ve la cuenta, salvo que se quiera cambiar o se esté entrando.
  const cuenta = user && !cambiando && !ocupado && !metodo ? user : null;
  const hayCuenta = Boolean(cuenta);
  useEffect(() => {
    if (!enfocarTitulo.current) return;
    enfocarTitulo.current = false;
    titulo.current?.focus();
  }, [hayCuenta]);

  // Solo rutas internas, nunca de vuelta al acceso.
  const safeNext =
    nextPath &&
    /^\/(?![/\\])/.test(nextPath) &&
    !nextPath.startsWith("/login") &&
    !nextPath.startsWith("/register")
      ? nextPath
      : null;

  const enlaceA = (ruta: string, cambiar: boolean) => {
    const q = new URLSearchParams();
    if (safeNext) q.set("next", safeNext);
    if (cambiar) q.set("cambiar", "1");
    return q.size ? `${ruta}?${q}` : ruta;
  };

  const navigateAfterAuth = (role: UserRole) => {
    if (role === "arbiter") {
      router.push(safeNext === "/arbiter" || safeNext?.startsWith("/vaults/") ? safeNext : "/arbiter");
      return;
    }
    if (safeNext && safeNext !== "/arbiter") {
      router.push(safeNext);
      return;
    }
    router.push("/dashboard");
  };

  const entrar = (u: AuthUser) => {
    pushToast(mensajeEntrada(u, lang), "success");
    navigateAfterAuth(u.role);
  };

  /** Un intento a la vez. Devuelve el resultado solo si la pantalla sigue abierta. */
  const intentar = async (control: string, hacer: () => ReturnType<typeof loginDemoRole>) => {
    if (enCurso.current) return null;
    enCurso.current = true;
    setFallo(null);
    setOcupado(control);
    const res = await hacer();
    if (!montada.current) return null;
    if (res.ok && res.user) {
      entrar(res.user);
      return null;
    }
    enCurso.current = false;
    setOcupado(null);
    return res;
  };

  const falloGeneral = () =>
    setFallo({
      texto: es
        ? "No pudimos completar el acceso. Lo que escribiste sigue aquí: intenta otra vez."
        : "We couldn’t complete the access. What you typed is still here: try again.",
    });

  const enfocar = (campo: Campos) =>
    formulario.current?.querySelector<HTMLInputElement>(`[name="${campo}"]`)?.focus();

  const revisarTodo = (campos: Campos[]) => {
    const nuevos: Partial<Record<Campos, string>> = {};
    for (const c of campos) nuevos[c] = validar(c, valores, registro, es);
    setErrores(nuevos);
    const malo = campos.find((c) => nuevos[c]);
    if (malo) enfocar(malo);
    return !malo;
  };

  const enviarEntrada = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enCurso.current || !revisarTodo(["correo", "clave"])) return;
    const res = await intentar("formulario", () => loginWithEmail(valores.correo, valores.clave));
    if (!res) return;
    if (res.campo === "correo") {
      setFallo({
        texto: es
          ? "No encontramos una cuenta con ese correo. Usa una de prueba o crea una nueva."
          : "We couldn’t find an account with that email. Use a test account or create one.",
        enlace: true,
      });
      enfocar("correo");
    } else if (res.campo === "clave") {
      setErrores({ clave: es ? "Contraseña incorrecta. Revísala e intenta otra vez." : "Wrong password. Check it and try again." });
      enfocar("clave");
    } else falloGeneral();
  };

  const enviarRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enCurso.current || !revisarTodo(["nombre", "correo", "clave", "otra", "dir"])) return;
    const res = await intentar("formulario", () =>
      registerAccount({
        name: valores.nombre,
        org: valores.org,
        email: valores.correo,
        password: valores.clave,
        role: rol,
        stellarAddress: valores.dir.trim() || undefined,
      })
    );
    if (!res) return;
    if (res.campo === "correo") {
      setFallo({
        texto: es ? "Ya existe una cuenta con ese correo." : "An account with that email already exists.",
        enlace: true,
      });
      enfocar("correo");
    } else falloGeneral();
  };

  const entrarDePrueba = async (r: UserRole) => {
    if (await intentar(r, () => loginDemoRole(r))) falloGeneral();
  };

  const campo = (nombre: Campos) => ({
    id: `acceso-${nombre}`,
    name: nombre,
    lang,
    value: valores[nombre],
    error: errores[nombre],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
      const v = { ...valores, [nombre]: e.target.value };
      setValores(v);
      // El error se corrige mientras se escribe; uno nuevo espera a salir del campo.
      setErrores((x) => ({
        ...x,
        ...(x[nombre] && { [nombre]: validar(nombre, v, registro, es) }),
        ...(nombre === "clave" && v.otra && { otra: validar("otra", v, registro, es) }),
      }));
    },
    onBlur: () => {
      if (valores[nombre]) setErrores((x) => ({ ...x, [nombre]: validar(nombre, valores, registro, es) }));
    },
  });

  const cambiarVista = (cambiar: boolean) => {
    enfocarTitulo.current = true;
    setFallo(null);
    router.replace(enlaceA(pathname, cambiar), { scroll: false });
  };

  const abrirDialogo = (m: MetodoAcceso) => {
    if (enCurso.current) return;
    setFallo(null);
    setMetodo(m);
  };

  const cancelarDialogo = () => {
    const que =
      metodo === "passkey"
        ? es ? "Cancelaste la passkey." : "You cancelled the passkey."
        : es ? "Cancelaste el acceso con cartera." : "You cancelled the wallet access.";
    const estado = user
      ? es ? `Sigues con la sesión de ${user.name}.` : `You are still signed in as ${user.name}.`
      : es ? "No se inició sesión." : "No session was started.";
    setMetodo(null);
    setFallo({ texto: `${que} ${estado}` });
  };

  const avisoFallo = fallo && (
    <p className="fallo" role="alert">
      {fallo.texto}
      {fallo.enlace && (
        <>
          {" "}
          <Link href={enlaceA(registro ? "/login" : "/register", Boolean(user))}>
            {registro ? (es ? "Iniciar sesión" : "Sign in") : es ? "Crear cuenta" : "Create account"}
          </Link>
        </>
      )}
    </p>
  );

  const sigueSesion = user && cambiando && !ocupado && (
    <p className="sigue-sesion">
      {es ? `Sigues como ${user.name} hasta que entres con otra cuenta.` : `You stay signed in as ${user.name} until you use another account.`}{" "}
      <button className="enlace" type="button" onClick={() => cambiarVista(false)}>
        {es ? "Volver a mi cuenta" : "Back to my account"}
      </button>
    </p>
  );

  if (cuenta) {
    const def = ROLE_DEFINITIONS[cuenta.role];
    const dir = cuenta.stellarAddress;
    const filas = [
      [es ? "Nombre" : "Name", cuenta.name],
      [es ? "Tipo de cuenta" : "Account type", es ? def.labelEs : def.labelEn],
      [es ? "Organización" : "Organization", cuenta.org],
      [es ? "Correo" : "Email", cuenta.email],
      [
        es ? "Acceso" : "Access",
        cuenta.authMethod === "password"
          ? es ? "Correo" : "Email"
          : `${cuenta.walletProvider ?? (es ? "Cartera" : "Wallet")} (${es ? "simulado" : "simulated"})`,
      ],
      [es ? "Identificador de prueba" : "Test identifier", `${dir.slice(0, dir.startsWith("SIM-") ? 18 : 6)}…${dir.slice(-6)}`],
    ];
    return (
      <div className="acceso">
        <div className="lado">
          <h1 ref={titulo} tabIndex={-1}>{es ? "Tu cuenta" : "Your account"}</h1>
          <p className="simulado">{es ? "Sesión simulada en este navegador." : "Simulated session in this browser."}</p>
          <dl className="ficha">
            {filas.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mandos">
            <Link className="boton" href={def.homeRoute}>
              {cuenta.role === "arbiter"
                ? es ? "Ir a la mesa arbitral" : "Go to the arbiter desk"
                : es ? "Ir a mis acuerdos" : "Go to my agreements"}
            </Link>
            <button className="boton segundo" type="button" onClick={() => cambiarVista(true)}>
              {es ? "Cambiar de cuenta" : "Switch account"}
            </button>
            <button
              className="boton segundo"
              type="button"
              onClick={() => {
                enfocarTitulo.current = true;
                logout();
              }}
            >
              {es ? "Salir" : "Sign out"}
            </button>
          </div>
        </div>
        <aside className="lado" aria-label={es ? "Permisos de la cuenta" : "Account permissions"}>
          <div>
            <Permisos rol={cuenta.role} titulo={es ? "Qué puedes hacer" : "What you can do"} lang={lang} />
          </div>
        </aside>
      </div>
    );
  }

  if (registro) {
    return (
      <div className="acceso registro">
        <div className="lado">
          <h1 ref={titulo} tabIndex={-1}>{es ? "Crear cuenta" : "Create account"}</h1>
          <p className="simulado">
            {es
              ? "Simulación en este navegador. No uses una contraseña real."
              : "Simulation in this browser. Don’t use a real password."}
          </p>
          {sigueSesion}
          {avisoFallo}
          <form ref={formulario} noValidate onSubmit={enviarRegistro}>
            <TipoDeCuenta lang={lang} valor={rol} onCambio={setRol} disabled={Boolean(ocupado)} />
            <div className="campos">
              <Campo {...campo("nombre")} rotulo={es ? "Nombre completo" : "Full name"} maxLength={60} autoComplete="name" />
              <Campo {...campo("org")} rotulo={ORGANIZACION[rol][lang]} maxLength={60} autoComplete="organization" />
              <Campo {...campo("correo")} todo rotulo={es ? "Correo electrónico" : "Email address"} type="email" maxLength={80} autoComplete="email" />
              <Campo {...campo("clave")} rotulo={es ? "Contraseña (mín. 8 caracteres)" : "Password (min. 8 characters)"} type="password" autoComplete="new-password" />
              <Campo {...campo("otra")} rotulo={es ? "Confirmar contraseña" : "Confirm password"} type="password" autoComplete="new-password" />
              <Campo
                {...campo("dir")}
                todo
                rotulo={es ? "Cuenta de Stellar (opcional)" : "Stellar account (optional)"}
                ayuda={es ? "Si la dejas vacía, usamos un identificador simulado." : "If you leave it empty, we use a simulated identifier."}
                maxLength={60}
                autoComplete="off"
                spellCheck={false}
                placeholder="G…"
              />
            </div>
            <button className="boton" type="submit" aria-busy={ocupado === "formulario"}>
              {ocupado === "formulario"
                ? es ? "Creando la cuenta…" : "Creating the account…"
                : es
                ? `Crear cuenta de ${rolCorto(rol, lang).toLowerCase()}`
                : `Create ${rolCorto(rol, lang).toLowerCase()} account`}
            </button>
          </form>
          <p className="cambio">
            {es ? "¿Ya tienes cuenta?" : "Already have an account?"}{" "}
            <Link href={enlaceA("/login", Boolean(user))}>{es ? "Iniciar sesión" : "Sign in"}</Link>
          </p>
        </div>
        <aside className="lado" aria-label={es ? "Permisos de la cuenta" : "Account permissions"}>
          <div aria-live="polite">
            <Permisos rol={rol} titulo={es ? ROLE_DEFINITIONS[rol].labelEs : ROLE_DEFINITIONS[rol].labelEn} lang={lang} />
          </div>
        </aside>
      </div>
    );
  }

  const pedido = !safeNext || user
    ? null
    : safeNext.startsWith("/vaults/new")
    ? es ? "Entra para crear un acuerdo." : "Sign in to create an agreement."
    : safeNext.startsWith("/arbiter")
    ? es ? "Entra como árbitro para ver la mesa arbitral." : "Sign in as an arbiter to see the arbiter desk."
    : /^\/(dashboard|vaults)/.test(safeNext)
    ? es ? "Entra para ver los acuerdos." : "Sign in to see the agreements."
    : es ? "Entra para continuar." : "Sign in to continue.";

  return (
    <>
    <div className="acceso">
      <div className="lado">
        <h1 ref={titulo} tabIndex={-1}>{es ? "Iniciar sesión" : "Sign in"}</h1>
        <p className="simulado">
          {es ? "Simulación local. No uses una contraseña real." : "Local simulation. Don’t use a real password."}
        </p>
        {sigueSesion}
        {pedido && <p className="pedido">{pedido}</p>}
        {avisoFallo}
        <form ref={formulario} noValidate onSubmit={enviarEntrada}>
          <Campo {...campo("correo")} rotulo={es ? "Correo electrónico" : "Email address"} type="email" autoComplete="email" />
          <Campo {...campo("clave")} rotulo={es ? "Contraseña" : "Password"} type="password" autoComplete="current-password" />
          <button className="boton" type="submit" aria-busy={ocupado === "formulario"}>
            {ocupado === "formulario" ? (es ? "Entrando…" : "Signing in…") : es ? "Entrar con correo" : "Sign in with email"}
          </button>
        </form>
        <div className="otros">
          <button className="boton segundo" type="button" onClick={() => abrirDialogo("passkey")}>
            <Icono nombre="llave" />
            Passkey
          </button>
          <button className="boton segundo" type="button" onClick={() => abrirDialogo("cartera")}>
            <Icono nombre="cartera" />
            {es ? "Cartera" : "Wallet"}
          </button>
        </div>
        <p className="cambio">
          {es ? "¿No tienes cuenta?" : "Don’t have an account?"}{" "}
          <Link href={enlaceA("/register", Boolean(user))}>{es ? "Crear cuenta" : "Create account"}</Link>
        </p>
      </div>
      <aside className="lado" aria-label={es ? "Cuentas de prueba" : "Test accounts"}>
        <div>
          <h2>{es ? "Cuentas de prueba" : "Test accounts"}</h2>
          <ul className="cuentas">
            {ROLES.map((r) => (
              <li key={r}>
                <button type="button" aria-busy={ocupado === r} onClick={() => entrarDePrueba(r)}>
                  <Icono nombre={ICONO_ROL[r]} />
                  <span>
                    <b>{DEMO_ACCOUNTS[r].user.name}</b>
                    <small>{rolCorto(r, lang)}</small>
                    <small>{DEMO_ACCOUNTS[r].email}</small>
                  </span>
                  <i>{ocupado === r ? (es ? "Entrando…" : "Signing in…") : es ? "Entrar" : "Sign in"}</i>
                </button>
              </li>
            ))}
          </ul>
          <p className="pista-clave">
            {es ? "Contraseña de las tres:" : "Password for all three:"} <b>{DEMO_ACCOUNTS.freelancer.demoPasswordHint}</b>
          </p>
        </div>
      </aside>
    </div>
    {metodo && (
      <DialogoAcceso
        metodo={metodo}
        onCancelar={cancelarDialogo}
        onHecho={(u) => {
          enCurso.current = true;
          setOcupado("dialogo");
          setMetodo(null);
          entrar(u);
        }}
      />
    )}
    </>
  );
}
