"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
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
  getSummaryStepsForRoute,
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
  const isLanding = pathname === "/";
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const canGuideHere = isLoggedIn && !isLanding && !isAuthPage;
  const userRole = user?.role || "freelancer";

  const [activeTab, setActiveTab] = useState<"steps" | "chat">("chat");
  const [mood, setMood] = useState<LumaMood>("idle");
  const [isThinking, setIsThinking] = useState(false);
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<BotMessage[]>([]);
  const [showNudge, setShowNudge] = useState(false);

  // Live DOM Spotlight state (ONLY available when logged in; persists across pages)
  const [spotlightActive, setSpotlightActive] = useState(false);
  const [spotlightMode, setSpotlightMode] = useState<"steps" | "summaries">(
    "steps"
  );
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  const [visibleSteps, setVisibleSteps] = useState<SpotlightTourStep[]>([]);
  const [visibleSummarySteps, setVisibleSummarySteps] = useState<
    SpotlightTourStep[]
  >([]);
  const [spotRect, setSpotRect] = useState<SpotlightRect | null>(null);
  const [cardSize, setCardSize] = useState<{ width: number; height: number }>({
    width: 344,
    height: 236,
  });
  const [domTick, setDomTick] = useState(0);
  const sessionHydratedRef = useRef(false);
  const lastStepKeyRef = useRef("");
  const lastScrolledStepKeyRef = useRef("");
  const cardRef = useRef<HTMLElement | null>(null);
  const cardHeightRef = useRef(236);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Restore Luma open / active-guiding state across reloads in the same tab
  useEffect(() => {
    try {
      const savedGuide = window.sessionStorage.getItem("luma_guide_open");
      const savedSpot = window.sessionStorage.getItem("luma_spotlight_active");
      const savedMode = window.sessionStorage.getItem("luma_spotlight_mode");
      if (savedGuide === "1") setGuideOpen(true);
      if (savedSpot === "1") setSpotlightActive(true);
      if (savedMode === "summaries" || savedMode === "steps") {
        setSpotlightMode(savedMode);
      }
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
      window.sessionStorage.setItem("luma_spotlight_mode", spotlightMode);
    } catch {
      // ignore
    }
  }, [guideOpen, spotlightActive, spotlightMode, isLoggedIn, authLoading]);

  // Close drawer or spotlight ONLY when user explicitly presses Escape
  useEscapeKey(!isAuthPage && (guideOpen || (canGuideHere && spotlightActive)), () => {
    if (canGuideHere && spotlightActive) {
      setSpotlightActive(false);
      setMood("idle");
    } else if (guideOpen) {
      setGuideOpen(false);
      setMood("idle");
    }
  });

  // Enforce strict separation: logged-out users AND the landing page ("/") only get Q&A mode
  useEffect(() => {
    if (authLoading) return;
    if (!isLoggedIn) {
      setSpotlightActive(false);
      setActiveTab("chat");
    } else if (isLanding) {
      setActiveTab("chat");
    } else {
      setActiveTab((prev) => (prev === "chat" ? "steps" : prev));
    }
  }, [isLoggedIn, isLanding, authLoading]);

  // Keep Luma open & guiding when navigating to another page; just reset step index to 0 for the new page
  useEffect(() => {
    lastScrolledStepKeyRef.current = "";
    setSpotlightIndex(0);
    setSpotRect(null);
    setDomTick((n) => n + 1);
  }, [pathname]);

  // Compute currently visible tour & summary steps on the current screen (logged-in interior pages only)
  const refreshVisibleSteps = useCallback(() => {
    if (!canGuideHere) {
      setVisibleSteps([]);
      setVisibleSummarySteps([]);
      return { steps: [] as SpotlightTourStep[], summaries: [] as SpotlightTourStep[] };
    }
    const steps = getTourStepsForRoute(pathname, userRole).filter((s) =>
      Boolean(findVisibleElement(s.selector))
    );
    const summaries = getSummaryStepsForRoute(pathname, userRole).filter((s) =>
      Boolean(findVisibleElement(s.selector))
    );
    const nextKey = `${pathname}::${steps.map((s) => s.id).join("|")}::${summaries
      .map((s) => s.id)
      .join("|")}`;
    if (nextKey !== lastStepKeyRef.current) {
      lastStepKeyRef.current = nextKey;
      setSpotlightIndex(0);
    }
    setVisibleSteps(steps);
    setVisibleSummarySteps(summaries);
    return { steps, summaries };
  }, [canGuideHere, pathname, userRole]);

  // Re-scan visible DOM steps after route transitions & wizard step changes (e.g. /vaults/new Step 1 -> Step 4)
  useEffect(() => {
    if (!canGuideHere) return;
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
    obs.observe(mainEl, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-step", "aria-selected", "aria-current"],
    });
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      cancelAnimationFrame(raf);
      obs.disconnect();
    };
  }, [canGuideHere, pathname, userRole, refreshVisibleSteps]);

  // Subtle one-time welcome nudge for logged-in users on interior workspaces
  useEffect(() => {
    if (!canGuideHere || guideOpen || spotlightActive) {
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
  }, [canGuideHere, pathname, guideOpen, spotlightActive]);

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
          text: canGuideHere
            ? es
              ? `¡Hola ${user?.name.split(" ")[0] || ""}! Soy Luma, tu robot guía de Aegis. Puedo guiarte por todos los pasos para completar esta sección, explicarte qué indican los resúmenes o responder tus dudas.`
              : `Hi ${user?.name.split(" ")[0] || ""}! I'm Luma, your Aegis robot guide. I can walk you through every step to complete this section, explain what the summaries mean, or answer your questions.`
            : isLoggedIn
            ? es
              ? `¡Hola ${user?.name.split(" ")[0] || ""}! Soy Luma. En la portada respondo cualquier pregunta sobre Aegis; cuando entres a tus acuerdos o a crear uno también te guiaré paso a paso.`
              : `Hi ${user?.name.split(" ")[0] || ""}! I'm Luma. On the home page I answer any question about Aegis; once you open your agreements or create one, I'll also guide you step by step.`
            : es
            ? "¡Hola! Soy Luma, el robot de ayuda de Aegis. Puedo responder tus preguntas sobre pagos por hitos, comisiones, privacidad SHA-256 y Stellar Testnet. Cuando inicies sesión también te guiaré paso a paso y te explicaré cada resumen."
            : "Hi! I'm Luma, Aegis's help robot. I can answer your questions about milestone payments, fees, SHA-256 privacy, and Stellar Testnet. Once you sign in, I can also guide you step by step and explain every summary.",
        },
      ];
    });
  }, [es, canGuideHere, isLoggedIn, user?.name]);

  useEffect(() => {
    if (activeTab === "chat" && guideOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, activeTab, guideOpen]);

  // Active spotlight list & step tracking (falls back cleanly if a screen has 0 summary blocks)
  const effectiveSpotlightMode: "steps" | "summaries" =
    spotlightMode === "summaries" && visibleSummarySteps.length > 0
      ? "summaries"
      : "steps";

  const activeSpotlightSteps =
    effectiveSpotlightMode === "summaries" ? visibleSummarySteps : visibleSteps;

  const currentSpotStep = useMemo(() => {
    if (!canGuideHere || !spotlightActive || !activeSpotlightSteps.length) return null;
    const safeIdx = Math.min(spotlightIndex, activeSpotlightSteps.length - 1);
    return activeSpotlightSteps[safeIdx] || null;
  }, [canGuideHere, spotlightActive, spotlightIndex, activeSpotlightSteps]);

  useEffect(() => {
    if (!canGuideHere || !spotlightActive || !currentSpotStep) {
      if (!spotlightActive) {
        lastScrolledStepKeyRef.current = "";
      }
      setSpotRect(null);
      return;
    }

    setMood(currentSpotStep.mood);

    const updateRect = (scrollIntoViewSmart = false) => {
      const el = findVisibleElement(currentSpotStep.selector);
      if (!el) {
        setSpotRect(null);
        return;
      }
      if (scrollIntoViewSmart) {
        const reduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        const r0 = el.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const estW = Math.min(350, vw - 24);
        const estH = Math.max(cardHeightRef.current, 236);
        const fitsHorizontallyOnSide =
          r0.left - 24 >= estW + 12 || vw - r0.right - 24 >= estW + 12;

        // Si el elemento es ancho y relativamente alto, alinéalo cerca de la parte superior
        // para dejar todo el espacio vertical libre debajo para la tarjeta de Luma (sin taparlo)
        if (!fitsHorizontallyOnSide && r0.height > vh * 0.32) {
          const targetTop = Math.max(
            0,
            window.scrollY + r0.top - 96
          );
          window.scrollTo({
            top: targetTop,
            behavior: reduced ? "auto" : "smooth",
          });
        } else {
          // Para elementos normales o que caben lateralmente, asegura que quede cómodo en pantalla
          const desiredTop =
            r0.height + estH + 140 <= vh
              ? Math.max(96, Math.round((vh - r0.height - estH - 36) / 2))
              : Math.max(96, Math.round((vh - r0.height) / 2));
          const targetTop = Math.max(0, window.scrollY + r0.top - desiredTop);
          window.scrollTo({
            top: targetTop,
            behavior: reduced ? "auto" : "smooth",
          });
        }
      }
      const r = el.getBoundingClientRect();
      setSpotRect({
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height,
      });
    };

    const stepKey = `${pathname}::${effectiveSpotlightMode}::${currentSpotStep.id}`;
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
  }, [canGuideHere, spotlightActive, currentSpotStep, domTick, pathname, effectiveSpotlightMode]);

  const startSpotlightAt = (
    idx = 0,
    mode: "steps" | "summaries" = "steps"
  ) => {
    if (!canGuideHere) return;
    dismissNudge();
    const { steps, summaries } = refreshVisibleSteps();
    const list = mode === "summaries" ? summaries : steps;
    if (!list.length) return;
    lastScrolledStepKeyRef.current = "";
    setGuideOpen(false);
    setSpotlightMode(mode);
    setSpotlightIndex(Math.max(0, Math.min(idx, list.length - 1)));
    setSpotlightActive(true);
    setMood(mode === "summaries" ? "curious" : "pointing");
  };

  const focusCurrentField = () => {
    if (!currentSpotStep) return;
    const el = findVisibleElement(currentSpotStep.selector);
    if (!el) return;
    if (
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement ||
      el instanceof HTMLButtonElement ||
      el instanceof HTMLAnchorElement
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
      text: canGuideHere
        ? es
          ? "Puedo ayudarte con comisiones (0,5 %), privacidad SHA-256, plazos anti-silencio, disputas o Stellar Testnet. Si quieres que te muestre qué hacer aquí mismo, cambia a la pestaña «Guía paso a paso» y pulsa «Guíame en esta pantalla» o «Explicar los resúmenes»."
          : "I can help with fees (0.5%), SHA-256 privacy, review deadlines, disputes, or Stellar Testnet. To see what to do on this screen, switch to the 'Step-by-step' tab and tap 'Guide me on this screen' or 'Explain the summaries'."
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

  // Measure real rendered spotlight card dimensions so placement never overlaps the highlight frame
  useEffect(() => {
    const node = cardRef.current;
    if (!node || !spotlightActive || !currentSpotStep) return;
    const syncSize = () => {
      const r = node.getBoundingClientRect();
      if (r.width > 40 && r.height > 40) {
        cardHeightRef.current = Math.ceil(r.height);
        setCardSize((prev) =>
          Math.abs(prev.width - r.width) > 2 || Math.abs(prev.height - r.height) > 2
            ? { width: Math.ceil(r.width), height: Math.ceil(r.height) }
            : prev
        );
      }
    };
    syncSize();
    const obs = new ResizeObserver(syncSize);
    obs.observe(node);
    return () => obs.disconnect();
  }, [spotlightActive, currentSpotStep, es, effectiveSpotlightMode]);

  // Calculate 4-side collision-free placement so Luma's card ALWAYS sits outside the highlight frame
  const spotlightCardLayout = useMemo(() => {
    if (!spotRect || typeof window === "undefined") return null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const safeTop = 74;
    const cardW = Math.min(350, vw - margin * 2, cardSize.width || 344);
    const cardH = Math.min(vh - safeTop - margin, Math.max(160, cardSize.height || 236));

    // Exact rendered bounds of .luma-spotlight-ring
    const ringTop = Math.max(4, spotRect.top - 6);
    const ringLeft = Math.max(4, spotRect.left - 6);
    const ringW = Math.min(vw - 8, spotRect.width + 12);
    const ringH = spotRect.height + 12;
    const ringRight = ringLeft + ringW;
    const ringBottom = ringTop + ringH;

    // Forbidden zone: ring + outer pulse halo (8px) + top pill tag (22px above ring)
    const forbid = {
      left: ringLeft - 8,
      right: ringRight + 8,
      top: ringTop - 22,
      bottom: ringBottom + 8,
    };

    const clamp = (val: number, min: number, max: number) =>
      max <= min ? min : Math.max(min, Math.min(max, val));

    const gap = 14;
    const centerX = ringLeft + ringW / 2;
    const centerY = ringTop + ringH / 2;

    type Candidate = {
      side: "bottom" | "top" | "right" | "left";
      arrowSide: "top" | "bottom" | "left" | "right";
      top: number;
      left: number;
      fitsViewport: boolean;
      overlapArea: number;
    };

    const calcOverlap = (top: number, left: number) => {
      const ox = Math.max(
        0,
        Math.min(left + cardW, forbid.right) - Math.max(left, forbid.left)
      );
      const oy = Math.max(
        0,
        Math.min(top + cardH, forbid.bottom) - Math.max(top, forbid.top)
      );
      return ox * oy;
    };

    const makeCandidate = (side: Candidate["side"]): Candidate => {
      if (side === "bottom") {
        const rawTop = forbid.bottom + gap;
        const left = clamp(centerX - cardW / 2, margin, vw - cardW - margin);
        const fits = rawTop + cardH <= vh - margin;
        const top = fits ? rawTop : clamp(rawTop, safeTop, vh - cardH - margin);
        return {
          side,
          arrowSide: "top",
          top,
          left,
          fitsViewport: fits,
          overlapArea: calcOverlap(top, left),
        };
      }
      if (side === "top") {
        const rawTop = forbid.top - cardH - gap;
        const left = clamp(centerX - cardW / 2, margin, vw - cardW - margin);
        const fits = rawTop >= safeTop;
        const top = fits ? rawTop : clamp(rawTop, safeTop, vh - cardH - margin);
        return {
          side,
          arrowSide: "bottom",
          top,
          left,
          fitsViewport: fits,
          overlapArea: calcOverlap(top, left),
        };
      }
      if (side === "right") {
        const rawLeft = forbid.right + gap;
        const top = clamp(centerY - cardH / 2, safeTop, vh - cardH - margin);
        const fits = rawLeft + cardW <= vw - margin;
        const left = fits ? rawLeft : clamp(rawLeft, margin, vw - cardW - margin);
        return {
          side,
          arrowSide: "left",
          top,
          left,
          fitsViewport: fits,
          overlapArea: calcOverlap(top, left),
        };
      }
      // left
      const rawLeft = forbid.left - cardW - gap;
      const top = clamp(centerY - cardH / 2, safeTop, vh - cardH - margin);
      const fits = rawLeft >= margin;
      const left = fits ? rawLeft : clamp(rawLeft, margin, vw - cardW - margin);
      return {
        side,
        arrowSide: "right",
        top,
        left,
        fitsViewport: fits,
        overlapArea: calcOverlap(top, left),
      };
    };

    // Prefer lateral placement for tall or side-rail elements, vertical for regular inputs/buttons
    const order: Candidate["side"][] =
      ringH > vh * 0.4 || ringW < vw * 0.36
        ? ["right", "left", "bottom", "top"]
        : ["bottom", "top", "right", "left"];

    const candidates = order.map(makeCandidate);

    // 1) First choice: strictly fits inside viewport AND has zero overlap with the ring
    let chosen =
      candidates.find((c) => c.fitsViewport && c.overlapArea === 0) ||
      // 2) Second choice: zero overlap even if slightly tight against viewport edge
      candidates.find((c) => c.overlapArea === 0) ||
      // 3) Fallback on tiny mobile screens with giant blocks: smallest overlap area
      candidates.reduce((best, cur) =>
        cur.overlapArea < best.overlapArea ? cur : best
      );

    // Extra safeguard: if chosen still overlapped (giant element in small viewport),
    // try pinning card to whichever viewport edge has the largest free strip outside the ring
    if (chosen.overlapArea > 0) {
      const freeBelow = vh - forbid.bottom;
      const freeAbove = forbid.top - safeTop;
      const freeRight = vw - forbid.right;
      const freeLeft = forbid.left;
      const maxFree = Math.max(freeBelow, freeAbove, freeRight, freeLeft);
      if (maxFree === freeRight && freeRight > 120) {
        chosen = {
          ...chosen,
          arrowSide: "left",
          left: Math.min(vw - cardW - margin, forbid.right + gap),
        };
      } else if (maxFree === freeLeft && freeLeft > 120) {
        chosen = {
          ...chosen,
          arrowSide: "right",
          left: Math.max(margin, forbid.left - cardW - gap),
        };
      } else if (maxFree === freeBelow) {
        chosen = {
          ...chosen,
          arrowSide: "top",
          top: Math.max(safeTop, vh - cardH - margin),
        };
      } else {
        chosen = {
          ...chosen,
          arrowSide: "bottom",
          top: safeTop,
        };
      }
    }

    const isHorizontalArrow =
      chosen.arrowSide === "left" || chosen.arrowSide === "right";
    const arrowOffset = isHorizontalArrow
      ? clamp(centerY - chosen.top - 7, 20, cardH - 34)
      : clamp(centerX - chosen.left - 7, 20, cardW - 34);

    return {
      top: Math.round(chosen.top),
      left: Math.round(chosen.left),
      arrowSide: chosen.arrowSide,
      arrowOffset: Math.round(arrowOffset),
      isHorizontalArrow,
    };
  }, [spotRect, cardSize]);

  const roleDef = user ? ROLE_DEFINITIONS[user.role] : null;
  const activeMood: LumaMood = isThinking
    ? "thinking"
    : canGuideHere && spotlightActive && currentSpotStep
    ? currentSpotStep.mood
    : guideOpen && mood === "idle"
    ? "wave"
    : mood;

  // En /login y /register el bot no aparece en absoluto
  if (isAuthPage) return null;

  return (
    <>
      {/* ====================================================================
          SEÑALADOR VISUAL EN VIVO SOBRE PASOS Y RESÚMENES (SOLO INTERIORES LOGUEADOS)
          ==================================================================== */}
      {canGuideHere && spotlightActive && currentSpotStep && spotRect && spotlightCardLayout && (
        <>
          <div
            className="luma-spotlight-ring no-print"
            data-mode={effectiveSpotlightMode}
            aria-hidden="true"
            style={{
              top: Math.max(4, spotRect.top - 6),
              left: Math.max(4, spotRect.left - 6),
              width: Math.min(window.innerWidth - 8, spotRect.width + 12),
              height: spotRect.height + 12,
            }}
          >
            <span className="luma-spotlight-tag">
              {effectiveSpotlightMode === "summaries" ? (
                <BarChart3 className="h-3 w-3" />
              ) : (
                <Crosshair className="h-3 w-3" />
              )}
              {effectiveSpotlightMode === "summaries"
                ? es
                  ? `Luma · Resumen ${Math.min(spotlightIndex + 1, activeSpotlightSteps.length)} de ${activeSpotlightSteps.length}`
                  : `Luma · Summary ${Math.min(spotlightIndex + 1, activeSpotlightSteps.length)} of ${activeSpotlightSteps.length}`
                : es
                ? `Luma · Paso ${Math.min(spotlightIndex + 1, activeSpotlightSteps.length)} de ${activeSpotlightSteps.length}`
                : `Luma · Step ${Math.min(spotlightIndex + 1, activeSpotlightSteps.length)} of ${activeSpotlightSteps.length}`}
            </span>
          </div>

          <aside
            ref={cardRef}
            role="dialog"
            aria-label={
              effectiveSpotlightMode === "summaries"
                ? es
                  ? "Explicación de resúmenes de Luma"
                  : "Luma summary explanation"
                : es
                ? "Guía paso a paso de Luma"
                : "Luma step-by-step guide"
            }
            className="luma-spotlight-card no-print"
            data-mode={effectiveSpotlightMode}
            style={{
              top: spotlightCardLayout.top,
              left: spotlightCardLayout.left,
            }}
          >
            <span
              className="luma-spotlight-arrow"
              data-side={spotlightCardLayout.arrowSide}
              style={
                spotlightCardLayout.isHorizontalArrow
                  ? { top: spotlightCardLayout.arrowOffset }
                  : { left: spotlightCardLayout.arrowOffset }
              }
              aria-hidden="true"
            />

            <div className="flex items-start gap-3">
              <LumaRobot size={50} mood={currentSpotStep.mood} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-vault-primary-ink">
                    {effectiveSpotlightMode === "summaries"
                      ? es
                        ? `Resúmenes · ${Math.min(spotlightIndex + 1, activeSpotlightSteps.length)} / ${activeSpotlightSteps.length}`
                        : `Summaries · ${Math.min(spotlightIndex + 1, activeSpotlightSteps.length)} / ${activeSpotlightSteps.length}`
                      : `Luma · ${Math.min(spotlightIndex + 1, activeSpotlightSteps.length)} / ${activeSpotlightSteps.length}`}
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
              <div className="flex flex-wrap items-center gap-1.5">
                {effectiveSpotlightMode === "steps" ? (
                  <>
                    <button
                      type="button"
                      onClick={focusCurrentField}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded border border-vault-border-strong bg-vault-elevated px-2.5 text-xs font-semibold text-vault-text hover:brightness-95"
                    >
                      <Crosshair className="h-3.5 w-3.5" />
                      <span>{es ? "Enfocar" : "Focus"}</span>
                    </button>
                    {visibleSummarySteps.length > 0 && (
                      <button
                        type="button"
                        onClick={() => startSpotlightAt(0, "summaries")}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded border border-vault-border bg-vault-surface px-2.5 text-xs font-semibold text-vault-muted hover:border-vault-border-strong hover:text-vault-text"
                      >
                        <BarChart3 className="h-3.5 w-3.5" />
                        <span>{es ? "Resúmenes" : "Summaries"}</span>
                      </button>
                    )}
                  </>
                ) : (
                  visibleSteps.length > 0 && (
                    <button
                      type="button"
                      onClick={() => startSpotlightAt(0, "steps")}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded border border-vault-border-strong bg-vault-elevated px-2.5 text-xs font-semibold text-vault-text hover:brightness-95"
                    >
                      <Crosshair className="h-3.5 w-3.5" />
                      <span>{es ? "Ir a los pasos" : "Go to steps"}</span>
                    </button>
                  )
                )}
              </div>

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

                {spotlightIndex < activeSpotlightSteps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setSpotlightIndex((i) =>
                        Math.min(activeSpotlightSteps.length - 1, i + 1)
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
          LANZADOR FLOTANTE DE LUMA (EN TODA LA WEB · ESQUINA INFERIOR IZQUIERDA,
          O DERECHA EN /dashboard PARA NO TAPAR EL ÍNDICE LATERAL LILA)
          ==================================================================== */}
      <div
        className="luma-dock no-print"
        data-side={pathname === "/dashboard" ? "right" : "left"}
      >
        <AnimatePresence>
          {showNudge && !guideOpen && !spotlightActive && canGuideHere && (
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
                    ? "¿Te guío paso a paso en esta pantalla o te explico qué indican los resúmenes?"
                    : "Want a step-by-step walkthrough or an explanation of what the summaries mean?"}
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
              <div className="mt-2.5 flex flex-col gap-1.5">
                {visibleSteps.length > 0 && (
                  <button
                    type="button"
                    onClick={() => startSpotlightAt(0, "steps")}
                    className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded bg-vault-primary px-3 text-xs font-bold text-vault-on-primary hover:brightness-105"
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                    <span>
                      {es ? "Guíame en esta pantalla" : "Guide me on this screen"}
                    </span>
                  </button>
                )}
                {visibleSummarySteps.length > 0 && (
                  <button
                    type="button"
                    onClick={() => startSpotlightAt(0, "summaries")}
                    className="inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded border border-vault-text bg-vault-surface px-3 text-xs font-bold text-vault-text hover:bg-vault-bg"
                  >
                    <BarChart3 className="h-3.5 w-3.5" />
                    <span>
                      {es ? "Explicar los resúmenes" : "Explain the summaries"}
                    </span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => {
            dismissNudge();
            if (canGuideHere && spotlightActive) {
              setSpotlightActive(false);
            }
            setGuideOpen(!guideOpen);
            setMood(!guideOpen ? "wave" : "idle");
          }}
          aria-expanded={guideOpen}
          aria-label={
            canGuideHere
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
                {canGuideHere
                  ? spotlightActive
                    ? effectiveSpotlightMode === "summaries"
                      ? es
                        ? "Resúmenes"
                        : "Summaries"
                      : es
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
              {canGuideHere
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
            data-side={pathname === "/dashboard" ? "right" : "left"}
          >
            {/* Cabecera del panel con Luma animado */}
            <div className="flex items-center justify-between gap-2 border-b border-vault-border bg-vault-elevated px-4 py-3">
              <div className="flex items-center gap-2.5">
                <LumaRobot size={44} mood={activeMood} />
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-bold text-vault-text">
                    <span>Luma</span>
                    <span className="rounded bg-vault-primary px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-vault-on-primary">
                      {canGuideHere
                        ? es
                          ? "Guía activa"
                          : "Live guide"
                        : es
                        ? "Preguntas"
                        : "Q&A"}
                    </span>
                  </div>
                  <p className="text-[11px] text-vault-muted">
                    {canGuideHere && roleDef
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

            {/* Selector de pestañas SOLO en pantallas interiores con sesión iniciada (en la portada solo preguntas) */}
            {canGuideHere && (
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
                PESTAÑA 1 (SOLO INTERIORES CON SESIÓN): GUÍA COMPLETA + RESÚMENES
                ============================================================== */}
            {canGuideHere && activeTab === "steps" ? (
              <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
                <div className="rounded border-l-2 border-vault-primary bg-vault-elevated p-3">
                  <div className="font-bold text-vault-text">{screenTitle}</div>
                  <p className="mt-1 leading-relaxed text-vault-muted">
                    {visibleSteps.length > 0
                      ? es
                        ? `Detecté ${visibleSteps.length} pasos para completar esta sección${
                            visibleSummarySteps.length > 0
                              ? ` y ${visibleSummarySteps.length} bloques de resumen.`
                              : "."
                          }`
                        : `Found ${visibleSteps.length} steps to complete this section${
                            visibleSummarySteps.length > 0
                              ? ` and ${visibleSummarySteps.length} summary blocks.`
                              : "."
                          }`
                      : es
                      ? "Esta vista ya está lista. Elige a qué sección quieres ir y te acompaño paso a paso."
                      : "This view is all set. Pick a section below and I'll guide you step by step."}
                  </p>

                  <div className="mt-3 flex flex-col gap-2">
                    {visibleSteps.length > 0 && (
                      <button
                        type="button"
                        onClick={() => startSpotlightAt(0, "steps")}
                        className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded bg-vault-primary px-3.5 text-xs font-bold text-vault-on-primary hover:brightness-105"
                      >
                        <Crosshair className="h-4 w-4" />
                        <span>
                          {es
                            ? "Guíame en esta pantalla"
                            : "Guide me on this screen"}
                        </span>
                      </button>
                    )}

                    {visibleSummarySteps.length > 0 && (
                      <button
                        type="button"
                        onClick={() => startSpotlightAt(0, "summaries")}
                        className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded border-2 border-vault-text bg-vault-surface px-3.5 text-xs font-bold text-vault-text transition hover:bg-vault-bg"
                      >
                        <BarChart3 className="h-4 w-4" />
                        <span>
                          {es
                            ? "Explicar los resúmenes"
                            : "Explain the summaries"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Lista 1: TODOS los pasos necesarios para completar esta sección */}
                {visibleSteps.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-vault-muted">
                      {es
                        ? "Pasos para completar esta sección:"
                        : "Steps to complete this section:"}
                    </div>
                    {visibleSteps.map((step, idx) => (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => startSpotlightAt(idx, "steps")}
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

                {/* Lista 2: Qué indican los resúmenes de esta pantalla */}
                {visibleSummarySteps.length > 0 && (
                  <div className="space-y-2 border-t border-vault-border pt-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-vault-muted">
                      <BarChart3 className="h-3.5 w-3.5" />
                      <span>
                        {es
                          ? "Qué indican los resúmenes:"
                          : "What the summaries mean:"}
                      </span>
                    </div>
                    {visibleSummarySteps.map((step, idx) => (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => startSpotlightAt(idx, "summaries")}
                        className="flex w-full items-start gap-2.5 rounded border border-vault-border bg-vault-surface p-2.5 text-left transition hover:border-vault-text hover:bg-vault-elevated"
                      >
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-vault-text font-mono text-xs font-bold text-vault-bg">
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
                        <BarChart3 className="mt-1 h-3.5 w-3.5 shrink-0 text-vault-text" />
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
