"use client";

import { formatShortAmount } from "@/lib/money";
import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Compass,
  HelpCircle,
  MessageCircle,
  ArrowRight,
  Send,
  Sparkles,
  X,
  MapPin,
} from "lucide-react";
import { IconGuideConcierge } from "@/components/brand/AegisIcons";
import { useLanguage } from "@/context/LanguageContext";
import { useMockVaults } from "@/context/MockVaultContext";
import { useEscapeKey } from "@/lib/useEscapeKey";

interface ChatAction {
  labelEs: string;
  labelEn: string;
  onClick: () => void;
}

interface BotMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  action?: ChatAction;
}

export default function AegisGuideBot() {
  const pathname = usePathname();
  const router = useRouter();
  const { lang } = useLanguage();
  const {
    wallet,
    vaults,
    roleView,
    setAnchorModalTarget,
    guideOpen,
    setGuideOpen,
    journeyProgress,
  } = useMockVaults();
  useEscapeKey(guideOpen, () => setGuideOpen(false));

  const [activeTab, setActiveTab] = useState<"steps" | "chat">("steps");
  const [showWelcomeNudge, setShowWelcomeNudge] = useState(false);
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<BotMessage[]>([]);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Show the welcome bubble once per browser, inside the app only: on the landing page
  // it would sit on top of the product mock-up, and the page has its own calls to action.
  useEffect(() => {
    if (pathname === "/") {
      setShowWelcomeNudge(false);
      return;
    }
    try {
      const dismissed = window.localStorage.getItem("aegis_guide_nudge_seen");
      if (!dismissed) {
        const timer = setTimeout(() => setShowWelcomeNudge(true), 6000);
        return () => clearTimeout(timer);
      }
    } catch {
      setShowWelcomeNudge(true);
    }
  }, [pathname]);

  // Reset initial greeting when language changes if no user messages yet
  useEffect(() => {
    setMessages((prev) => {
      const hasUserMsg = prev.some((m) => m.sender === "user");
      if (hasUserMsg && prev.length > 0) return prev;
      return [
        {
          id: "welcome-msg",
          sender: "bot",
          text:
            lang === "es"
              ? "¡Hola! Soy tu guía Aegis. Puedo llevarte de la mano desde cero o resolver cualquier duda en palabras sencillas. ¿Qué te gustaría saber o hacer?"
              : "Hi! I'm your Aegis guide. I can walk you through from scratch or answer any question in plain words. What would you like to do?",
        },
      ];
    });
  }, [lang]);

  useEffect(() => {
    if (activeTab === "chat") {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeTab]);

  const dismissNudge = () => {
    setShowWelcomeNudge(false);
    try {
      window.localStorage.setItem("aegis_guide_nudge_seen", "1");
    } catch {
      // ignore
    }
  };

  const openGuide = (tab: "steps" | "chat" = "steps") => {
    dismissNudge();
    setActiveTab(tab);
    setGuideOpen(true);
  };

  // Helper actions that drive the user straight to each step
  const goConnectAccount = () => {
    setGuideOpen(false);
    router.push("/login");
  };

  const goCreateAgreement = () => {
    setGuideOpen(false);
    router.push("/vaults/new");
  };

  const goViewAgreements = () => {
    setGuideOpen(false);
    router.push("/dashboard");
  };

  const goLogDelivery = () => {
    // Only the freelancer account can log deliveries; the role comes from the session.
    if (roleView !== "freelancer") {
      goConnectAccount();
      return;
    }
    const candidateVault =
      vaults.find((v) =>
        v.milestones.some(
          (m) => m.state === "in_progress" || m.state === "in_vault"
        )
      ) || vaults[0];
    const candidateMs = candidateVault?.milestones.find(
      (m) => m.state === "in_progress" || m.state === "in_vault"
    );

    setGuideOpen(false);
    if (candidateVault) {
      router.push(`/vaults/${candidateVault.id}`);
      if (candidateMs) {
        setTimeout(() => {
          setAnchorModalTarget({
            vaultId: candidateVault.id,
            milestoneId: candidateMs.id,
          });
        }, 350);
      }
    }
  };

  const goReviewAndPay = () => {
    const reviewVault =
      vaults.find((v) => v.milestones.some((m) => m.state === "in_review")) ||
      vaults[0];
    setGuideOpen(false);
    if (reviewVault) {
      router.push(`/vaults/${reviewVault.id}`);
    }
  };

  // 5 End-to-End Steps (Inicio a Fin)
  const stepsList = [
    {
      num: 1,
      done: wallet.connected,
      titleEs: "Entra con una cuenta de prueba",
      titleEn: "Sign in with a test account",
      descEs:
        "Elige Profesional, Cliente o Árbitro. El tipo de cuenta define qué puedes hacer en la simulación.",
      descEn:
        "Pick Freelancer, Client or Arbiter. The account type defines what you can do in the simulation.",
      ctaEs: wallet.connected ? "Cuenta ya conectada" : "1. Entrar ahora",
      ctaEn: wallet.connected ? "Already signed in" : "1. Sign in now",
      action: goConnectAccount,
    },
    {
      num: 2,
      done: journeyProgress.createdAgreement,
      titleEs: "Crea un acuerdo y divídelo en entregas",
      titleEn: "Create an agreement split into deliveries",
      descEs:
        "Ponle nombre al trabajo, escribe el correo de la otra persona, define cuánto vale cada entrega y cuántos días hay para revisarla.",
      descEn:
        "Name the project, enter the other person's email, set each delivery's payout, and pick how many review days apply.",
      ctaEs: "2. Ir a crear un acuerdo",
      ctaEn: "2. Create an agreement",
      action: goCreateAgreement,
    },
    {
      num: 3,
      done: vaults.length > 0 && pathname.startsWith("/dashboard"),
      titleEs: "Verifica el dinero resguardado en tu moneda",
      titleEn: "Check safeguarded money in your local currency",
      descEs:
        "En 'Mis acuerdos' ves cuánto dinero está guardado en bóveda, cuánto ya se pagó y su valor en soles, pesos, reales o euros.",
      descEn:
        "In 'My agreements', see how much money is safeguarded, how much was paid, and its value in your local currency.",
      ctaEs: "3. Ver mis acuerdos",
      ctaEn: "3. View my agreements",
      action: goViewAgreements,
    },
    {
      num: 4,
      done: journeyProgress.loggedDelivery,
      titleEs: "Registra tu trabajo entregado (sin subir archivos)",
      titleEn: "Log your finished work (without uploading files)",
      descEs:
        "Si eres quien cobra, eliges el archivo que terminaste para dejar constancia de fecha y hora. Así empieza el plazo de revisión del cliente.",
      descEn:
        "If you're getting paid, pick your finished file to record the exact date and time. That starts the client's review window.",
      ctaEs: "4. Registrar una entrega",
      ctaEn: "4. Log a delivery now",
      action: goLogDelivery,
    },
    {
      num: 5,
      done: journeyProgress.releasedPayout,
      titleEs: "Aprueba la entrega y simula el pago",
      titleEn: "Approve delivery & simulate the payment",
      descEs:
        "Quien paga aprueba en un clic, o quien cobra reclama el pago si vence el plazo sin respuesta. Después se descarga el recibo.",
      descEn:
        "The payer approves in one click, or the payee claims the payment if the window expires with no reply. Then the receipt is ready to download.",
      ctaEs: "5. Revisar y liberar un pago",
      ctaEn: "5. Review & release a payment",
      action: goReviewAndPay,
    },
  ];

  const completedCount = stepsList.filter((s) => s.done).length;

  // Live Context-Aware Screen Coaching
  const getScreenAdvice = (): {
    whereEs: string;
    whereEn: string;
    tipEs: string;
    tipEn: string;
  } => {
    if (pathname === "/") {
      return {
        whereEs: "Estás en: Portada principal",
        whereEn: "You are on: Home page",
        tipEs:
          "Aquí puedes usar la barra deslizante para ver cuánto ahorras frente al 8% tradicional, o pulsar 'Crear mi primer acuerdo' para empezar en menos de 2 minutos.",
        tipEn:
          "Use the slider here to see how much you save vs. typical 8% fees, or click 'Create my first agreement' to start in under 2 minutes.",
      };
    }
    if (pathname === "/dashboard") {
      return {
        whereEs: "Estás en: Mis acuerdos y pagos",
        whereEn: "You are on: My agreements & payments",
        tipEs:
          "Lo que ves depende de tu tipo de cuenta. Usa 'Cambiar de cuenta' para probar otro rol, cambia tu moneda local o toca una tarjeta para abrir sus entregas.",
        tipEn:
          "What you see depends on your account type. Use 'Switch account' to try another role, pick your local currency, or click any card to open its deliveries.",
      };
    }
    if (pathname === "/arbiter") {
      return {
        whereEs: "Estás en: Mesa arbitral (simulación)",
        whereEn: "You are on: Arbitration desk (simulation)",
        tipEs:
          "Aquí el árbitro designado reparte las entregas en disputa. La parte del cliente se reembolsa sin comisión.",
        tipEn:
          "Here the designated arbiter splits disputed deliveries. The client's share is refunded with no fee.",
      };
    }
    if (pathname === "/login" || pathname === "/register") {
      return {
        whereEs: "Estás en: Acceso de prueba",
        whereEn: "You are on: Test sign-in",
        tipEs:
          "Entra con una de las tres cuentas de prueba o crea la tuya. Todo es una simulación local; no uses una contraseña real.",
        tipEn:
          "Use one of the three test accounts or create your own. Everything is a local simulation; do not use a real password.",
      };
    }
    if (pathname === "/vaults/new") {
      return {
        whereEs: "Estás en: Crear nuevo acuerdo (4 pasos cortos)",
        whereEn: "You are on: Create new agreement (4 quick steps)",
        tipEs:
          "1) Elige quiénes participan y su correo → 2) Divide el monto en entregas → 3) Elige los días de revisión → 4) Confirma y deposita el dinero en la bóveda.",
        tipEn:
          "1) Enter who participates & their email → 2) Split the total into deliveries → 3) Pick review days → 4) Confirm & deposit into the vault.",
      };
    }
    if (pathname.startsWith("/vaults/")) {
      const id = pathname.split("/")[2];
      const currentVault = vaults.find((v) => v.id === id) || vaults[0];
      const reviewMs = currentVault?.milestones.find(
        (m) => m.state === "in_review"
      );
      const workMs = currentVault?.milestones.find(
        (m) => m.state === "in_progress" || m.state === "in_vault"
      );
      const disputedMs = currentVault?.milestones.find(
        (m) => m.state === "disputed"
      );

      if (disputedMs) {
        return {
          whereEs: `Estás en: ${currentVault.title}`,
          whereEn: `You are viewing: ${currentVault.title}`,
          tipEs: `La Entrega ${disputedMs.number} tiene una propuesta de reparto amistoso. Revisa el recuadro "¿Qué sigue?" a la derecha solo el árbitro puede resolverla.`,
          tipEn: `Delivery ${disputedMs.number} has a friendly split proposal. Use the "What happens next?" box on the right only the arbiter can settle it.`,
        };
      }
      if (roleView === "arbiter") {
        return {
          whereEs: `Estás en: ${currentVault.title}`,
          whereEn: `You are viewing: ${currentVault.title}`,
          tipEs: "Este acuerdo no tiene disputas abiertas. Como árbitro solo puedes revisarlo.",
          tipEn: "This agreement has no open disputes. As arbiter you can only review it.",
        };
      }
      if (reviewMs) {
        return {
          whereEs: `Estás en: ${currentVault.title}`,
          whereEn: `You are viewing: ${currentVault.title}`,
          tipEs:
            roleView === "client"
              ? `Hay ${formatShortAmount(reviewMs.amountUsdc, currentVault.currency)} esperando tu aprobación en la Entrega ${reviewMs.number}. Pulsa el botón verde "Liberar" a la derecha para simular el pago.`
              : `Tu Entrega ${reviewMs.number} ya está registrada. El plazo de revisión está corriendo: si el cliente no responde a tiempo, podrás cobrar tus ${formatShortAmount(reviewMs.amountUsdc, currentVault.currency)}.`,
          tipEn:
            roleView === "client"
              ? `${formatShortAmount(reviewMs.amountUsdc, currentVault.currency)} is awaiting your approval on Delivery ${reviewMs.number}. Click the green "Release" button on the right to simulate the payment.`
              : `Delivery ${reviewMs.number} is logged! The review window is running: if the client doesn't reply in time, you can claim ${formatShortAmount(reviewMs.amountUsdc, currentVault.currency)}.`,
        };
      }
      if (workMs) {
        return {
          whereEs: `Estás en: ${currentVault.title}`,
          whereEn: `You are viewing: ${currentVault.title}`,
          tipEs:
            roleView === "freelancer"
              ? `El dinero de la Entrega ${workMs.number} (${formatShortAmount(workMs.amountUsdc, currentVault.currency)}) ya está guardado para ti. Cuando termines, pulsa "Registrar mi entrega" a la derecha.`
              : `Tu dinero para la Entrega ${workMs.number} está resguardado en la bóveda. La entrega aparecerá aquí cuando el profesional la registre.`,
          tipEn:
            roleView === "freelancer"
              ? `Funds for Delivery ${workMs.number} (${formatShortAmount(workMs.amountUsdc, currentVault.currency)}) are reserved for you. Once finished, click "Log my delivery" on the right.`
              : `Your money for Delivery ${workMs.number} is safeguarded in the vault. The delivery appears here once the professional logs it.`,
        };
      }
      return {
        whereEs: `Estás en: ${currentVault?.title || "Detalle de acuerdo"}`,
        whereEn: `You are viewing: ${currentVault?.title || "Agreement detail"}`,
        tipEs:
          "Todas las entregas de este acuerdo ya fueron pagadas. Puedes ir a 'Recibos' para descargar tus comprobantes.",
        tipEn:
          "All deliveries in this agreement are paid! Head to 'Receipts' to download your simulated records.",
      };
    }
    if (pathname === "/verify") {
      return {
        whereEs: "Estás en: Verificador público de archivos",
        whereEn: "You are on: Public file verifier",
        tipEs:
          "Arrastra aquí cualquier archivo que te hayan enviado (o usa los botones de ejemplo arriba). Te diremos al instante si COINCIDE con la entrega original.",
        tipEn:
          "Drop any received file here (or click the sample buttons at the top) to verify instantly whether it MATCHES the original delivery.",
      };
    }
    if (pathname === "/history") {
      return {
        whereEs: "Estás en: Historial y Recibos",
        whereEn: "You are on: History & Receipts",
        tipEs:
          "Toca cualquier operación de la tabla para ver su resumen a la derecha y pulsar 'Abrir recibo' para imprimirlo en PDF o descargarlo.",
        tipEn:
          "Click any row in the table to inspect it on the right, then click 'Open receipt' to print as PDF or download.",
      };
    }
    return {
      whereEs: "Estás en: Ajustes de tu cuenta",
      whereEn: "You are on: Account settings",
      tipEs:
        "Aquí puedes cambiar el acceso simulado, tu moneda local preferida, el idioma y los colores claros u oscuros.",
      tipEn:
        "Change the simulated access, preferred local currency, language, and dark or light theme here.",
    };
  };

  // Natural Language Intent Matcher (Spanish & English, zero jargon)
  const buildBotReply = (
    rawQuery: string
  ): { text: string; action?: ChatAction } => {
    const q = rawQuery
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

    if (
      q.includes("empiez") ||
      q.includes("empezar") ||
      q.includes("inicio") ||
      q.includes("primero") ||
      q.includes("start") ||
      q.includes("begin") ||
      q.includes("funciona") ||
      q.includes("how does")
    ) {
      return {
        text:
          lang === "es"
            ? "¡Es súper sencillo! 1️⃣ Entras con una cuenta de prueba. 2️⃣ Creas un acuerdo poniendo el correo de la otra persona y divides el trabajo en entregas. 3️⃣ El cliente deposita el dinero en la bóveda. 4️⃣ Al terminar cada entrega se registra la huella del archivo y, al aprobarla, se simula el pago."
            : "It's super simple! 1️⃣ Sign in with a test account. 2️⃣ Create an agreement with the other person's email and split the work into deliveries. 3️⃣ The client deposits the funds into the vault. 4️⃣ As each delivery is logged and approved, the payment is simulated.",
        action: {
          labelEs: "Empezar creando un acuerdo →",
          labelEn: "Start by creating an agreement →",
          onClick: goCreateAgreement,
        },
      };
    }

    if (
      q.includes("cliente") ||
      q.includes("pagar") ||
      q.includes("contratar") ||
      q.includes("pay ") ||
      q.includes("paying") ||
      q.includes("buyer")
    ) {
      return {
        text:
          lang === "es"
            ? "Si vas a pagar un trabajo: depositas el dinero en la bóveda en vez de enviarlo a ciegas por adelantado. Tu dinero queda guardado y solo se libera entrega por entrega cuando revises el avance (si algo no cuadra, abres una disputa y el árbitro del acuerdo decide el reparto)."
            : "If you're paying for work: you deposit funds into the vault instead of wiring money blindly upfront. Your money stays safeguarded and only releases stage by stage as you review deliveries.",
        action: {
          labelEs: "Ver cómo aprobar y liberar un pago →",
          labelEn: "See how to review & release a payment →",
          onClick: goReviewAndPay,
        },
      };
    }

    if (
      q.includes("cobrar") ||
      q.includes("freelance") ||
      q.includes("profesional") ||
      q.includes("entreg") ||
      q.includes("subir") ||
      q.includes("deliver") ||
      q.includes("get paid")
    ) {
      return {
        text:
          lang === "es"
            ? "Si vas a cobrar por tu trabajo: primero verificas que el cliente ya depositó el dinero en la bóveda antes de empezar. Cuando terminas una etapa, pulsas 'Registrar mi entrega', eliges tu archivo (sin que se suba a internet) y empieza el plazo de revisión del cliente."
            : "If you're getting paid: first confirm the client deposited funds in the vault before starting. When you finish a stage, click 'Log my delivery', select your file (it never uploads online), and the client's review window starts.",
        action: {
          labelEs: "Probar registrar una entrega →",
          labelEn: "Try logging a delivery →",
          onClick: goLogDelivery,
        },
      };
    }

    if (
      q.includes("responde") ||
      q.includes("silencio") ||
      q.includes("desaparece") ||
      q.includes("ghost") ||
      q.includes("automatic") ||
      q.includes("reloj") ||
      q.includes("tiempo")
    ) {
      return {
        text:
          lang === "es"
            ? "Si el cliente deja de responder tras registrar tu entrega, vence el plazo acordado (en Testnet lo probamos con 60 segundos). En ese momento tu cuenta (o un relayer autorizado) envía la transacción claim_auto_release y el contrato Soroban valida el reloj del ledger antes de transferir tu pago."
            : "If the client stops replying after you log delivery, once the agreed window expires (tested live with 60s on Testnet), your account (or an authorized relayer) submits claim_auto_release and the Soroban contract verifies the ledger timestamp before payout.",
        action: {
          labelEs: "Ver evidencia histórica del vencimiento en Testnet →",
          labelEn: "See the recorded Testnet timelock tx →",
          onClick: () => {
            setGuideOpen(false);
            router.push("/testnet");
          },
        },
      };
    }

    if (
      q.includes("archivo") ||
      q.includes("privad") ||
      q.includes("segur") ||
      q.includes("internet") ||
      q.includes("file") ||
      q.includes("upload") ||
      q.includes("private")
    ) {
      return {
        text:
          lang === "es"
            ? "Tus archivos jamás salen de tu computadora o celular. Aegis solo genera un sello único en tu propio dispositivo (como la huella digital del archivo) para demostrar qué entregaste y a qué hora, manteniendo tu trabajo 100% privado."
            : "Your files never leave your computer or phone. Aegis generates a unique stamp right on your device (like a document fingerprint) to prove what you delivered and when, keeping your work 100% private.",
        action: {
          labelEs: "Ir al verificador de archivos →",
          labelEn: "Open file verifier →",
          onClick: () => {
            setGuideOpen(false);
            router.push("/verify");
          },
        },
      };
    }

    if (
      q.includes("comision") ||
      q.includes("costo") ||
      q.includes("precio") ||
      q.includes("cuanto") ||
      q.includes("cobran") ||
      q.includes("fee") ||
      q.includes("cost") ||
      q.includes("price")
    ) {
      return {
        text:
          lang === "es"
            ? "La tarifa propuesta del protocolo es 0,5% al liberar un pago (aparte de la comisión mínima de red Stellar y cualquier costo externo de retiro a banco). En un escenario de referencia de 8% sobre $500, la diferencia estimada es de $37,50. Los reembolsos al cliente tienen 0% de tarifa propuesta."
            : "The proposed protocol fee is 0.5% on milestone release (excluding minimal Stellar network fees and any external bank off-ramp). Compared to an 8% reference platform scenario on $500, that saves an estimated $37.50. Client refunds carry 0% proposed fee.",
      };
    }

    if (
      q.includes("desacuerdo") ||
      q.includes("disputa") ||
      q.includes("problema") ||
      q.includes("cambio") ||
      q.includes("reembolso") ||
      q.includes("dispute") ||
      q.includes("refund") ||
      q.includes("disagree")
    ) {
      return {
        text:
          lang === "es"
            ? "Si algo necesita ajustes o deciden cerrar antes, cualquiera puede pulsar 'Abrir una disputa' antes de que venza el plazo. Esa entrega se congela, se propone cómo dividir el dinero (por ejemplo, 70% por lo avanzado y 30% devuelto al cliente) y el árbitro del acuerdo decide."
            : "If adjustments are needed, either person can click 'Open a dispute' before the window closes. That milestone is frozen, a percentage split is proposed and the agreement's arbiter decides.",
      };
    }

    if (
      q.includes("huella") ||
      q.includes("cuenta") ||
      q.includes("entrar") ||
      q.includes("contrasena") ||
      q.includes("login") ||
      q.includes("sign in") ||
      q.includes("wallet")
    ) {
      return {
        text:
          lang === "es"
            ? "Puedes entrar con una de las tres cuentas de prueba, con correo y contraseña, o con la passkey de tu dispositivo. Es un acceso simulado: no se conecta ninguna cartera."
            : "You can sign in with one of the three test accounts, with email and password, or with your device's passkey. Access is simulated: no wallet is connected.",
        action: {
          labelEs: "Abrir ventana de acceso →",
          labelEn: "Open sign-in window →",
          onClick: goConnectAccount,
        },
      };
    }

    return {
      text:
        lang === "es"
          ? "Te acompaño en todo el recorrido: 1) Entra a tu cuenta arriba a la derecha, 2) Crea un acuerdo dividido en entregas, 3) Registra tu trabajo sin subir archivos y 4) Recibe o libera el pago simulado. También puedes tocar la pestaña 'Ruta 1 → 5' aquí arriba para ir directo a cada paso."
          : "I'm here for every step: 1) Sign in at the top right, 2) Create an agreement split into deliveries, 3) Log work without uploading files, and 4) Get paid or release the simulated funds. Tap the 'Steps 1 → 5' tab above to jump straight to any step!",
      action: {
        labelEs: "Ver los 5 pasos de inicio a fin →",
        labelEn: "View all 5 steps from start to finish →",
        onClick: () => setActiveTab("steps"),
      },
    };
  };

  const askQuestion = (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;
    const userMsg: BotMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };
    const reply = buildBotReply(trimmed);
    const botMsg: BotMessage = {
      id: `b-${Date.now() + 1}`,
      sender: "bot",
      text: reply.text,
      action: reply.action,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInputText("");
  };

  const quickQuestions =
    lang === "es"
      ? [
          "¿Cómo empiezo desde cero?",
          "Voy a pagar: ¿cómo me protege?",
          "Voy a cobrar: ¿cómo aseguro mi pago?",
          "¿Qué pasa si el cliente no responde?",
          "¿Mis archivos se suben a internet?",
          "¿Cuánto cuesta usar Aegis?",
        ]
      : [
          "How do I start from scratch?",
          "I'm paying: how am I protected?",
          "I'm getting paid: how does it work?",
          "What if the client doesn't reply?",
          "Are my files uploaded online?",
          "How much does Aegis cost?",
        ];

  const advice = getScreenAdvice();

  return (
    <>
      {/* First-Visit Gentle Coach Bubble */}
      <AnimatePresence>
        {!guideOpen && showWelcomeNudge && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            className="vault-card fixed bottom-40 right-4 z-40 max-w-[300px] rounded-3xl border border-vault-cyan/45 p-4 shadow-2xl lg:bottom-24 lg:right-6"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-vault-cyan">
                <Sparkles className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                <span>
                  {lang === "es"
                    ? "¿Primera vez en Aegis?"
                    : "First time on Aegis?"}
                </span>
              </div>
              <button
                type="button"
                onClick={dismissNudge}
                aria-label="Cerrar sugerencia"
                className="rounded-lg p-1 text-vault-muted hover:text-vault-text"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-vault-text">
              {lang === "es"
                ? "Soy tu asistente. Te explico todo sin palabras técnicas y te guío paso a paso de inicio a fin."
                : "I'm your assistant. I explain everything in plain words and guide you step by step from start to finish."}
            </p>
            <button
              type="button"
              onClick={() => openGuide("steps")}
              className="mt-3 inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-2xl bg-vault-primary px-3.5 py-2 text-xs font-bold text-vault-on-primary transition hover:brightness-105"
            >
              <span>
                {lang === "es"
                  ? "Sí, guíame paso a paso"
                  : "Yes, guide me step by step"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Persistent Floating Guide Bot Launcher Button */}
      <button
        type="button"
        onClick={() => (guideOpen ? setGuideOpen(false) : openGuide("steps"))}
        aria-label={
          lang === "es"
            ? "Abrir asistente guía paso a paso"
            : "Open step-by-step guide assistant"
        }
        className="no-print fixed bottom-24 right-4 z-40 inline-flex min-h-[52px] items-center gap-2.5 rounded-full border border-vault-text/10 bg-vault-text px-4 py-3 text-xs font-bold text-vault-bg vault-overlay transition hover:scale-[1.02] active:scale-[0.98] lg:bottom-6 lg:right-6"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-vault-bg/15">
          {guideOpen ? (
            <X className="h-4 w-4" strokeWidth={2} />
          ) : (
            <IconGuideConcierge size={22} />
          )}
        </span>
        {/* Icon-only on phones so the pill does not cover content */}
        <span className="hidden sm:inline">
          {guideOpen
            ? lang === "es"
              ? "Cerrar guía"
              : "Close guide"
            : lang === "es"
            ? "Asistente · Paso a paso"
            : "Step-by-step Assistant"}
        </span>
      </button>

      {/* Main Step-by-Step Interactive Guide Drawer / Panel */}
      <AnimatePresence>
        {guideOpen && (
          <motion.aside
            role="dialog"
            aria-label={
              lang === "es"
                ? "Asistente guía paso a paso"
                : "Step-by-step guide assistant"
            }
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="no-print vault-card fixed bottom-40 right-3 left-3 z-50 flex max-h-[76vh] flex-col overflow-hidden rounded-3xl border border-vault-cyan/45 shadow-2xl sm:left-auto sm:right-6 sm:w-[420px] lg:bottom-24"
          >
            {/* Bot Header */}
            <div className="border-b border-vault-border bg-vault-elevated px-5 py-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-vault-cyan/35 bg-vault-cyan/15">
                    <IconGuideConcierge size={26} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-base font-extrabold text-vault-text">
                        {lang === "es"
                          ? "Guía Aegis · Paso a Paso"
                          : "Aegis Step-by-Step Guide"}
                      </h2>
                      <span className="h-2 w-2 rounded-full bg-vault-success" />
                    </div>
                    <p className="text-[11px] text-vault-muted">
                      {lang === "es"
                        ? "Te acompaño de inicio a fin en lenguaje claro"
                        : "Walking you through from start to finish"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setGuideOpen(false)}
                  aria-label="Cerrar asistente"
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-vault-muted hover:bg-vault-elevated hover:text-vault-text"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Mode Switcher Tabs */}
              <div className="mt-3.5 grid grid-cols-2 gap-1.5 rounded-2xl border border-vault-border bg-vault-surface/90 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab("steps")}
                  className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl px-2.5 font-bold transition ${
                    activeTab === "steps"
                      ? "bg-vault-text text-vault-bg"
                      : "text-vault-muted hover:text-vault-text"
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>
                    {lang === "es"
                      ? `Ruta 1 → 5 (${completedCount}/5)`
                      : `Steps 1 → 5 (${completedCount}/5)`}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("chat")}
                  className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl px-2.5 font-bold transition ${
                    activeTab === "chat"
                      ? "bg-vault-text text-vault-bg"
                      : "text-vault-muted hover:text-vault-text"
                  }`}
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>
                    {lang === "es" ? "Preguntar dudas" : "Ask questions"}
                  </span>
                </button>
              </div>
            </div>

            {/* Live Current Screen Advice Strip */}
            <div className="border-b border-vault-border bg-vault-elevated/65 px-5 py-3 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-vault-cyan">
                <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                <span>{lang === "es" ? advice.whereEs : advice.whereEn}</span>
              </div>
              <p className="mt-1 leading-relaxed text-vault-muted">
                {lang === "es" ? advice.tipEs : advice.tipEn}
              </p>
            </div>

            {/* TAB 1: 5-STEP END-TO-END INTERACTIVE JOURNEY */}
            {activeTab === "steps" && (
              <div className="flex-1 space-y-3 overflow-y-auto p-4">
                {/* Progress Summary */}
                <div className="rounded-2xl border border-vault-border bg-vault-elevated/45 p-3">
                  <div className="flex items-center justify-between text-[11px] font-semibold">
                    <span className="text-vault-muted">
                      {lang === "es"
                        ? "Tu recorrido completo en Aegis"
                        : "Your complete Aegis walkthrough"}
                    </span>
                    <span className="text-vault-success">
                      {completedCount} / 5{" "}
                      {lang === "es" ? "listos" : "completed"}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-vault-bg">
                    <div
                      style={{
                        width: `${Math.max(10, (completedCount / 5) * 100)}%`,
                      }}
                      className="h-full rounded-full bg-vault-success transition-[width] duration-300 ease-out-strong"
                    />
                  </div>
                </div>

                {stepsList.map((st) => (
                  <div
                    key={st.num}
                    className={`rounded-2xl border p-3.5 transition ${
                      st.done
                        ? "border-vault-success/35 bg-vault-success/[0.06]"
                        : "border-vault-border bg-vault-elevated/35 hover:border-vault-border-strong"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          st.done
                            ? "bg-vault-success text-vault-on-accent"
                            : "bg-vault-elevated text-vault-cyan"
                        }`}
                      >
                        {st.done ? (
                          <CheckCircle2 className="h-4 w-4" strokeWidth={2.2} />
                        ) : (
                          st.num
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-display text-sm font-extrabold text-vault-text">
                          {lang === "es" ? st.titleEs : st.titleEn}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-vault-muted">
                          {lang === "es" ? st.descEs : st.descEn}
                        </p>
                        <button
                          type="button"
                          onClick={st.action}
                          className={`mt-2.5 inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                            st.done
                              ? "border border-vault-success/40 bg-vault-success/10 text-vault-success"
                              : "bg-vault-primary text-vault-on-primary hover:brightness-105"
                          }`}
                        >
                          <span>{lang === "es" ? st.ctaEs : st.ctaEn}</span>
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 2: CONVERSATIONAL Q&A CHAT + QUICK PILLS */}
            {activeTab === "chat" && (
              <div className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 space-y-3 overflow-y-auto p-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.sender === "user" ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          msg.sender === "user"
                            ? "bg-vault-text font-medium text-vault-bg"
                            : "border border-vault-border bg-vault-elevated/80 text-vault-text"
                        }`}
                      >
                        <p>{msg.text}</p>
                        {msg.action && (
                          <button
                            type="button"
                            onClick={msg.action.onClick}
                            className="mt-2.5 inline-flex min-h-[34px] items-center gap-1 rounded-xl bg-vault-cyan/15 px-3 py-1.5 font-bold text-vault-cyan transition hover:bg-vault-cyan/25"
                          >
                            <span>
                              {lang === "es"
                                ? msg.action.labelEs
                                : msg.action.labelEn}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Quick One-Tap Questions */}
                  <div className="pt-1">
                    <div className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-vault-muted">
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>
                        {lang === "es"
                          ? "Toca una pregunta frecuente:"
                          : "Tap a common question:"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {quickQuestions.map((qq) => (
                        <button
                          key={qq}
                          type="button"
                          onClick={() => askQuestion(qq)}
                          className="rounded-xl border border-vault-border bg-vault-surface px-2.5 py-1.5 text-left text-[11px] font-medium text-vault-text transition hover:border-vault-cyan hover:text-vault-cyan"
                        >
                          {qq}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div ref={chatEndRef} />
                </div>

                {/* Chat Text Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    askQuestion(inputText);
                  }}
                  className="flex items-center gap-2 border-t border-vault-border bg-vault-surface p-3"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={
                      lang === "es"
                        ? "Escribe tu pregunta aquí..."
                        : "Type your question here..."
                    }
                    className="min-h-[42px] flex-1 rounded-xl border border-vault-border bg-vault-elevated px-3 text-xs text-vault-text placeholder-vault-muted"
                  />
                  <button
                    type="submit"
                    aria-label={lang === "es" ? "Enviar pregunta" : "Send"}
                    className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-vault-primary text-vault-on-primary transition hover:brightness-105"
                  >
                    <Send className="h-4 w-4" strokeWidth={1.75} />
                  </button>
                </form>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
