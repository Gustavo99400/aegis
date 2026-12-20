"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Upload, RotateCcw } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useMockVaults } from "@/context/MockVaultContext";
import { HashBlock, VaultButton } from "@/components/ui/Primitives";
import AutoReleaseCountdown from "@/components/AutoReleaseCountdown";
import { sha256Hex } from "@/lib/crypto";
import { formatReflectorLocalEquivalent } from "@/lib/reflector-fx";

/* ==========================================================================
   Landing · "Talonario" (see /DESIGN.md)
   Facts come from the README only: 0.5% fee on released money, 0% on refunds,
   ~5 s settlement on Stellar, USDC, review window, arbiter, local currencies.
   The agreement in the hero is sample data and is labelled as such.
   ========================================================================== */

const FEE_RATE = 0.005;

type StubState = "paid" | "review" | "held";

interface HeroStub {
  n: number;
  title: { es: string; en: string };
  amount: number;
  state: StubState;
}

const HERO_STUBS: HeroStub[] = [
  { n: 1, title: { es: "Investigación y arquitectura", en: "Research and architecture" }, amount: 1200, state: "paid" },
  { n: 2, title: { es: "Diseño de interfaz", en: "Interface design" }, amount: 2400, state: "review" },
  { n: 3, title: { es: "Prototipo y entrega final", en: "Prototype and handoff" }, amount: 1400, state: "held" },
];

