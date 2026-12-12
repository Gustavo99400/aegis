"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export type Lang = "es" | "en";

export const DICTIONARY = {
  es: {
    common: {
      brandName: "AEGIS",
      protocolTag: "PAGOS SEGUROS POR ENTREGAS · RECIBE TU DINERO EN 5 SEGUNDOS",
      promise: "Cobra y paga trabajos sin miedo a estafas ni demoras",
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
      smartContractProtected: "Dinero resguardado automáticamente bajo las reglas acordadas",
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
      heroEyebrow: "PAGOS PROTEGIDOS PASO A PASO · COMISIÓN MÍNIMA DE 0,5%",
      heroTitle: "La forma más segura y simple de pagar y cobrar proyectos",
      heroSubtitle:
        "El cliente deposita el dinero en una bóveda segura antes de empezar, y los pagos se liberan entrega por entrega en 5 segundos. Sin letras chicas, sin clientes que desaparecen y en tu moneda.",
      ctaPrimary: "Crear mi primer acuerdo",
      ctaSecondary: "Abrir guía paso a paso",
      settlementTicker: "El pago llega en ~4,8 segundos",
      ringCaption: "Anillo de Bóveda · Cada parte del círculo es una entrega de tu proyecto",
      problemsTitle: "¿Por qué cuesta tanto confiar al trabajar a distancia?",
      problemsSubtitle:
        "Cobrar o contratar en otro país no debería quitarte casi el 10% de tu dinero ni dejarte sin respaldo.",
      problems: [
        {
          stat: "~8%",
          title: "Comisiones que comen tu ganancia",
          desc: "Muchos intermediarios descuentan entre 5% y 10%, además de cobros escondidos al cambiar a tu moneda o retirar al banco.",
        },
        {
          stat: "Silencio",
          title: "Clientes que dejan de responder",
          desc: "Terminas y entregas todo tu trabajo, pero la otra persona tarda semanas en contestar y tu pago queda congelado.",
        },
        {
          stat: "Reclamos",
          title: "Cancelaciones injustas",
          desc: "Alguien recibe tus archivos finales y luego reclama la devolución del pago diciendo que nunca entregaste nada.",
        },
      ],
      stepsTitle: "Así de fácil funciona, en 4 pasos",
      steps: [
        {
          num: "01",
          title: "Se guarda el dinero en la bóveda",
          desc: "Antes de iniciar, el cliente deposita el monto acordado. Quien trabaja sabe que el dinero ya está listo y reservado.",
        },
        {
          num: "02",
          title: "Registras cada entrega terminada",
          desc: "Seleccionas tu archivo para sellar la fecha y hora exacta de entrega, sin que nadie pueda descargar ni espiar tu documento.",
        },
        {
          num: "03",
          title: "El cliente revisa (o se paga solo)",
          desc: "El cliente aprueba con un clic. Si pasan los días acordados y no responde, la bóveda te envía tu pago automáticamente.",
        },
        {
          num: "04",
          title: "Recibes tu dinero en 5 segundos",
          desc: "El dinero llega directo a tu cuenta en dólares digitales con solo 0,5% de comisión y un recibo oficial listo para descargar.",
        },
      ],
      comparatorTitle: "Calcula cuánto dinero más queda en tu bolsillo",
      comparatorSub: "Mueve la barra según el valor de tu proyecto y mira la diferencia real:",
      projectAmount: "Valor del proyecto",
      traditionalPlatform: "Plataformas habituales (~8%)",
      aegisVault: "Bóveda Aegis (0,5%)",
      youKeepExtra: "Te ahorras",
      proofDemoTitle: "Comprueba cómo se registra una entrega sin subir tus archivos",
      proofDemoSub:
        "Elige cualquier archivo de tu computadora o teléfono. Generamos al instante su sello visual único para demostrar que lo entregaste, sin enviarlo a internet.",
      trySampleFile: "Probar con un archivo de ejemplo",
      autoPayTitle: "Nunca más persigas un pago: protección automática por tiempo",
      autoPaySub:
        "Al registrar tu entrega empieza una cuenta regresiva acordada desde el primer día. Si el cliente no aprueba ni pide cambios a tiempo, recibes tu dinero automáticamente.",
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
          q: "¿Necesito saber de finanzas o tecnología para usar Aegis?",
          a: "Para nada. Ves todo en dólares y en tu moneda local, entras con tu huella o rostro sin contraseñas raras, y nuestro asistente te guía paso a paso.",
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
      protocolTag: "MILESTONE-PROTECTED PAYMENTS · GET PAID IN 5 SECONDS",
      promise: "Get paid and hire globally without fear of ghosting or delays",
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
      smartContractProtected: "Funds automatically safeguarded under your agreed rules",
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
      heroEyebrow: "STEP-BY-STEP PROTECTED PAYMENTS · LOW 0.5% FEE",
      heroTitle: "The simplest, safest way to pay and get paid for any project",
      heroSubtitle:
        "The client deposits funds into a protected vault before work starts, and money releases delivery by delivery in 5 seconds. No fine print, no disappearing clients, shown in your local currency.",
      ctaPrimary: "Create my first agreement",
      ctaSecondary: "Open step-by-step guide",
      settlementTicker: "Money arrives in ~4.8 seconds",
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
          desc: "Funds arrive straight to your account in digital dollars with just a 0.5% fee and a downloadable official receipt.",
        },
      ],
      comparatorTitle: "See how much more money stays in your pocket",
      comparatorSub: "Slide the bar to your project value and compare the difference:",
      projectAmount: "Project value",
      traditionalPlatform: "Typical platforms (~8%)",
      aegisVault: "Aegis Vault (0.5%)",
      youKeepExtra: "You save",
      proofDemoTitle: "See how delivery proof works without uploading your files",
      proofDemoSub:
        "Pick any file on your device. We create its unique visual stamp instantly to prove delivery, without sending the file online.",
      trySampleFile: "Try with an example file",
      autoPayTitle: "Never chase an invoice again: automatic payout timer",
      autoPaySub:
        "Logging a delivery starts an agreed countdown. If the client neither approves nor requests changes in time, you get paid automatically.",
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
