"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Lang = "es" | "en";

export const DICTIONARY = {
  es: {
    common: {
      brandName: "AEGIS",
      protocolTag: "PAGOS POR HITOS EN STELLAR TESTNET · TARIFA PROPUESTA 0,5%",
      promise: "Acuerdos de pago por entregas con evidencia verificable en Stellar",
      connectWallet: "Entrar a mi cuenta",
      walletConnected: "Cuenta activa",
      disconnect: "Cerrar sesión",
      createVault: "Crear mi primer acuerdo",
      newVault: "Nuevo acuerdo",
      viewOnChain: "Ver certificado digital",
      hideOnChain: "Ocultar certificado",
      copy: "Copiar",
      copied: "Copiado",
      cancel: "Cancelar",
      back: "Atrás",
      continue: "Continuar",
      close: "Cerrar",
      retry: "Reintentar",
      freelancerRole: "Voy a cobrar",
      clientRole: "Voy a pagar",
      hashExplain: "Código único de autenticidad de tu archivo",
      fileNeverLeaves: "Tu archivo nunca se sube a internet; todo ocurre en tu dispositivo",
      smartContractProtected:
        "Fondos resguardados en bóveda Soroban bajo las reglas acordadas (aparte de tarifas de red y conversión externa)",
      offlineBanner:
        "Sin conexión a internet. Tu dinero sigue seguro en la bóveda; vuelve a conectarte para actualizar.",
      disconnectedBanner:
        "Inicia sesión con tu huella, rostro o billetera para aprobar entregas y mover fondos.",
      guideBtn: "Guía paso a paso",
    },
    nav: {
      landing: "Inicio",
      dashboard: "Mis acuerdos",
      create: "Crear acuerdo",
      verify: "Verificar archivo",
      history: "Recibos",
      testnet: "Testnet",
      settings: "Ajustes",
      designSystem: "Sistema visual",
      dark: "Oscuro",
      light: "Claro",
    },
    status: {
      pending: "Por iniciar",
      in_vault: "Dinero resguardado",
      in_progress: "En trabajo",
      proof_anchored: "Entrega registrada",
      in_review: "Esperando revisión",
      released: "Pagado",
      disputed: "En conversación",
    },
    landing: {
      heroEyebrow: "VERIFICADO EN STELLAR TESTNET · TARIFA PROPUESTA 0,5%",
      heroTitle: "Pagos protegidos por hitos con evidencia verificable en Stellar",
      heroSubtitle:
        "El cliente deposita el monto acordado en una bóveda Soroban antes de empezar. El profesional registra la huella local de cada archivo sin subirlo, y el pago se libera al aprobarse o mediante transacción tras vencer el plazo acordado.",
      ctaPrimary: "Crear mi primer acuerdo",
      ctaSecondary: "Abrir guía paso a paso",
      settlementTicker: "4,85 s observados en Testnet (sujeto a red)",
      ringCaption: "Anillo de Bóveda · Cada parte del círculo es una entrega de tu proyecto",
      problemsTitle: "¿Por qué cuesta tanto confiar al trabajar a distancia?",
      problemsSubtitle:
        "Cobrar o contratar en otro país no debería quitarte casi el 10% de tu dinero ni dejarte sin respaldo.",
      problems: [
        {
          stat: "5%–10%",
          title: "Altas tarifas en intermediarios tradicionales",
          desc: "En escenarios frecuentes de plataformas freelance (entre 5% y 10% según plan y método de retiro), gran parte del ingreso se pierde en comisiones.",
        },
        {
          stat: "Silencio",
          title: "Incertidumbre tras entregar el trabajo",
          desc: "Entregas tu avance y la aprobación tarda días o semanas. Un plazo acordado te permite solicitar la liberación en cadena si no hay respuesta.",
        },
        {
          stat: "Evidencia",
          title: "Desacuerdos sin registro verificable",
          desc: "Sin una huella fechada del archivo entregado, cuesta comprobar exactamente qué documento se entregó y en qué momento.",
        },
      ],
      stepsTitle: "Así funciona una bóveda en 4 pasos claros",
      steps: [
        {
          num: "01",
          title: "Acuerdo y depósito en bóveda",
          desc: "Antes de iniciar, el cliente deposita el monto acordado en activos digitales sobre Stellar, dividido en entregas claras.",
        },
        {
          num: "02",
          title: "Registro de huella local del archivo",
          desc: "Tu dispositivo calcula la huella SHA-256 sin subir el documento. Esto acredita coincidencia exacta del archivo y fecha (no evalúa calidad subjetiva).",
        },
        {
          num: "03",
          title: "Aprobación o liberación tras vencimiento",
          desc: "El cliente aprueba en un clic. Si vence el plazo sin respuesta ni disputa, la cuenta del profesional (o un relayer autorizado) envía la transacción para liberar el pago.",
        },
        {
          num: "04",
          title: "Liquidación en cadena y recibo verificable",
          desc: "El activo digital llega directo a tu cuenta con tarifa propuesta de 0,5% (aparte de la tarifa mínima de red Stellar y conversión bancaria externa).",
        },
      ],
      comparatorTitle: "Compara tarifas en un escenario concreto",
      comparatorSub:
        "Ajusta el monto y la tarifa de referencia (5%, 8% o 10% según plataforma tradicional) frente a la tarifa propuesta de Aegis (0,5%, sin incluir tarifa de red ni retiro bancario):",
      projectAmount: "Monto del proyecto",
      traditionalPlatform: "Escenario de referencia externo",
      aegisVault: "Tarifa propuesta Aegis (0,5%)",
      youKeepExtra: "Diferencia estimada",
      proofDemoTitle: "Huella local: qué acredita exactamente",
      proofDemoSub:
        "El archivo se procesa en tu dispositivo sin enviarse a internet. Cualquier verificador puede comprobar si otro archivo coincide exactamente con la huella registrada (acredita coincidencia e integridad, no calidad del trabajo).",
      trySampleFile: "Probar con un archivo de ejemplo",
      autoPayTitle: "Plazo de revisión con iniciador identificable",
      autoPaySub:
        "Al registrar una entrega inicia el plazo acordado. Si vence sin respuesta ni disputa, la cuenta del profesional (o un servicio relayer autorizado) envía la transacción claim_auto_release y el contrato verifica el reloj del ledger antes de pagar.",
      useCasesTitle: "Hecho para personas reales en Latinoamérica y todo el mundo",
      useCases: [
        {
          role: "Profesionales independientes",
          title: "Trabaja sabiendo que tu pago ya está reservado",
          desc: "Diseñadores, programadores, editores y consultores cobran cada avance puntual sin rogar por transferencias.",
        },
        {
          role: "Estudios y agencias",
          title: "Proyectos grandes ordenados por etapas",
          desc: "Divide cualquier contrato en 2, 3 o más entregas claras con comprobantes fechados para tu cliente.",
        },
        {
          role: "Clientes y empresas",
          title: "Paga solo cuando recibas lo acordado",
          desc: "Tu dinero no se entrega por adelantado a ciegas: queda resguardado hasta que revises cada avance.",
        },
      ],
      faqTitle: "Dudas comunes explicadas en simple",
      faqs: [
        {
          q: "¿La cotización en moneda local equivale a un retiro bancario directo?",
          a: "No. Las tasas de Reflector en moneda local (BRL, MXN, ARS, EUR en Testnet) son cotizaciones informativas de referencia; la liquidación de Aegis ocurre en activos digitales sobre Stellar y cualquier retiro a banco local depende del proveedor externo que elijas.",
        },
        {
          q: "¿Alguien puede ver o copiar mis archivos cuando registro una entrega?",
          a: "No, nunca. Tu archivo se queda en tu dispositivo: solo creamos un código único de verificación (como una huella dactilar del documento) para dejar constancia.",
        },
        {
          q: "¿Qué pasa si el cliente necesita cambios o no estamos de acuerdo?",
          a: "Antes de que termine el reloj de revisión, cualquiera de los dos puede pausarlo con calma y proponer cómo dividir el pago de forma justa sin peleas ni multas.",
        },
      ],
      finalCtaTitle: "Empieza tu próximo acuerdo con total tranquilidad",
      finalCtaSub:
        "Crea una bóveda en menos de 2 minutos o abre el asistente interactivo para que te lleve de la mano paso a paso.",
    },
  },
  en: {
    common: {
      brandName: "AEGIS",
      protocolTag: "MILESTONE VAULTS ON STELLAR TESTNET · 0.5% PROPOSED FEE",
      promise: "Milestone-protected agreements with verifiable Stellar Testnet proof",
      connectWallet: "Sign in",
      walletConnected: "Account active",
      disconnect: "Sign out",
      createVault: "Create my first agreement",
      newVault: "New agreement",
      viewOnChain: "View digital certificate",
      hideOnChain: "Hide certificate",
      copy: "Copy",
      copied: "Copied",
      cancel: "Cancel",
      back: "Back",
      continue: "Continue",
      close: "Close",
      retry: "Retry",
      freelancerRole: "I'm getting paid",
      clientRole: "I'm paying",
      hashExplain: "Unique authenticity code for your file",
      fileNeverLeaves: "Your file is never uploaded online; everything stays on your device",
      smartContractProtected:
        "Funds safeguarded in a Soroban vault under agreed rules (network & external off-ramp fees separate)",
      offlineBanner:
        "No internet connection. Your money remains safe in the vault; reconnect to update.",
      disconnectedBanner:
        "Sign in with your fingerprint, face, or wallet to approve deliveries and move funds.",
      guideBtn: "Step-by-step guide",
    },
    nav: {
      landing: "Home",
      dashboard: "My agreements",
      create: "New agreement",
      verify: "Verify file",
      history: "Receipts",
      testnet: "Testnet",
      settings: "Settings",
      designSystem: "Visual system",
      dark: "Dark",
      light: "Light",
    },
    status: {
      pending: "Not started",
      in_vault: "Money safeguarded",
      in_progress: "In progress",
      proof_anchored: "Delivery logged",
      in_review: "Awaiting review",
      released: "Paid",
      disputed: "In discussion",
    },
    landing: {
      heroEyebrow: "VERIFIED ON STELLAR TESTNET · 0.5% PROPOSED FEE",
      heroTitle: "Milestone-protected payments with verifiable proof on Stellar",
      heroSubtitle:
        "The client deposits funds into a Soroban vault before work begins. The freelancer logs a local file fingerprint without uploading files, and funds settle upon approval or via transaction after the agreed review deadline.",
      ctaPrimary: "Create my first agreement",
      ctaSecondary: "Open step-by-step guide",
      settlementTicker: "4.85 s observed on Testnet (network-dependent)",
      ringCaption: "Vault Ring · Each section of the circle is one project delivery",
      problemsTitle: "Why remote payments often feel stressful",
      problemsSubtitle:
        "Working across borders shouldn't cost nearly 10% of your earnings or leave you unprotected.",
      problems: [
        {
          stat: "~8%",
          title: "Fees eating your earnings",
          desc: "Traditional middlemen take 5%–10% plus hidden currency conversion markups and slow bank withdrawal charges.",
        },
        {
          stat: "Silence",
          title: "Clients disappearing",
          desc: "You finish and send all your work, then wait weeks for an answer while your payout sits frozen.",
        },
        {
          stat: "Reversals",
          title: "Unfair payment cancellations",
          desc: "Someone downloads your finished work and later reverses the payment claiming nothing was ever delivered.",
        },
      ],
      stepsTitle: "How it works in 4 simple steps",
      steps: [
        {
          num: "01",
          title: "Money is placed in the vault",
          desc: "Before work starts, the client deposits the agreed amount. Everyone knows the funds are ready and reserved.",
        },
        {
          num: "02",
          title: "You log each finished delivery",
          desc: "Select your file to stamp the exact delivery date and time—without anyone downloading or peeking at your document.",
        },
        {
          num: "03",
          title: "Client reviews (or it pays automatically)",
          desc: "The client approves in one click. If the agreed review days pass with no reply, the vault pays you automatically.",
        },
        {
          num: "04",
          title: "Receive your money in 5 seconds",
          desc: "Funds arrive straight to your account in digital dollars with just a 0.5% fee and a downloadable simulated receipt.",
        },
      ],
      comparatorTitle: "Compare fees in a concrete scenario",
      comparatorSub:
        "Adjust the project amount and reference platform rate (5%, 8%, or 10% depending on tier/withdrawal method) against Aegis's proposed 0.5% protocol fee (excluding Stellar network and external off-ramp fees):",
      projectAmount: "Project amount",
      traditionalPlatform: "External reference scenario",
      aegisVault: "Aegis proposed fee (0.5%)",
      youKeepExtra: "Estimated difference",
      proofDemoTitle: "Local file fingerprint: what it proves",
      proofDemoSub:
        "Your file is hashed locally without uploading. Any verifier can confirm byte-for-byte match with the anchored fingerprint (proves file match and timestamp, not subjective work quality).",
      trySampleFile: "Try with an example file",
      autoPayTitle: "Review deadline with an identifiable transaction initiator",
      autoPaySub:
        "Logging a delivery starts the agreed review deadline. Once expired with no reply or dispute, the freelancer's account (or an authorized relayer) submits claim_auto_release and the contract verifies the ledger clock before payout.",
      useCasesTitle: "Made for everyday people and teams worldwide",
      useCases: [
        {
          role: "Independent professionals",
          title: "Work knowing your payout is already reserved",
          desc: "Designers, developers, writers, and consultants get paid on time without chasing transfers.",
        },
        {
          role: "Studios & agencies",
          title: "Large projects organized into clear stages",
          desc: "Break any project into 2, 3, or more clear deliveries with dated proof your client can trust.",
        },
        {
          role: "Clients & businesses",
          title: "Only pay as real progress is delivered",
          desc: "Never wire money blindly upfront—your funds stay safeguarded until you review each stage.",
        },
      ],
      faqTitle: "Common questions in plain words",
      faqs: [
        {
          q: "Do I need technical or financial knowledge to use Aegis?",
          a: "Not at all. Everything is shown in dollars and your local currency, you sign in with your fingerprint or face, and our built-in assistant guides every step.",
        },
        {
          q: "Can anyone view or download my files when I log a delivery?",
          a: "Never. Your file stays on your computer or phone—we only create a unique verification code (like a document fingerprint) to prove you delivered.",
        },
        {
          q: "What if the client wants adjustments or we disagree?",
          a: "Before the review countdown ends, either person can calmly pause the timer and propose a fair percentage split with zero penalties.",
        },
      ],
      finalCtaTitle: "Start your next project with complete peace of mind",
      finalCtaSub:
        "Create an agreement in under 2 minutes or open the step-by-step assistant to walk you through from start to finish.",
    },
  },
} as const;

export type Dictionary = (typeof DICTIONARY)[Lang];

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Dictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "es",
  setLang: () => {},
  t: DICTIONARY.es,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("es");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("aegis_vault_lang");
      if (saved === "es" || saved === "en") {
        setLangState(saved);
      }
    } catch {
      // ignore
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem("aegis_vault_lang", next);
    } catch {
      // ignore
    }
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: DICTIONARY[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