const COPY = {
  es: {
    h1: "Cobra por entregas a clientes de cualquier país",
    lede:
      "El cliente deposita el monto acordado en una bóveda Soroban antes de que empieces. Cada entrega se paga cuando la aprueba; si vence el plazo de revisión sin respuesta ni disputa, tu cuenta solicita la liberación en cadena. Tarifa propuesta de 0,5%.",
    ctaPrimary: "Crear un acuerdo",
    ctaSecondary: "Ver cómo funciona",
    facts: "4,85 s observados en Testnet (sujeto a red) · Reembolsos sin tarifa",
    testnetLink: "Ver pruebas en Testnet",
    sample: "Ejemplo",
    agreement: "Acuerdo",
    agreementTitle: "Rediseño de la app de reservas",
    payer: "Paga",
    payerName: "Costa Verde Hotels · Miami",
    payee: "Cobra",
    payeeName: "Estudio Pampa · Lima",
    deposited: "Depositado en el contrato",
    stubPaid: "Pagado",
    stubReview: "En revisión",
    stubHeld: "Resguardado",
    received: "recibidos",
    reviewNote: "Si no responde, la cobras en 2 d 14 h",
    heldNote: "Se activa al registrar la entrega 2",
    approve: "Aprobar como cliente",
    reset: "Reiniciar ejemplo",
    paidOf: (paid: string, total: string) => `Pagado ${paid} de ${total}`,
    howTitle: "Cómo se mueve el dinero.",
    howMuted: "En cada paso sabes dónde está.",
    how: [
      {
        title: "Depósito",
        body: "El cliente deposita el total en activos digitales sobre Stellar, como USDC. El dinero queda en el contrato de Aegis, no en la cuenta de una empresa.",
      },
      {
        title: "Entrega",
        body: "Registras cada entrega con la huella SHA-256 de tu archivo, que se queda en tu equipo. La huella acredita que es exactamente ese archivo, no su calidad.",
      },
      {
        title: "Revisión",
        body: "El cliente aprueba o abre una disputa. Si vence el plazo pactado (por ejemplo, 5 días), tu cuenta o un relayer autorizado envía claim_auto_release y cobras esa parte.",
      },
      {
        title: "Pago",
        body: "Esa parte llega a tu billetera (4,85 s observados en Testnet), menos la tarifa propuesta de 0,5%. La tarifa de red de Stellar va aparte.",
      },
    ],
    feeTitle: "Lo que cuesta.",
    feeMuted: "Tarifa propuesta de 0,5% al liberar; los reembolsos no pagan.",
    feeLabel: "Monto del proyecto",
    feeRateLabel: "Escenario de referencia",
    feeProject: "Proyecto",
    feeReference: (r: number) => `Escenario de referencia (${r}%)`,
    feeAegis: "Tarifa propuesta Aegis (0,5%)",
    feeDiff: "Diferencia estimada",
    feeNote:
      "5%, 8% y 10% son escenarios de referencia de plataformas freelance según plan y método de retiro. No incluye la tarifa variable de red de Stellar ni el retiro a banco.",
    receipt: "Comparativo",
    proofTitle: "Prueba de entrega sin subir el archivo.",
    proofMuted: "Solo la huella va al contrato.",
    proofBody:
      "Cuando registras una entrega, tu navegador calcula la huella SHA-256 del archivo. Esa huella queda en el contrato con la fecha; con el archivo original, cualquiera puede comprobar que coincide. Acredita coincidencia e integridad, no la calidad del trabajo. Pruébalo: aquí no se sube nada.",
    proofDrop: "Elige o arrastra cualquier archivo",
    proofSample: "Usar un archivo de ejemplo",
    proofVerify: "Ir a Verificar archivo",
    timerTitle: "Si el cliente no responde.",
    timerMuted: "Vence el plazo y cobras esa entrega.",
    timerBody:
      "Al registrar una entrega empieza el plazo de revisión que acordaron al crear el acuerdo. Si termina sin aprobación ni disputa, tu cuenta (o un relayer autorizado) envía claim_auto_release y el contrato verifica la fecha del ledger. En Testnet lo probamos con un plazo de 60 segundos.",
    roleFreelancer: "Vista de quien cobra",
    roleClient: "Vista de quien paga",
    whoTitle: "Para quién es",
    who: [
      {
        role: "Freelancers",
        body: "Diseño, desarrollo, edición o consultoría para clientes de otro país. Empiezas con el dinero ya depositado.",
      },
      {
        role: "Estudios y agencias",
        body: "Divides un contrato grande en etapas, cada una con su monto, su plazo y su comprobante de entrega.",
      },
      {
        role: "Clientes",
        body: "Pagas cada etapa cuando la revisas. Si algo no cuadra, abres una disputa y decide el árbitro que eligieron juntos.",
      },
    ],
    faqTitle: "Preguntas frecuentes",
    faqs: [
      {
        q: "¿Dónde está el dinero mientras trabajo?",
        a: "En el contrato de Aegis sobre Stellar. Solo se mueve cuando el cliente aprueba una entrega, cuando vence el plazo de revisión o cuando el árbitro resuelve una disputa.",
      },
      {
        q: "¿Qué pasa si no estamos de acuerdo con una entrega?",
        a: "Cualquiera de los dos abre una disputa antes de que venza el plazo. Esa entrega se congela y el árbitro que eligieron al crear el acuerdo decide cómo se reparte, en porcentajes.",
      },
      {
        q: "¿Aegis ve mis archivos?",
        a: "No. El navegador calcula la huella del archivo y solo esa huella se guarda. El archivo nunca sale de tu equipo.",
      },
      {
        q: "¿Cuánto cuesta?",
        a: "La tarifa propuesta es 0,5% de cada pago liberado. Los reembolsos al cliente no pagan. Las cinco operaciones históricas de Testnet registraron comisiones de red entre 0,0015192 y 1,5226423 XLM; el retiro a banco va aparte. Esta simulación no cobra red.",
      },
      {
        q: "¿En qué moneda veo los montos?",
        a: "En el activo del acuerdo y, como referencia informativa, en tu moneda: reales, pesos mexicanos, pesos argentinos y euros con cotización histórica del oráculo Reflector en Testnet (19/12/2026); soles y pesos colombianos como referencia local. No equivale a un retiro bancario.",
      },
      {
        q: "¿Está probado en la red?",
        a: "Sí, en Stellar Testnet: depósito, entregas, plazo de 60 segundos con claim_auto_release y verificación ZK. Cada transacción se puede abrir en Stellar Expert desde la página Testnet.",
      },
      {
        q: "¿Necesito saber de cripto?",
        a: "No. Puedes entrar con una passkey, la huella o el rostro de tu dispositivo, o conectar una billetera de Stellar como Freighter, xBull, LOBSTR o Albedo.",
      },
    ],
    ctaTitle: "Arma tu primer acuerdo.",
    ctaBody: "Defines las entregas, los montos y el plazo de revisión; el cliente deposita y empiezas.",
    ctaGuide: "Hacerlo con el asistente",
  },
  en: {
    h1: "Get paid per milestone by clients anywhere",
    lede:
      "Your client deposits the agreed amount into a Soroban vault before you start. Each milestone is paid when they approve it; if the review window ends with no reply and no dispute, your account requests the release on-chain. 0.5% proposed fee.",
    ctaPrimary: "Create an agreement",
    ctaSecondary: "See how it works",
    facts: "4.85 s observed on Testnet (network-dependent) · Refunds are free",
    testnetLink: "See the Testnet proof",
    sample: "Sample",
    agreement: "Agreement",
    agreementTitle: "Booking app redesign",
    payer: "Pays",
    payerName: "Costa Verde Hotels · Miami",
    payee: "Gets paid",
    payeeName: "Estudio Pampa · Lima",
    deposited: "Deposited in the contract",
    stubPaid: "Paid",
    stubReview: "In review",
    stubHeld: "Held",
    received: "received",
    reviewNote: "If they stay silent, claim it in 2 d 14 h",
    heldNote: "Starts once milestone 2 is delivered",
    approve: "Approve as the client",
    reset: "Reset sample",
    paidOf: (paid: string, total: string) => `Paid ${paid} of ${total}`,
    howTitle: "How the money moves.",
    howMuted: "At every step you know where it is.",
    how: [
      {
        title: "Deposit",
        body: "The client deposits the full amount in digital assets on Stellar, such as USDC. The money sits in the Aegis contract, not in a company account.",
      },
      {
        title: "Delivery",
        body: "You log each milestone with the SHA-256 fingerprint of your file, which stays on your device. It proves the file is exactly that one, not its quality.",
      },
      {
        title: "Review",
        body: "The client approves or opens a dispute. If the agreed window ends (say 5 days), your account or an authorized relayer sends claim_auto_release and you get that part.",
      },
      {
        title: "Payout",
        body: "That part reaches your wallet (4.85 s observed on Testnet), minus the 0.5% proposed fee. The Stellar network fee is separate.",
      },
    ],
    feeTitle: "What it costs.",
    feeMuted: "0.5% proposed fee on release; refunds are free.",
    feeLabel: "Project amount",
    feeRateLabel: "Reference scenario",
    feeProject: "Project",
    feeReference: (r: number) => `Reference scenario (${r}%)`,
    feeAegis: "Aegis proposed fee (0.5%)",
    feeDiff: "Estimated difference",
    feeNote:
      "5%, 8% and 10% are reference scenarios for freelance platforms depending on plan and payout method. Excludes the variable Stellar network fee and bank off-ramp.",
    receipt: "Comparison",
    proofTitle: "Proof of delivery without uploading the file.",
    proofMuted: "Only the fingerprint goes on-chain.",
    proofBody:
      "When you log a delivery, your browser computes the file's SHA-256 fingerprint. The fingerprint is stored in the contract with the date; anyone holding the original file can check that it matches. It proves match and integrity, not the quality of the work. Try it: nothing is uploaded here.",
    proofDrop: "Choose or drop any file",
    proofSample: "Use a sample file",
    proofVerify: "Go to Verify file",
    timerTitle: "If the client goes silent.",
    timerMuted: "The window closes and you claim that milestone.",
    timerBody:
      "Logging a delivery starts the review window you agreed on when creating the agreement. If it ends with no approval and no dispute, your account (or an authorized relayer) sends claim_auto_release and the contract checks the ledger time. On Testnet we tested it with a 60-second window.",
    roleFreelancer: "Payee view",
    roleClient: "Payer view",
    whoTitle: "Who it is for",
    who: [
      {
        role: "Freelancers",
        body: "Design, development, editing or consulting for clients abroad. You start with the money already deposited.",
      },
      {
        role: "Studios and agencies",
        body: "Split a large contract into stages, each with its amount, review window and proof of delivery.",
      },
      {
        role: "Clients",
        body: "Pay each stage once you have reviewed it. If something is off, open a dispute and the arbiter you both chose decides.",
      },
    ],
    faqTitle: "Questions",
    faqs: [
      {
        q: "Where is the money while I work?",
        a: "In the Aegis contract on Stellar. It only moves when the client approves a milestone, when the review window expires or when the arbiter settles a dispute.",
      },
      {
        q: "What if we disagree about a delivery?",
        a: "Either side opens a dispute before the window closes. That milestone is frozen and the arbiter chosen when the agreement was created splits it, in percentages.",
      },
      {
        q: "Does Aegis see my files?",
        a: "No. Your browser computes the file's fingerprint and only that is stored. The file never leaves your device.",
      },
      {
        q: "How much does it cost?",
        a: "The proposed fee is 0.5% of each released payment. Refunds to the client are free. The Stellar network fee (0.0015192–1.5226423 XLM across the five recorded operations) and bank off-ramp are separate.",
      },
      {
        q: "Which currency do I see amounts in?",
        a: "In the agreement's asset and, as an informative reference, in your currency: reais, Mexican pesos, Argentine pesos and euros with historical Reflector oracle quotes on Testnet (2026-12-19); soles and Colombian pesos as a local reference. It is not a bank withdrawal.",
      },
      {
        q: "Is it tested on-chain?",
        a: "Yes, on Stellar Testnet: deposit, deliveries, a 60-second window with claim_auto_release and ZK verification. Every transaction opens in Stellar Expert from the Testnet page.",
      },
      {
        q: "Do I need to know crypto?",
        a: "No. Sign in with a passkey, your device's fingerprint or face, or connect a Stellar wallet such as Freighter, xBull, LOBSTR or Albedo.",
      },
    ],
    ctaTitle: "Set up your first agreement.",
    ctaBody: "You define the milestones, the amounts and the review window; the client deposits and you start.",
    ctaGuide: "Do it with the assistant",
  },
} as const;

