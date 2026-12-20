"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Crosshair,
  HelpCircle,
  LogIn,
  MessageCircle,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import LumaRobot, { type LumaMood } from "@/components/brand/LumaRobot";
import {
  findVisibleElement,
  getTourStepsForRoute,
  type SpotlightTourStep,
} from "@/components/guide/pageTours";
import "@/components/guide/luma.css";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useMockVaults } from "@/context/MockVaultContext";
import { ROLE_DEFINITIONS } from "@/lib/auth";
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

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export default function AegisGuideBot() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { lang } = useLanguage();
  const es = lang === "es";
  const { guideOpen, setGuideOpen } = useMockVaults();

  const isLoggedIn = Boolean(user);
  const userRole = user?.role || "freelancer";

  const [activeTab, setActiveTab] = useState<"steps" | "chat">("chat");
  const [mood, setMood] = useState<LumaMood>("idle");
  const [isThinking, setIsThinking] = useState(false);
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<BotMessage[]>([]);
  const [showNudge, setShowNudge] = useState(false);

  // Live DOM Spotlight state (ONLY available when logged in; persists across pages)
  const [spotlightActive, setSpotlightActive] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [visibleSteps, setVisibleSteps] = useState<SpotlightTourStep[]>([]);
  const [spotRect, setSpotRect] = useState<SpotlightRect | null>(null);
  const [domTick, setDomTick] = useState(0);
  const sessionHydratedRef = useRef(false);
  const lastStepKeyRef = useRef("");
  const lastScrolledStepKeyRef = useRef("");

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Restore Luma open / active-guiding state across reloads in the same tab
  useEffect(() => {
    try {
      const savedGuide = window.sessionStorage.getItem("luma_guide_open");
      const savedSpot = window.sessionStorage.getItem("luma_spotlight_active");
      if (savedGuide === "1") setGuideOpen(true);
      if (savedSpot === "1") setSpotlightActive(true);
    } catch {
      // ignore storage restrictions
    } finally {
      sessionHydratedRef.current = true;
    }
  }, [setGuideOpen]);

  // Persist open / guiding state in sessionStorage so Luma keeps guiding across pages
  useEffect(() => {
    if (!sessionHydratedRef.current || authLoading) return;
    try {
      window.sessionStorage.setItem("luma_guide_open", guideOpen ? "1" : "0");
      window.sessionStorage.setItem(
        "luma_spotlight_active",
        isLoggedIn && spotlightActive ? "1" : "0"
      );
    } catch {
      // ignore
    }
  }, [guideOpen, spotlightActive, isLoggedIn, authLoading]);

  // Close drawer or spotlight ONLY when user explicitly presses Escape
  useEscapeKey(guideOpen || spotlightActive, () => {
    if (spotlightActive) {
      setSpotlightActive(false);
      setMood("idle");
    } else if (guideOpen) {
      setGuideOpen(false);
      setMood("idle");
    }
  });

  // Enforce strict auth separation once auth has loaded: logged-out users only get Q&A mode
  useEffect(() => {
    if (authLoading) return;
    if (!isLoggedIn) {
      setSpotlightActive(false);
      setActiveTab("chat");
    } else {
      setActiveTab((prev) => (prev === "chat" ? "steps" : prev));
    }
  }, [isLoggedIn, authLoading]);

  // Keep Luma open & guiding when navigating to another page; just reset step index to 0 for the new page
  useEffect(() => {
    lastScrolledStepKeyRef.current = "";
    setSpotlightIndex(0);
    setSpotRect(null);
    setDomTick((n) => n + 1);
  }, [pathname]);

  // Compute currently visible tour steps on the current screen (logged-in only)
  const refreshVisibleSteps = useCallback(() => {
    if (!isLoggedIn) {
      setVisibleSteps([]);
      return [];
    }
    const candidates = getTourStepsForRoute(pathname, userRole);
    const active = candidates.filter((s) => Boolean(findVisibleElement(s.selector)));
    const nextKey = `${pathname}::${active.map((s) => s.id).join("|")}`;
    if (nextKey !== lastStepKeyRef.current) {
      lastStepKeyRef.current = nextKey;
      setSpotlightIndex(0);
    }
    setVisibleSteps(active);
    return active;
  }, [isLoggedIn, pathname, userRole]);

  // Re-scan visible DOM steps after route transitions & wizard step changes (e.g. /vaults/new Step 1 -> Step 4)
  useEffect(() => {
    if (!isLoggedIn) return;
    const t1 = setTimeout(() => {
      refreshVisibleSteps();
      setDomTick((n) => n + 1);
    }, 100);
    const t2 = setTimeout(() => {
      refreshVisibleSteps();
      setDomTick((n) => n + 1);
    }, 380);
    const t3 = setTimeout(() => {
      refreshVisibleSteps();
      setDomTick((n) => n + 1);
    }, 750);

    const mainEl = document.querySelector("main");
    if (!mainEl) {
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    }

    let raf = 0;
    const obs = new MutationObserver(() => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          refreshVisibleSteps();
          setDomTick((n) => n + 1);
        });
      }
    });
    obs.observe(mainEl, { childList: true, subtree: true });
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      cancelAnimationFrame(raf);
      obs.disconnect();
    };
  }, [isLoggedIn, pathname, userRole, refreshVisibleSteps]);

  // Subtle one-time welcome nudge for logged-in users on interior workspaces
  useEffect(() => {
    if (!isLoggedIn || pathname === "/" || guideOpen || spotlightActive) {
      setShowNudge(false);
      return;
    }
    try {
      const seen = window.localStorage.getItem("luma_guide_nudge_v1");
      if (!seen) {
        const t = setTimeout(() => {
          setShowNudge(true);
          setMood("wave");
        }, 1800);
        return () => clearTimeout(t);
      }
    } catch {
      // ignore storage restrictions
    }
  }, [isLoggedIn, pathname, guideOpen, spotlightActive]);

  const dismissNudge = () => {
    setShowNudge(false);
    setMood("idle");
    try {
      window.localStorage.setItem("luma_guide_nudge_v1", "1");
    } catch {
      // ignore
    }
  };

  // Initial bilingual greeting for Luma
  useEffect(() => {
    setMessages((prev) => {
      if (prev.some((m) => m.sender === "user")) return prev;
      return [
        {
          id: "luma-welcome",
          sender: "bot",
          text: isLoggedIn
            ? es
              ? `¡Hola ${user?.name.split(" ")[0] || ""}! Soy Luma, tu robot guía de Aegis. Puedo señalarte paso a paso qué rellenar en esta pantalla o responder cualquier duda.`
              : `Hi ${user?.name.split(" ")[0] || ""}! I'm Luma, your Aegis robot guide. I can highlight what to fill step by step on this screen or answer any question.`
            : es
            ? "¡Hola! Soy Luma, el robot de ayuda de Aegis. Puedo responder tus preguntas sobre pagos por hitos, comisiones, privacidad SHA-256 y Stellar Testnet. Cuando inicies sesión también te guiaré señalando cada campo paso a paso."
            : "Hi! I'm Luma, Aegis's help robot. I can answer your questions about milestone payments, fees, SHA-256 privacy, and Stellar Testnet. Once you sign in, I can also point out every field step by step.",
        },
      ];
    });
  }, [es, isLoggedIn, user?.name]);

  useEffect(() => {
    if (activeTab === "chat" && guideOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeTab, guideOpen]);

  // Active spotlight step tracking & live bounding box updates
  const currentSpotStep = useMemo(() => {
    if (!spotlightActive || !visibleSteps.length) return null;
    const safeIdx = Math.min(spotlightIndex, visibleSteps.length - 1);
    return visibleSteps[safeIdx] || null;
  }, [spotlightActive, spotlightIndex, visibleSteps]);

  useEffect(() => {
    if (!spotlightActive || !currentSpotStep) {
      if (!spotlightActive) {
        lastScrolledStepKeyRef.current = "";
      }
      setSpotRect(null);
      return;
    }

    setMood(currentSpotStep.mood);

    const updateRect = (scrollIntoCenter = false) => {
      const el = findVisibleElement(currentSpotStep.selector);
      if (!el) {
        setSpotRect(null);
        return;
      }
      if (scrollIntoCenter) {
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        el.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "center",
          inline: "nearest",
        });
      }
      const r = el.getBoundingClientRect();
      setSpotRect({
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height,
      });
    };

    const stepKey = `${pathname}::${currentSpotStep.id}`;
    const shouldScroll = lastScrolledStepKeyRef.current !== stepKey;
    if (shouldScroll) {
      lastScrolledStepKeyRef.current = stepKey;
    }
    updateRect(shouldScroll);
    const settleTimer1 = setTimeout(() => updateRect(false), 380);
    const settleTimer2 = setTimeout(() => updateRect(false), 720);

    let raf = 0;
    const onMove = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          updateRect(false);
        });
      }
    };

    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    return () => {
      clearTimeout(settleTimer1);
      clearTimeout(settleTimer2);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
    };
  }, [spotlightActive, currentSpotStep, domTick, pathname]);

  const startSpotlightAt = (idx = 0) => {
    if (!isLoggedIn) return;
    dismissNudge();
    const list = refreshVisibleSteps();
    if (!list.length) return;
    setGuideOpen(false);
    setSpotlightIndex(Math.max(0, Math.min(idx, list.length - 1)));
    setSpotlightActive(true);
    setMood("pointing");
  };

  const focusCurrentField = () => {
    if (!currentSpotStep) return;
    const el = findVisibleElement(currentSpotStep.selector);
    if (!el) return;
    if (
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement ||
      el instanceof HTMLButtonElement
    ) {
      el.focus({ preventScroll: true });
    } else {
      const inner = el.querySelector<HTMLElement>("input, select, textarea, button, a");
      inner?.focus({ preventScroll: true });
    }
  };

  // Screen summary copy (only shown inside logged-in Step-by-Step tab)
  const screenTitle = useMemo(() => {
    if (pathname === "/vaults/new")
      return es ? "Crear un acuerdo (4 pasos)" : "Create an agreement (4 steps)";
    if (pathname === "/dashboard")
      return es ? "Tus acuerdos y pagos" : "Your agreements & payouts";
    if (pathname.startsWith("/vaults/"))
      return es ? "Detalle y acciones del acuerdo" : "Agreement details & actions";
    if (pathname === "/arbiter")
      return es ? "Mesa arbitral" : "Arbitration desk";
    if (pathname === "/history")
      return es ? "Historial y recibos" : "History & receipts";
    if (pathname === "/verify")
      return es ? "Verificador SHA-256 en vivo" : "Live SHA-256 verifier";
    if (pathname === "/testnet")
      return es ? "Estado en vivo en Stellar Testnet" : "Live Stellar Testnet state";
    if (pathname === "/settings")
      return es ? "Perfil y preferencias" : "Profile & preferences";
    return es ? "Portada de Aegis" : "Aegis home";
  }, [pathname, es]);

  // Conversational Q&A engine (available to BOTH logged-out and logged-in users)
  const buildAnswer = (
    rawQuery: string
  ): { text: string; mood: LumaMood; action?: ChatAction } => {
    const q = rawQuery.toLowerCase();

    if (
      q.includes("que es") ||
      q.includes("qué es") ||
      q.includes("como funciona") ||
      q.includes("cómo funciona") ||
      q.includes("how") ||
      q.includes("what is")
    ) {
      return {
        mood: "celebrate",
        text: es
          ? "Aegis protege pagos por entregas entre freelancers y clientes: 1) El cliente deposita el total en un contrato Soroban antes de empezar. 2) El profesional entrega registrando solo la huella SHA-256 del archivo (sin subirlo). 3) Al aprobarse —o al vencer el plazo sin disputa— se libera el pago."
          : "Aegis protects milestone payments between freelancers and clients: 1) The client deposits the full amount into a Soroban contract before work starts. 2) The freelancer logs only the file's SHA-256 fingerprint (never uploading it). 3) On approval—or after the review window expires—the milestone pays out.",
        action: isLoggedIn
          ? {
              labelEs: "Crear un acuerdo ahora",
              labelEn: "Create an agreement",
              onClick: () => router.push("/vaults/new"),
            }
          : {
              labelEs: "Iniciar sesión para probarlo",
              labelEn: "Sign in to try it",
              onClick: () => router.push("/login"),
            },
      };
    }

    if (
      q.includes("comision") ||
      q.includes("comisión") ||
      q.includes("costo") ||
      q.includes("cuanto") ||
      q.includes("cuánto") ||
      q.includes("fee") ||
      q.includes("cost") ||
      q.includes("precio")
    ) {
      return {
        mood: "curious",
        text: es
          ? "La comisión propuesta de Aegis es de 0,5 % solo sobre los pagos aprobados al profesional. Los reembolsos al cliente no pagan comisión (0 %). La comisión de red de Stellar y el retiro bancario externo van aparte."
          : "Aegis's proposed protocol fee is 0.5% only on payments released to the professional. Refunds to the client have 0% fee. Stellar network fees and external bank off-ramps are separate.",
        action: {
          labelEs: "Ver simulador de comisión",
          labelEn: "Open fee simulator",
          onClick: () => router.push("/#costo"),
        },
      };
    }

    if (
      q.includes("archivo") ||
      q.includes("privad") ||
      q.includes("sha") ||
      q.includes("huella") ||
      q.includes("sube") ||
      q.includes("file") ||
      q.includes("proof") ||
      q.includes("verify") ||
      q.includes("verific")
    ) {
      return {
        mood: "pointing",
        text: es
          ? "Tus archivos nunca salen de tu dispositivo. El navegador calcula su huella SHA-256 de forma local y solo ese código se ancla para acreditar coincidencia exacta y fecha. Además puedes verificar huellas en vivo contra AegisCore Testnet en /verify."
          : "Your files never leave your device. Your browser computes their SHA-256 fingerprint locally and only that code is logged to prove exact file match and timestamp. You can also verify fingerprints live against AegisCore Testnet in /verify.",
        action: {
          labelEs: "Ir al verificador SHA-256",
          labelEn: "Open SHA-256 verifier",
          onClick: () => router.push("/verify"),
        },
      };
    }

    if (
      q.includes("desaparece") ||
      q.includes("ghost") ||
      q.includes("responde") ||
      q.includes("silencio") ||
      q.includes("plazo") ||
      q.includes("tiempo") ||
      q.includes("reloj") ||
      q.includes("deadline") ||
      q.includes("timer")
    ) {
      return {
        mood: "pointing",
        text: es
          ? "Al registrar una entrega arranca el plazo de revisión acordado (ej. 5 días o 60 segundos en prueba). Si el cliente no aprueba ni abre disputa a tiempo, se habilita la solicitud de cobro (claim_auto_release) y el contrato valida el reloj del ledger antes de pagar."
          : "Logging a delivery starts the agreed review window (e.g. 5 days, or 60 seconds in test mode). If the client neither approves nor opens a dispute in time, claim_auto_release unlocks and the contract checks the ledger clock before paying.",
        action: {
          labelEs: "Ver prueba real de 60 s en Testnet",
          labelEn: "See live 60s Testnet proof",
          onClick: () => router.push("/testnet"),
        },
      };
    }

    if (
      q.includes("disputa") ||
      q.includes("arbitr") ||
      q.includes("problema") ||
      q.includes("devolu") ||
      q.includes("reembols") ||
      q.includes("dispute")
    ) {
      return {
        mood: "curious",
        text: es
          ? "Si hay desacuerdo, cualquiera de las partes pausa el reloj abriendo una disputa con una propuesta de reparto (de 0 % a 100 %). El árbitro designado revisa las huellas registradas y dicta el reparto final; la parte devuelta al cliente no lleva comisión."
          : "If there's a disagreement, either side pauses the clock by opening a dispute with a proposed split (0%–100%). The designated arbiter reviews the logged fingerprints and issues the final split; any client refund has 0% fee.",
      };
    }

    if (
      q.includes("testnet") ||
      q.includes("stellar") ||
      q.includes("soroban") ||
      q.includes("freighter") ||
      q.includes("real") ||
      q.includes("contrato") ||
      q.includes("zk") ||
      q.includes("reflector")
    ) {
      return {
        mood: "celebrate",
        text: es
          ? "Aegis tiene contratos reales desplegados en Stellar Testnet (AegisCore, AegisSmartWallet Passkey, Reflector FX y prueba ZK BN254). En /testnet lees el contrato en vivo por Soroban RPC, en /verify compruebas huellas en cadena y en /vaults/new (paso 4) puedes fondear un acuerdo real con Freighter en TESTNET."
          : "Aegis has live contracts deployed on Stellar Testnet (AegisCore, AegisSmartWallet Passkey, Reflector FX, and BN254 ZK proof). /testnet reads live contract state over Soroban RPC, /verify checks hashes on-chain, and /vaults/new (step 4) lets you fund a real Testnet deal with Freighter.",
        action: {
          labelEs: "Abrir estado en vivo (/testnet)",
          labelEn: "Open live state (/testnet)",
          onClick: () => router.push("/testnet"),
        },
      };
    }

    if (
      q.includes("rol") ||
      q.includes("cuenta") ||
      q.includes("entrar") ||
      q.includes("login") ||
      q.includes("passkey") ||
      q.includes("role") ||
      q.includes("account")
    ) {
      return {
        mood: "wave",
        text: es
          ? "Hay 3 tipos de cuenta separados: Profesional (registra entregas y cobra), Cliente (crea acuerdos, aprueba o abre disputas) y Árbitro (resuelve disputas en /arbiter). Puedes probar los tres con un clic en /login."
          : "There are 3 separate account roles: Freelancer (logs deliveries & claims), Client (creates agreements, approves or disputes), and Arbiter (settles disputes on /arbiter). Try all three in one click at /login.",
        action: {
          labelEs: "Ir a iniciar sesión",
          labelEn: "Go to sign in",
          onClick: () => router.push("/login"),
        },
      };
    }

    return {
      mood: "curious",
      text: isLoggedIn
        ? es
          ? "Puedo ayudarte con comisiones (0,5 %), privacidad SHA-256, plazos anti-silencio, disputas o Stellar Testnet. Si quieres que te muestre qué hacer aquí mismo, cambia a la pestaña «Guía paso a paso» y pulsa «Guíame en esta pantalla»."
          : "I can help with fees (0.5%), SHA-256 privacy, review deadlines, disputes, or Stellar Testnet. To see what to do on this screen, switch to the 'Step-by-step' tab and tap 'Guide me on this screen'."
        : es
        ? "Puedo responder tus dudas sobre cómo funciona Aegis, la comisión propuesta del 0,5 %, la privacidad de archivos SHA-256, los plazos de revisión, las disputas y los contratos en Stellar Testnet. ¿Sobre cuál de esos temas te gustaría saber más?"
        : "I can answer questions about how Aegis works, the proposed 0.5% fee, SHA-256 file privacy, review deadlines, disputes, and our Stellar Testnet contracts. Which topic would you like to ask about?",
    };
  };

  const handleAsk = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: BotMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsThinking(true);
    setMood("thinking");

    setTimeout(() => {
      const reply = buildAnswer(trimmed);
      setIsThinking(false);
      setMood(reply.mood);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: "bot",
          text: reply.text,
          action: reply.action,
        },
      ]);
      setTimeout(() => {
        setMood((m) => (m === reply.mood ? "idle" : m));
      }, 2400);
    }, 320);
  };

  const quickQuestions = es
    ? [
        "¿Cómo funciona Aegis?",
        "¿Cuánto cuesta?",
        "¿Mis archivos se suben?",
        "¿Qué pasa si el cliente desaparece?",
        "¿Qué es real en Stellar Testnet?",
      ]
    : [
        "How does Aegis work?",
        "How much does it cost?",
        "Are my files uploaded?",
        "What if the client disappears?",
        "What is live on Stellar Testnet?",
      ];

  // Calculate smart tooltip placement for the spotlight card (zero horizontal overflow on 390px)
  const spotlightCardLayout = useMemo(() => {
    if (!spotRect || typeof window === "undefined") return null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const cardW = Math.min(350, vw - 24);
    const estCardH = 215;

    const placeBelow = spotRect.top + spotRect.height + 16 + estCardH < vh - 12;
    const top = placeBelow
      ? Math.min(vh - estCardH - 12, spotRect.top + spotRect.height + 16)
      : Math.max(74, spotRect.top - estCardH - 16);

    const left = Math.max(12, Math.min(vw - cardW - 12, spotRect.left));
    const arrowSide: "top" | "bottom" = placeBelow ? "top" : "bottom";
    const arrowLeft = Math.max(
      18,
      Math.min(cardW - 36, spotRect.left + spotRect.width / 2 - left - 7)
    );

    return { top, left, arrowSide, arrowLeft };
  }, [spotRect]);

  const roleDef = user ? ROLE_DEFINITIONS[user.role] : null;
  const activeMood: LumaMood = isThinking
    ? "thinking"
    : spotlightActive && currentSpotStep
    ? currentSpotStep.mood
    : guideOpen && mood === "idle"
    ? "wave"
    : mood;

  return (
    <>
      {/* ====================================================================
          SEÑALADOR VISUAL EN VIVO SOBRE CAMPOS (SOLO SI EL USUARIO ESTÁ LOGUEADO)
          ==================================================================== */}
      {isLoggedIn && spotlightActive && currentSpotStep && spotRect && spotlightCardLayout && (
        <>
          <div
            className="luma-spotlight-ring no-print"
            aria-hidden="true"
            style={{
              top: Math.max(4, spotRect.top - 6),
              left: Math.max(4, spotRect.left - 6),
              width: Math.min(window.innerWidth - 8, spotRect.width + 12),
              height: spotRect.height + 12,
            }}
          >
            <span className="luma-spotlight-tag">
              <Crosshair className="h-3 w-3" />
              {es
                ? `Luma · Paso ${Math.min(spotlightIndex + 1, visibleSteps.length)} de ${visibleSteps.length}`
                : `Luma · Step ${Math.min(spotlightIndex + 1, visibleSteps.length)} of ${visibleSteps.length}`}
            </span>
          </div>

          <aside
            role="dialog"
            aria-label={es ? "Guía paso a paso de Luma" : "Luma step-by-step guide"}
            className="luma-spotlight-card no-print"
            style={{
              top: spotlightCardLayout.top,
              left: spotlightCardLayout.left,
            }}
          >
            <span
              className="luma-spotlight-arrow"
              data-side={spotlightCardLayout.arrowSide}
              style={{ left: spotlightCardLayout.arrowLeft }}
              aria-hidden="true"
            />

            <div className="flex items-start gap-3">
              <LumaRobot size={50} mood={currentSpotStep.mood} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-vault-primary-ink">
                    Luma · {Math.min(spotlightIndex + 1, visibleSteps.length)} /{" "}
                    {visibleSteps.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSpotlightActive(false);
                      setMood("idle");
                    }}
                    aria-label={es ? "Cerrar guía visual" : "Close visual guide"}
                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-vault-border text-vault-muted hover:text-vault-text"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h3 className="mt-0.5 text-base font-bold leading-snug text-vault-text">
                  {es ? currentSpotStep.titleEs : currentSpotStep.titleEn}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-vault-muted">
                  {es ? currentSpotStep.bodyEs : currentSpotStep.bodyEn}
                </p>
                {(currentSpotStep.hintEs || currentSpotStep.hintEn) && (
                  <p className="mt-1.5 text-[11px] font-semibold text-vault-primary-ink">
                    {es ? currentSpotStep.hintEs : currentSpotStep.hintEn}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-vault-border pt-2.5">
              <button
                type="button"
                onClick={focusCurrentField}
                className="inline-flex min-h-[34px] items-center gap-1 rounded border border-vault-border-strong bg-vault-elevated px-2.5 text-xs font-semibold text-vault-text hover:brightness-95"
              >
                <Crosshair className="h-3.5 w-3.5" />
                <span>{es ? "Escribir / enfocar" : "Focus field"}</span>
              </button>

              <div className="flex items-center gap-1.5">
                {spotlightIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => setSpotlightIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded border border-vault-border-strong bg-vault-surface px-2.5 text-xs font-semibold text-vault-text hover:bg-vault-elevated"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>{es ? "Atrás" : "Back"}</span>
                  </button>
                )}

                {spotlightIndex < visibleSteps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightIndex((i) =>
                        Math.min(visibleSteps.length - 1, i + 1)
                      )
                    }
                    className="inline-flex min-h-[34px] items-center gap-1 rounded bg-vault-primary px-3 text-xs font-bold text-vault-on-primary hover:brightness-105"
                  >
                    <span>{es ? "Siguiente" : "Next"}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMood("celebrate");
                      setSpotlightActive(false);
                      setTimeout(() => setMood("idle"), 1600);
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded bg-vault-primary px-3 text-xs font-bold text-vault-on-primary hover:brightness-105"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{es ? "¡Listo!" : "Done!"}</span>
                  </button>
                )}
              </div>
            </div>
          </aside>
        </>
      )}

      {/* ====================================================================
          LANZADOR FLOTANTE DE LUMA (EN TODA LA WEB · ESQUINA INFERIOR IZQUIERDA)
          ==================================================================== */}
      <div className="luma-dock no-print">
        <AnimatePresence>
          {showNudge && !guideOpen && !spotlightActive && isLoggedIn && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className="luma-nudge"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs leading-relaxed text-vault-text">
                  <strong>{es ? "¡Hola! Soy Luma." : "Hi! I'm Luma."}</strong>{" "}
                  {es
                    ? "¿Te señalo paso a paso qué rellenar en esta pantalla?"
                    : "Want me to point out what to fill step by step on this screen?"}
                </p>
                <button
                  type="button"
                  onClick={dismissNudge}
                  aria-label={es ? "Cerrar aviso" : "Dismiss tip"}
                  className="rounded p-1 text-vault-muted hover:text-vault-text"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              {visibleSteps.length > 0 && (
                <button
                  type="button"
                  onClick={() => startSpotlightAt(0)}
                  className="mt-2.5 inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded bg-vault-primary px-3 text-xs font-bold text-vault-on-primary hover:brightness-105"
                >
                  <Crosshair className="h-3.5 w-3.5" />
                  <span>
                    {es ? "Guíame en esta pantalla" : "Guide me on this screen"}
                  </span>
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => {
            dismissNudge();
            if (spotlightActive) {
              setSpotlightActive(false);
            }
            setGuideOpen(!guideOpen);
            setMood(!guideOpen ? "wave" : "idle");
          }}
          aria-expanded={guideOpen}
          aria-label={
            isLoggedIn
              ? es
                ? "Abrir Luma, guía paso a paso y preguntas"
                : "Open Luma, step-by-step guide and Q&A"
              : es
              ? "Abrir Luma para hacer preguntas"
              : "Open Luma to ask questions"
          }
          className="luma-launcher"
        >
          <LumaRobot size={40} mood={activeMood} />
          <span className="flex flex-col items-start text-left leading-tight">
            <span className="luma-launcher-badge">
              <span className="luma-launcher-dot" aria-hidden="true" />
              <span>
                {isLoggedIn
                  ? spotlightActive
                    ? es
                      ? "Señalando"
                      : "Pointing"
                    : es
                    ? "Guía · Luma"
                    : "Guide · Luma"
                  : es
                  ? "Preguntas · Luma"
                  : "Q&A · Luma"}
              </span>
            </span>
            <span className="luma-launcher-sub text-sm font-bold text-vault-text">
              {isLoggedIn
                ? es
                  ? "¿Te guío aquí?"
                  : "Guide me here"
                : es
                ? "¿Tienes dudas?"
                : "Any questions?"}
            </span>
          </span>
        </button>
      </div>

      {/* ====================================================================
          PANEL DE LUMA (SOLO PREGUNTAS SI NO LOGUEADO · GUÍA + PREGUNTAS SI LOGUEADO)
          ==================================================================== */}
      <AnimatePresence>
        {guideOpen && (
          <motion.aside
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-label={es ? "Asistente Luma de Aegis" : "Aegis Luma assistant"}
            className="luma-panel no-print"
          >
            {/* Cabecera del panel con Luma animado */}
            <div className="flex items-center justify-between gap-2 border-b border-vault-border bg-vault-elevated px-4 py-3">
              <div className="flex items-center gap-2.5">
                <LumaRobot size={44} mood={activeMood} />
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-vault-text">
                    <span>Luma</span>
                    <span className="rounded bg-vault-primary px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-vault-on-primary">
                      {isLoggedIn
                        ? es
                          ? "Guía activa"
                          : "Live guide"
                        : es
                        ? "Preguntas"
                        : "Q&A"}
                    </span>
                  </div>
                  <p className="text-[11px] text-vault-muted">
                    {isLoggedIn && roleDef
                      ? `${es ? roleDef.shortEs : roleDef.shortEn} · ${screenTitle}`
                      : es
                      ? "Robot de ayuda Aegis · Respuestas claras"
                      : "Aegis help robot · Plain answers"}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setGuideOpen(false);
                  setMood("idle");
                }}
                aria-label={es ? "Cerrar Luma" : "Close Luma"}
                className="inline-flex h-9 w-9 items-center justify-center rounded border border-vault-border bg-vault-surface text-vault-muted hover:text-vault-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Selector de pestañas SOLO para usuarios logueados */}
            {isLoggedIn && (
              <div className="grid grid-cols-2 border-b border-vault-border bg-vault-surface p-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("steps");
                    setMood("pointing");
                  }}
                  className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded transition ${
                    activeTab === "steps"
                      ? "bg-vault-text text-vault-bg"
                      : "text-vault-muted hover:text-vault-text"
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>{es ? "Guía paso a paso" : "Step-by-step"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("chat");
                    setMood("curious");
                  }}
                  className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded transition ${
                    activeTab === "chat"
                      ? "bg-vault-text text-vault-bg"
                      : "text-vault-muted hover:text-vault-text"
                  }`}
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>{es ? "Preguntas" : "Questions"}</span>
                </button>
              </div>
            )}

            {/* ==============================================================
                PESTAÑA 1 (SOLO LOGUEADOS): GUÍA VISUAL SEÑALANDO QUÉ RELLENAR
                ============================================================== */}
            {isLoggedIn && activeTab === "steps" ? (
              <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
                <div className="rounded border-l-2 border-vault-primary bg-vault-elevated p-3">
                  <div className="font-bold text-vault-text">{screenTitle}</div>
                  <p className="mt-1 leading-relaxed text-vault-muted">
                    {visibleSteps.length > 0
                      ? es
                        ? `Detecté ${visibleSteps.length} puntos clave en esta pantalla. Pulsa el botón y te señalaré exactamente qué rellenar o pulsar.`
                        : `I found ${visibleSteps.length} key items on this screen. Tap below and I will highlight exactly what to fill or click.`
                      : es
                      ? "Esta vista ya está lista. Elige a qué sección quieres ir y te acompaño paso a paso."
                      : "This view is all set. Pick a section below and I'll guide you step by step."}
                  </p>

                  {visibleSteps.length > 0 && (
                    <button
                      type="button"
                      onClick={() => startSpotlightAt(0)}
                      className="mt-3 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded bg-vault-primary px-3.5 text-xs font-bold text-vault-on-primary hover:brightness-105"
                    >
                      <Crosshair className="h-4 w-4" />
                      <span>
                        {es
                          ? "Guíame en esta pantalla"
                          : "Guide me on this screen"}
                      </span>
                    </button>
                  )}
                </div>

                {/* Lista interactiva: tocar cualquier paso señala ese elemento exacto */}
                {visibleSteps.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-vault-muted">
                      {es
                        ? "O elige un punto para señalarlo:"
                        : "Or pick a step to highlight:"}
                    </div>
                    {visibleSteps.map((step, idx) => (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => startSpotlightAt(idx)}
                        className="flex w-full items-start gap-2.5 rounded border border-vault-border bg-vault-surface p-2.5 text-left transition hover:border-vault-border-strong hover:bg-vault-elevated"
                      >
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-vault-elevated font-mono text-xs font-bold text-vault-text">
                          {idx + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-bold text-vault-text">
                            {es ? step.titleEs : step.titleEn}
                          </span>
                          <span className="mt-0.5 block text-[11px] leading-snug text-vault-muted">
                            {es ? step.bodyEs : step.bodyEn}
                          </span>
                        </span>
                        <Crosshair className="mt-1 h-3.5 w-3.5 shrink-0 text-vault-primary-ink" />
                      </button>
                    ))}
                  </div>
                )}

                {/* Accesos directos por rol */}
                <div className="border-t border-vault-border pt-3">
                  <div className="mb-2 text-[11px] font-bold uppercase tracking-wider text-vault-muted">
                    {es ? "Ir a otra pantalla con Luma:" : "Jump to another screen:"}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {userRole !== "arbiter" && (
                      <button
                        type="button"
                        onClick={() => router.push("/vaults/new")}
                        className="rounded border border-vault-border-strong bg-vault-surface px-2.5 py-1.5 text-[11px] font-semibold text-vault-text hover:bg-vault-elevated"
                      >
                        {es ? "+ Crear acuerdo" : "+ Create agreement"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => router.push("/dashboard")}
                      className="rounded border border-vault-border-strong bg-vault-surface px-2.5 py-1.5 text-[11px] font-semibold text-vault-text hover:bg-vault-elevated"
                    >
                      {es ? "Acuerdos" : "Agreements"}
                    </button>
                    {userRole === "arbiter" && (
                      <button
                        type="button"
                        onClick={() => router.push("/arbiter")}
                        className="rounded border border-vault-border-strong bg-vault-surface px-2.5 py-1.5 text-[11px] font-semibold text-vault-text hover:bg-vault-elevated"
                      >
                        {es ? "Mesa arbitral" : "Arbiter desk"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => router.push("/verify")}
                      className="rounded border border-vault-border-strong bg-vault-surface px-2.5 py-1.5 text-[11px] font-semibold text-vault-text hover:bg-vault-elevated"
                    >
                      {es ? "Verificar SHA-256" : "Verify SHA-256"}
                    </button>
                    <button
                      type="button"
                      onClick={() => router.push("/testnet")}
                      className="rounded border border-vault-border-strong bg-vault-surface px-2.5 py-1.5 text-[11px] font-semibold text-vault-text hover:bg-vault-elevated"
                    >
                      Testnet RPC
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* ==============================================================
                 PESTAÑA DE PREGUNTAS (ÚNICA VISTA SI NO ESTÁ LOGUEADO)
                 ============================================================== */
              <div className="flex flex-1 flex-col overflow-hidden">
                {!isLoggedIn && (
                  <div className="flex items-center justify-between gap-2 border-b border-vault-border bg-vault-elevated/70 px-3.5 py-2 text-[11px] text-vault-muted">
                    <span>
                      {es
                        ? "Modo preguntas · Inicia sesión para activar la guía que señala cada campo."
                        : "Q&A mode · Sign in to unlock the visual field-pointing guide."}
                    </span>
                    <button
                      type="button"
                      onClick={() => router.push("/login")}
                      className="inline-flex shrink-0 items-center gap-1 rounded border border-vault-border-strong bg-vault-surface px-2 py-1 font-bold text-vault-text hover:bg-vault-elevated"
                    >
                      <LogIn className="h-3 w-3" />
                      <span>{es ? "Entrar" : "Sign in"}</span>
                    </button>
                  </div>
                )}

                <div className="flex-1 space-y-2.5 overflow-y-auto p-4 text-xs">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${
                        m.sender === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[88%] rounded px-3.5 py-2.5 leading-relaxed ${
                          m.sender === "user"
                            ? "bg-vault-primary font-medium text-vault-on-primary"
                            : "border border-vault-border bg-vault-elevated text-vault-text"
                        }`}
                      >
                        <p>{m.text}</p>
                        {m.action && (
                          <button
                            type="button"
                            onClick={m.action.onClick}
                            className="mt-2 inline-flex min-h-[32px] items-center gap-1 rounded bg-vault-surface px-2.5 py-1 text-[11px] font-bold text-vault-text underline underline-offset-4 hover:bg-vault-bg"
                          >
                            <span>
                              {es ? m.action.labelEs : m.action.labelEn}
                            </span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {isThinking && (
                    <div className="flex items-center gap-2 text-[11px] text-vault-muted">
                      <LumaRobot size={26} mood="thinking" />
                      <span>
                        {es ? "Luma está respondiendo…" : "Luma is typing…"}
                      </span>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Preguntas rápidas */}
                <div className="border-t border-vault-border bg-vault-surface px-3 py-2">
                  <div className="mb-1.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-vault-muted">
                    <HelpCircle className="h-3 w-3" />
                    <span>{es ? "Preguntas frecuentes:" : "Quick questions:"}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {quickQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleAsk(q)}
                        className="rounded border border-vault-border bg-vault-elevated px-2 py-1 text-[11px] font-medium text-vault-text transition hover:border-vault-border-strong"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Campo para escribir pregunta */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAsk(inputText);
                  }}
                  className="flex items-center gap-2 border-t border-vault-border bg-vault-surface p-3"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={
                      es
                        ? "Pregúntale a Luma cualquier duda…"
                        : "Ask Luma anything about Aegis…"
                    }
                    className="min-h-[42px] flex-1 rounded border border-vault-border-strong bg-vault-bg px-3 text-xs text-vault-text placeholder-vault-muted"
                  />
                  <button
                    type="submit"
                    aria-label={es ? "Enviar pregunta" : "Send question"}
                    className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded bg-vault-primary text-vault-on-primary hover:brightness-105"
                  >
                    <Send className="h-4 w-4" />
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