/** USDC amount with small cents, the way bank statements set money. */
function Money({ value, className = "" }: { value: number; className?: string }) {
  const [whole, cents] = value.toFixed(2).split(".");
  return (
    <span className={`font-mono tabular-nums ${className}`}>
      ${Number(whole).toLocaleString("en-US")}
      <span className="text-[0.62em] align-[0.32em]">.{cents}</span>
    </span>
  );
}

function SectionHeading({ title, muted, id }: { title: string; muted?: string; id?: string }) {
  return (
    <h2
      id={id}
      className="max-w-3xl font-display text-[2rem] font-extrabold leading-[1.05] text-vault-text sm:text-[2.75rem]"
    >
      {title} {muted && <span className="text-vault-muted">{muted}</span>}
    </h2>
  );
}

export default function LandingPage() {
  const { lang } = useLanguage();
  const { setGuideOpen } = useMockVaults();
  const c = COPY[lang];

  // Hero signature: approving milestone 2 tears its stub off and pays it.
  const [approved, setApproved] = useState(false);
  const stubs = HERO_STUBS.map((s) =>
    s.n === 2 && approved ? { ...s, state: "paid" as StubState } : s
  );
  const total = HERO_STUBS.reduce((sum, s) => sum + s.amount, 0);
  const paid = stubs.filter((s) => s.state === "paid").reduce((sum, s) => sum + s.amount, 0);

  // Fee comparison
  // Editable reference scenario (5 / 8 / 10 %), as in the team's pitch (slide 13)
  const [amount, setAmount] = useState(500);
  const [refRatePct, setRefRatePct] = useState<5 | 8 | 10>(8);
  const referenceFee = (amount * refRatePct) / 100;
  const aegisFee = amount * FEE_RATE;

  // Local SHA-256 demo
  const [demoHash, setDemoHash] = useState(
    "e60ea78b2e2ff68e1d27b5ebbaa6a3fac8b21236eea473b490d4f353c2f30119"
  );
  const [demoFileName, setDemoFileName] = useState("Copia testnet · Entrega-01-Identidad-Visual-Estudio-Lima.pdf · original no incluido");

  const [previewRole, setPreviewRole] = useState<"freelancer" | "client">("freelancer");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [fileError, setFileError] = useState("");
  const processFile = async (file?: File) => {
    if (!file) return;
    setFileError("");
    try {
    const digest = await sha256Hex(await file.arrayBuffer());
    const size =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    setDemoFileName(`${file.name} · ${size}`);
    setDemoHash(digest);
    } catch { setFileError(lang === "es" ? "No se pudo leer el archivo. Vuelve a elegirlo." : "The file could not be read. Choose it again."); }
  };

  const handleSampleClick = async () => {
    const name = `entrega-${Date.now()}.fig`;
    setDemoFileName(`${name} · 12.4 MB`);
    setDemoHash(await sha256Hex(name));
  };

  const stateLabel: Record<StubState, string> = {
    paid: c.stubPaid,
    review: c.stubReview,
    held: c.stubHeld,
  };
  const stateTone: Record<StubState, string> = {
    paid: "text-vault-success border-vault-success/40 bg-vault-success/10",
    review: "text-vault-cyan border-vault-cyan/40 bg-vault-cyan/10",
    held: "text-vault-amber border-vault-amber/40 bg-vault-amber/10",
  };

  return (
    <div className="overflow-x-hidden">
      {/* ================================================================
          HERO: the offer on the left, the product itself on the right
          ================================================================ */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 sm:pt-20 lg:pb-28">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="vault-enter lg:col-span-6 lg:pt-6">
            <h1 className="font-display text-[2.75rem] font-extrabold leading-[0.98] text-vault-text sm:text-[4rem] lg:text-[3.75rem] xl:text-[4.5rem]">
              {c.h1}
            </h1>
            <p className="mt-6 max-w-[56ch] text-[17px] leading-relaxed text-vault-muted">
              {c.lede}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/vaults/new">
                <VaultButton
                  variant="primary"
                  size="lg"
                  icon={<ArrowRight className="h-4 w-4" strokeWidth={2} />}
                >
                  {c.ctaPrimary}
                </VaultButton>
              </Link>
              <a
                href="#como-funciona"
                className="vault-press inline-flex min-h-[52px] items-center rounded-2xl border border-vault-border-strong px-5 text-[15px] font-semibold text-vault-text hover:bg-vault-elevated"
              >
                {c.ctaSecondary}
              </a>
            </div>
            <p className="mt-6 text-sm text-vault-muted">
              {c.facts} ·{" "}
              <Link
                href="/testnet"
                className="font-medium text-vault-text underline decoration-vault-primary/60 underline-offset-4 hover:decoration-vault-primary"
              >
                {c.testnetLink}
              </Link>
            </p>
          </div>

          {/* The agreement, as the app shows it (sample data, labelled) */}
          <div className="lg:col-span-6">
            <article
              aria-label={`${c.agreement}: ${c.agreementTitle} (${c.sample})`}
              className="vault-card overflow-hidden rounded-3xl"
            >
              <header className="border-b border-vault-border px-5 py-4 sm:px-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs font-medium text-vault-primary-ink">
                    {c.agreement} N.º 0142
                  </span>
                  <span className="rounded-md border border-vault-border px-1.5 py-0.5 text-[11px] font-medium text-vault-muted">
                    {c.sample}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-extrabold text-vault-text">
                  {c.agreementTitle}
                </h3>
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                  <div className="flex gap-2">
                    <dt className="text-vault-muted">{c.payer}</dt>
                    <dd className="font-medium text-vault-text">{c.payerName}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="text-vault-muted">{c.payee}</dt>
                    <dd className="font-medium text-vault-text">{c.payeeName}</dd>
                  </div>
                </dl>
              </header>

              <ol aria-live="polite">
                {stubs.map((s, i) => (
                  <li
                    key={s.n}
                    className={`relative grid grid-cols-[3.25rem_1fr_auto] items-start gap-x-3 px-5 py-4 transition-colors duration-500 sm:px-6 ${
                      i > 0 ? "vault-perforation-h" : ""
                    } ${s.n === 2 && approved ? "bg-vault-success/[0.06]" : ""}`}
                  >
                    <span className="pt-0.5 font-mono text-xs text-vault-muted">N.º {s.n}</span>
                    <div className="min-w-0">
                      <p className="font-medium text-vault-text">{s.title[lang]}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${stateTone[s.state]}`}
                        >
                          {stateLabel[s.state]}
                        </span>
                        <span className="text-xs text-vault-muted">
                          {s.state === "paid" ? (
                            <>
                              <Money value={s.amount * (1 - FEE_RATE)} /> {c.received}
                            </>
                          ) : s.state === "review" ? (
                            c.reviewNote
                          ) : (
                            c.heldNote
                          )}
                        </span>
                      </div>
                      {s.state === "review" && (
                        <button
                          type="button"
                          onClick={() => setApproved(true)}
                          className="vault-press mt-3 inline-flex min-h-[36px] items-center rounded-xl bg-vault-text px-3 text-xs font-semibold text-vault-bg hover:bg-vault-text/85"
                        >
                          {c.approve}
                        </button>
                      )}
                    </div>
                    <Money value={s.amount} className="pt-0.5 text-[15px] font-medium text-vault-text" />
                  </li>
                ))}
              </ol>

              <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-vault-border bg-vault-elevated/60 px-5 py-3.5 text-sm sm:px-6">
                <div>
                  <span className="font-medium text-vault-text">
                    {c.paidOf(`$${paid.toLocaleString("en-US")}`, `$${total.toLocaleString("en-US")}`)}
                  </span>
                  <span className="ml-2 text-vault-muted">
                    ≈ {formatReflectorLocalEquivalent(paid, "PEN")} · ref.
                  </span>
                </div>
                {approved ? (
                  <button
                    type="button"
                    onClick={() => setApproved(false)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-vault-muted hover:text-vault-text"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {c.reset}
                  </button>
                ) : (
                  <span className="text-xs text-vault-muted">
                    {c.deposited}: <Money value={total} />
                  </span>
                )}
              </footer>
            </article>
          </div>
        </div>
      </section>

      {/* ================================================================
          HOW THE MONEY MOVES: one line, four stations
          ================================================================ */}
      <section
        aria-labelledby="como-funciona"
        className="scroll-mt-20 border-t border-vault-border"
      >
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <SectionHeading id="como-funciona" title={c.howTitle} muted={c.howMuted} />
          <ol className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-4 md:gap-6">
            {c.how.map((step, i) => {
              const dot = ["bg-vault-amber", "bg-vault-cyan", "bg-vault-text", "bg-vault-success"][i];
              return (
                <li key={step.title} className="relative md:pt-8">
                  {/* the shared rail */}
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 top-[5px] hidden h-px bg-vault-border-strong md:block"
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-0 hidden h-[11px] w-[11px] rounded-full md:block ${dot}`}
                  />
                  <p className="font-mono text-xs text-vault-muted">0{i + 1}</p>
                  <h3 className="mt-2 font-display text-2xl font-extrabold text-vault-text">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-[34ch] text-[15px] leading-relaxed text-vault-muted">
                    {step.body}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ================================================================
          WHAT IT COSTS: a receipt you can move
          ================================================================ */}
      <section className="border-t border-vault-border">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-5">
            <SectionHeading title={c.feeTitle} muted={c.feeMuted} />
            <div className="mt-10">
              <div className="mb-3 flex items-baseline justify-between gap-4">
                <label htmlFor="fee-amount" className="text-sm font-medium text-vault-muted">
                  {c.feeLabel}
                </label>
                <Money value={amount} className="text-3xl font-medium text-vault-text" />
              </div>
              <input
                id="fee-amount"
                type="range"
                min={250}
                max={10000}
                step={250}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="vault-slider w-full"
              />
              <div className="mt-2 flex justify-between font-mono text-[11px] text-vault-muted">
                <span>$250</span>
                <span>$5,000</span>
                <span>$10,000</span>
              </div>
              <div className="mt-8">
                <p className="mb-2 text-sm font-medium text-vault-muted">{c.feeRateLabel}</p>
                <div role="group" aria-label={c.feeRateLabel} className="inline-flex rounded-2xl border border-vault-border p-1">
                  {([5, 8, 10] as const).map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      aria-pressed={refRatePct === rate}
                      onClick={() => setRefRatePct(rate)}
                      className={`min-h-[40px] min-w-[56px] rounded-xl px-3 font-mono text-sm font-medium transition-colors ${
                        refRatePct === rate ? "bg-vault-text text-vault-bg" : "text-vault-muted hover:text-vault-text"
                      }`}
                    >
                      {rate}%
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <div className="vault-card rounded-3xl">
              <div className="flex items-center justify-between px-6 pb-3 pt-5">
                <span className="font-mono text-xs text-vault-primary-ink">{c.receipt}</span>
                <span className="font-mono text-xs text-vault-muted">USDC</span>
              </div>
              <dl className="vault-perforation-h px-6 py-2 text-[15px]">
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-vault-muted">{c.feeProject}</dt>
                  <dd><Money value={amount} className="text-vault-text" /></dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-vault-border py-3">
                  <dt className="text-vault-muted">{c.feeReference(refRatePct)}</dt>
                  <dd className="text-vault-danger">
                    −<Money value={referenceFee} />
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t border-vault-border py-3">
                  <dt className="text-vault-muted">{c.feeAegis}</dt>
                  <dd className="text-vault-text">
                    −<Money value={aegisFee} />
                  </dd>
                </div>
              </dl>
              <div className="flex items-baseline justify-between gap-4 border-t-2 border-vault-text px-6 py-4">
                <span className="font-semibold text-vault-text">{c.feeDiff}</span>
                <Money value={referenceFee - aegisFee} className="text-2xl font-semibold text-vault-success" />
              </div>
            </div>
            <p className="mt-4 max-w-[60ch] text-xs leading-relaxed text-vault-muted">{c.feeNote}</p>
          </div>
        </div>
      </section>

      {/* ================================================================
          PROOF OF DELIVERY: real SHA-256 in the browser
          ================================================================ */}
      <section className="border-t border-vault-border">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-5">
            <SectionHeading title={c.proofTitle} muted={c.proofMuted} />
            <p className="mt-6 max-w-[56ch] text-[15px] leading-relaxed text-vault-muted">
              {c.proofBody}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSampleClick}
                className="vault-press inline-flex min-h-[44px] items-center rounded-2xl border border-vault-border-strong px-4 text-sm font-medium text-vault-text hover:bg-vault-elevated"
              >
                {c.proofSample}
              </button>
              <Link
                href="/verify"
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl px-3 text-sm font-medium text-vault-text underline decoration-vault-border-strong underline-offset-4 hover:decoration-vault-text"
              >
                {c.proofVerify}
              </Link>
            </div>
          </div>

          <div className="space-y-3 lg:col-span-6 lg:col-start-7">
            <label onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); void processFile(e.dataTransfer.files[0]); }} className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-vault-border-strong bg-vault-surface p-6 text-center transition-colors hover:bg-vault-elevated/60">
              <Upload className="h-5 w-5 text-vault-text" strokeWidth={1.75} />
              <span className="mt-3 font-medium text-vault-text">{c.proofDrop}</span>
              <span className="mt-1 font-mono text-xs text-vault-muted">{demoFileName}</span>
              <input type="file" onChange={e => void processFile(e.target.files?.[0])} className="sr-only" />
            </label>
            {fileError && <p role="alert" className="text-sm text-vault-danger">{fileError}</p>}
            <HashBlock value={demoHash} showIdenticon />
          </div>
        </div>
      </section>

      {/* ================================================================
          IF THE CLIENT GOES SILENT: the review window
          ================================================================ */}
      <section className="border-t border-vault-border">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <SectionHeading title={c.timerTitle} muted={c.timerMuted} />
              <p className="mt-6 max-w-[60ch] text-[15px] leading-relaxed text-vault-muted">
                {c.timerBody}
              </p>
            </div>
            <div
              role="group"
              aria-label={lang === "es" ? "Vista" : "View"}
              className="flex rounded-2xl border border-vault-border p-1"
            >
              {(["freelancer", "client"] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  aria-pressed={previewRole === role}
                  onClick={() => setPreviewRole(role)}
                  className={`min-h-[40px] rounded-xl px-3.5 text-sm font-medium transition-colors ${
                    previewRole === role ? "bg-vault-text text-vault-bg" : "text-vault-muted hover:text-vault-text"
                  }`}
                >
                  {role === "freelancer" ? c.roleFreelancer : c.roleClient}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-10">
            <AutoReleaseCountdown
              variant={previewRole}
              amountUsdc={2400}
              deadlineIso={new Date(Date.now() + 62 * 3600 * 1000).toISOString()}
            />
          </div>
        </div>
      </section>

      {/* ================================================================
          WHO IT IS FOR: typographic columns, no icon cards
          ================================================================ */}
      <section className="border-t border-vault-border">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
          <SectionHeading title={c.whoTitle} />
          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
            {c.who.map((w) => (
              <div key={w.role} className="border-t-2 border-vault-text pt-5">
                <h3 className="font-display text-2xl font-extrabold text-vault-text">{w.role}</h3>
                <p className="mt-2 max-w-[38ch] text-[15px] leading-relaxed text-vault-muted">{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          QUESTIONS
          ================================================================ */}
      <section className="border-t border-vault-border">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-4">
            <SectionHeading title={c.faqTitle} />
          </div>
          <div className="lg:col-span-8">
            <ul className="border-t border-vault-border">
              {c.faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <li key={item.q} className="border-b border-vault-border">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex min-h-[64px] w-full items-center justify-between gap-6 py-4 text-left text-[17px] font-semibold text-vault-text"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-vault-muted transition-transform duration-200 ease-out-strong ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        strokeWidth={1.75}
                      />
                    </button>
                    {isOpen && (
                      <p className="max-w-[64ch] pb-6 text-[15px] leading-relaxed text-vault-muted">
                        {item.a}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ================================================================
          CLOSE: the one ink band on the page
          ================================================================ */}
      <section className="px-4 pb-8 sm:px-6">
        <div className="mx-auto max-w-7xl rounded-3xl bg-vault-text px-6 py-16 text-vault-bg sm:px-12 lg:py-20">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h2 className="font-display text-[2.5rem] font-extrabold leading-[1] sm:text-[3.5rem]">
                {c.ctaTitle}
              </h2>
              <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-vault-bg/70">{c.ctaBody}</p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link href="/vaults/new">
                <VaultButton variant="primary" size="lg" icon={<ArrowRight className="h-4 w-4" strokeWidth={2} />}>
                  {c.ctaPrimary}
                </VaultButton>
              </Link>
              <button
                type="button"
                onClick={() => setGuideOpen(true)}
                className="vault-press inline-flex min-h-[52px] items-center rounded-2xl border border-vault-bg/30 px-5 text-[15px] font-semibold text-vault-bg hover:bg-vault-bg/10"
              >
                {c.ctaGuide}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
