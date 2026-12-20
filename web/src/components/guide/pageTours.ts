import type { UserRole } from "@/lib/auth";
import type { LumaMood } from "@/components/brand/LumaRobot";

export interface SpotlightTourStep {
  id: string;
  selector: string;
  mood: LumaMood;
  titleEs: string;
  titleEn: string;
  bodyEs: string;
  bodyEn: string;
  hintEs?: string;
  hintEn?: string;
}

/**
 * Devuelve pasos guiados con selectores reales del DOM para la pantalla actual,
 * adaptados al rol del usuario logueado. Solo se muestran pasos cuyo elemento
 * existe y está visible en este momento.
 */
export function getTourStepsForRoute(
  pathname: string,
  role: UserRole
): SpotlightTourStep[] {
  if (pathname === "/vaults/new") {
    return [
      // Paso 1: Participantes
      {
        id: "new-title",
        selector: "#project-title",
        mood: "pointing",
        titleEs: "Escribe el nombre del proyecto",
        titleEn: "Enter the project name",
        bodyEs:
          "Pon un título claro que identifique el trabajo para ambas partes (por ejemplo: Diseño de identidad y web).",
        bodyEn:
          "Use a clear title that identifies the work for both sides (e.g., Brand identity & website).",
        hintEs: "Obligatorio · Puedes dejar el ejemplo o escribir el tuyo",
        hintEn: "Required · Keep the sample or type your own",
      },
      {
        id: "new-counterparty",
        selector: "#counterparty-name",
        mood: "pointing",
        titleEs: "Indica quién es la otra persona",
        titleEn: "Name the other person",
        bodyEs:
          role === "client"
            ? "Escribe el nombre del profesional o estudio al que le vas a pagar por hitos."
            : "Escribe el nombre del cliente o empresa con quien harás el acuerdo.",
        bodyEn:
          role === "client"
            ? "Enter the freelancer or studio you will pay by milestone."
            : "Enter the client or company you are creating this agreement with.",
      },
      {
        id: "new-currency",
        selector: "#agreement-currency",
        mood: "pointing",
        titleEs: "Elige la moneda del acuerdo",
        titleEn: "Choose the agreement currency",
        bodyEs:
          "USDC representa dólares digitales (1 a 1 con USD). También puedes elegir EURC o XLM.",
        bodyEn:
          "USDC tracks USD 1:1. You can also choose EURC or XLM.",
      },
      {
        id: "new-contact",
        selector: "#counterparty-contact",
        mood: "pointing",
        titleEs: "Rellena el correo o código de cuenta",
        titleEn: "Fill in email or account ID",
        bodyEs:
          "Escribe un correo válido o cambia 'Tipo de contacto' a Cuenta si tienes su dirección Stellar G…",
        bodyEn:
          "Enter a valid email or switch Contact type to Account if you have their Stellar G… address.",
      },
      // Paso 2: Entregas (se detectan solo cuando el usuario está en paso 2)
      {
        id: "new-ms-title",
        selector: ".p-section input[required]:not([type='number']):not([type='date'])",
        mood: "pointing",
        titleEs: "Define el título de esta entrega",
        titleEn: "Set this delivery's title",
        bodyEs:
          "Describe concretamente qué entregable desbloquea este pago. Puedes añadir más entregas con el botón de arriba.",
        bodyEn:
          "Describe the concrete deliverable that unlocks this payout. Add more deliveries with the button above.",
      },
      {
        id: "new-ms-amount",
        selector: ".p-section input[type='number']",
        mood: "pointing",
        titleEs: "Escribe el importe de la entrega",
        titleEn: "Enter the delivery amount",
        bodyEs:
          "Debe ser mayor que cero. En el resumen lateral verás al instante el total, la comisión propuesta (0,5 %) y el neto.",
        bodyEn:
          "Must be greater than zero. The side summary updates total, proposed 0.5% fee, and net payout live.",
      },
      {
        id: "new-ms-date",
        selector: ".p-section input[type='date']",
        mood: "pointing",
        titleEs: "Elige la fecha estimada de entrega",
        titleEn: "Pick the estimated due date",
        bodyEs:
          "Sirve de referencia clara para ambas partes antes de empezar.",
        bodyEn: "Gives both sides a clear schedule reference before work starts.",
      },
      // Paso 3: Revisión
      {
        id: "new-review-window",
        selector: "form.p-form > label select",
        mood: "pointing",
        titleEs: "Define el plazo de revisión",
        titleEn: "Choose the review window",
        bodyEs:
          "Elige cuántos días tiene el cliente tras cada entrega (o usa '60 segundos' para probar el vencimiento en vivo).",
        bodyEn:
          "Pick how many days the client has after each delivery (or select '60 seconds' to test expiry live).",
      },
      // Paso 4: Confirmar / Freighter Testnet
      {
        id: "new-testnet-amount",
        selector: "#testnet-xlm-amount",
        mood: "pointing",
        titleEs: "Opcional: fondea en Testnet real con Freighter",
        titleEn: "Optional: fund live on Testnet with Freighter",
        bodyEs:
          "Si tienes Freighter en TESTNET, aquí eliges cuántos XLM de prueba enviar al contrato AegisCore real.",
        bodyEn:
          "With Freighter on TESTNET, choose how many test XLM to send to the live AegisCore contract.",
      },
      // Botón principal del paso actual
      {
        id: "new-submit",
        selector: ".p-actions.end button[type='submit']",
        mood: "celebrate",
        titleEs: "Pulsa aquí para avanzar o crear el acuerdo",
        titleEn: "Click here to continue or create the agreement",
        bodyEs:
          "Este botón te lleva al siguiente paso del formulario o guarda tu acuerdo listo para operar.",
        bodyEn:
          "This button moves to the next wizard step or creates your agreement ready for action.",
      },
    ];
  }

  if (pathname === "/dashboard") {
    return [
      {
        id: "dash-cta",
        selector: ".p-head .p-button",
        mood: "pointing",
        titleEs:
          role === "arbiter"
            ? "Abre tu Mesa Arbitral"
            : "Crea un nuevo acuerdo aquí",
        titleEn:
          role === "arbiter"
            ? "Open your Arbitration Desk"
            : "Create a new agreement here",
        bodyEs:
          role === "arbiter"
            ? "Como árbitro, aquí revisas disputas abiertas y decides el reparto imparcial."
            : "Inicia el asistente de 4 pasos para dividir un pago por entregas y fijar el plazo de revisión.",
        bodyEn:
          role === "arbiter"
            ? "As arbiter, review open disputes here and issue an impartial split ruling."
            : "Launch the 4-step wizard to split a payment into milestones and set the review window.",
      },
      {
        id: "dash-search",
        selector: ".p-toolbar input[type='search']",
        mood: "pointing",
        titleEs: "Busca acuerdos por nombre o persona",
        titleEn: "Search agreements by project or person",
        bodyEs:
          "Escribe cualquier parte del proyecto, contraparte o código (ej. VLT-500) para filtrar la lista al instante.",
        bodyEn:
          "Type any project title, counterparty, or code (e.g., VLT-500) to filter instantly.",
      },
      {
        id: "dash-filters",
        selector: ".p-filters",
        mood: "pointing",
        titleEs: "Filtra por estado",
        titleEn: "Filter by status",
        bodyEs:
          "Alterna entre Todos, Activos, Por revisar, En disputa y Pagados.",
        bodyEn: "Switch between All, Active, To review, Disputed, and Paid.",
      },
      {
        id: "dash-row",
        selector: ".p-list a.p-row",
        mood: "pointing",
        titleEs: "Abre un acuerdo para operar",
        titleEn: "Open an agreement to take action",
        bodyEs:
          "Haz clic en cualquier acuerdo para registrar entregas, aprobar pagos, revisar el reloj o ver el estado en Testnet.",
        bodyEn:
          "Click any agreement to log deliveries, approve payouts, check the countdown, or inspect Testnet state.",
      },
      {
        id: "dash-fiat",
        selector: ".p-side select",
        mood: "curious",
        titleEs: "Elige tu moneda de referencia local",
        titleEn: "Choose your local reference currency",
        bodyEs:
          "Cambia entre PEN, COP, BRL, MXN, ARS o EUR para ver la equivalencia informativa de tus acuerdos en USDC.",
        bodyEn:
          "Switch between PEN, COP, BRL, MXN, ARS, or EUR for informative USDC local equivalents.",
      },
    ];
  }

  if (pathname.startsWith("/vaults/")) {
    return [
      {
        id: "vault-summary",
        selector: ".p-summary",
        mood: "curious",
        titleEs: "¿Dónde está el dinero ahora?",
        titleEn: "Where is the money right now?",
        bodyEs:
          "Aquí ves en un vistazo cuánto sigue resguardado en medio y cuánto ya fue pagado.",
        bodyEn:
          "See at a glance how much stays safeguarded and how much has already been paid.",
      },
      {
        id: "vault-tabs",
        selector: ".p-filters[role='tablist']",
        mood: "pointing",
        titleEs: "Recorre las 5 vistas del acuerdo",
        titleEn: "Browse the 5 agreement tabs",
        bodyEs:
          "Entregas, Archivos SHA-256 registrados, Movimientos, Reglas del acuerdo y Ficha técnica de Testnet.",
        bodyEn:
          "Deliveries, logged SHA-256 Files, Activity log, Agreement Rules, and Testnet Technical Sheet.",
      },
      {
        id: "vault-action",
        selector:
          ".p-milestone .p-clock .p-actions, .p-milestone .p-split, .p-milestone button.p-button",
        mood: "pointing",
        titleEs:
          role === "client"
            ? "Tu acción como cliente"
            : role === "arbiter"
            ? "Resolución arbitral disponible"
            : "Tu acción como profesional",
        titleEn:
          role === "client"
            ? "Your action as client"
            : role === "arbiter"
            ? "Arbitration ruling available"
            : "Your action as freelancer",
        bodyEs:
          role === "client"
            ? "Cuando una entrega esté en revisión, aquí apruebas el pago o abres una disputa."
            : role === "arbiter"
            ? "Mueve el reparto en porcentajes y confirma tu fallo imparcial."
            : "Registra el archivo terminado (sin subirlo a internet) o solicita el cobro si venció el plazo.",
        bodyEn:
          role === "client"
            ? "When a delivery is under review, approve payout or open a dispute right here."
            : role === "arbiter"
            ? "Adjust the percentage split and confirm your impartial ruling."
            : "Log your completed file (without uploading it) or claim payout once the deadline passes.",
      },
      {
        id: "vault-side",
        selector: ".p-side",
        mood: "celebrate",
        titleEs: "Panel «Lo que sigue»",
        titleEn: "'Up next' sidebar",
        bodyEs:
          "Si en algún momento dudas qué hacer, este panel lateral resume siempre el próximo paso recomendado.",
        bodyEn:
          "Whenever you wonder what to do next, this sidebar always summarizes your recommended step.",
      },
    ];
  }

  if (pathname === "/arbiter") {
    return [
      {
        id: "arb-summary",
        selector: ".p-summary",
        mood: "curious",
        titleEs: "Resumen de casos arbitrales",
        titleEn: "Arbitration case summary",
        bodyEs:
          "Aquí ves cuántas disputas siguen abiertas, el total comprometido en USDC y cuántas ya resolviste.",
        bodyEn:
          "Track how many disputes are open, total USDC involved, and settled cases.",
      },
      {
        id: "arb-slider",
        selector: ".p-split input[type='range']",
        mood: "pointing",
        titleEs: "Ajusta el reparto imparcial (0 % a 100 %)",
        titleEn: "Adjust the impartial split (0% to 100%)",
        bodyEs:
          "Desliza este control para definir qué porcentaje cobra el profesional. El resto vuelve al cliente sin comisión.",
        bodyEn:
          "Slide to choose the professional's share. The remainder is refunded to the client with zero fee.",
      },
      {
        id: "arb-confirm",
        selector: ".p-split button.p-button",
        mood: "celebrate",
        titleEs: "Confirma la resolución del caso",
        titleEn: "Confirm the case ruling",
        bodyEs:
          "Tras revisar las cuentas de comisión, neto y devolución, pulsa aquí para cerrar la disputa y emitir el recibo.",
        bodyEn:
          "After verifying fee, net payout, and refund, click here to close the dispute and issue the receipt.",
      },
    ];
  }

  if (pathname === "/history") {
    return [
      {
        id: "hist-search",
        selector: ".p-toolbar input[type='search']",
        mood: "pointing",
        titleEs: "Busca cualquier movimiento o recibo",
        titleEn: "Search any record or receipt",
        bodyEs:
          "Filtra por proyecto, código de recibo o hash de transacción.",
        bodyEn: "Filter by project title, receipt ID, or transaction hash.",
      },
      {
        id: "hist-type",
        selector: ".p-toolbar select",
        mood: "pointing",
        titleEs: "Filtra por tipo de operación",
        titleEn: "Filter by record type",
        bodyEs:
          "Elige ver solo Depósitos, Entregas, Pagos aprobados, Cobros tras plazo o Repartos.",
        bodyEn:
          "Show only Deposits, Logged deliveries, Approved payments, Post-deadline claims, or Splits.",
      },
      {
        id: "hist-csv",
        selector: ".p-head button.p-button",
        mood: "celebrate",
        titleEs: "Descarga tu historial en CSV",
        titleEn: "Download your history as CSV",
        bodyEs:
          "Exporta exactamente los registros filtrados en formato compatible con Excel y Google Sheets.",
        bodyEn:
          "Exports the filtered records cleanly for Excel and Google Sheets.",
      },
    ];
  }

  if (pathname === "/verify") {
    return [
      {
        id: "ver-drop",
        selector: "main label",
        mood: "pointing",
        titleEs: "Arrastra o selecciona el archivo recibido",
        titleEn: "Drop or pick the received file",
        bodyEs:
          "El cálculo SHA-256 ocurre 100 % en tu navegador; el archivo jamás se sube a internet.",
        bodyEn:
          "SHA-256 is computed 100% inside your browser; your file is never uploaded.",
      },
      {
        id: "ver-hash",
        selector: "main form input[type='text']",
        mood: "pointing",
        titleEs: "O pega la huella SHA-256 manualmente",
        titleEn: "Or paste the SHA-256 fingerprint",
        bodyEs:
          "Pega el código de 64 caracteres y lo contrastaremos en vivo con el contrato AegisCore en Stellar Testnet.",
        bodyEn:
          "Paste the 64-character hash to verify it live against AegisCore on Stellar Testnet.",
      },
    ];
  }

  if (pathname === "/testnet") {
    return [
      {
        id: "tn-live",
        selector: "main section",
        mood: "pointing",
        titleEs: "Lectura en vivo desde Soroban Testnet",
        titleEn: "Live read from Soroban Testnet",
        bodyEs:
          "Este panel consulta get_deal() en tiempo real sobre AegisCore. Prueba cambiar entre Deal #1 y Deal #2.",
        bodyEn:
          "This card queries get_deal() live on AegisCore. Try switching between Deal #1 and Deal #2.",
      },
      {
        id: "tn-table",
        selector: "main table",
        mood: "celebrate",
        titleEs: "Hashes auditables en Stellar Expert",
        titleEn: "Auditable hashes on Stellar Expert",
        bodyEs:
          "Cada transacción ejecutada en Testnet (incluido el plazo de 60 s y la prueba ZK) enlaza directo al explorador.",
        bodyEn:
          "Every recorded Testnet tx (including the 60s timelock and ZK proof) links straight to the explorer.",
      },
    ];
  }

  if (pathname === "/settings") {
    return [
      {
        id: "set-name",
        selector: "main form input[type='text']",
        mood: "pointing",
        titleEs: "Actualiza tus datos de perfil",
        titleEn: "Update your profile details",
        bodyEs:
          "Edita aquí tu nombre visible o el nombre de tu estudio/empresa y luego pulsa Guardar.",
        bodyEn:
          "Edit your display name or studio/company here, then click Save.",
      },
      {
        id: "set-save",
        selector: "main form button[type='submit']",
        mood: "celebrate",
        titleEs: "Guarda tus cambios en la sesión",
        titleEn: "Save your changes to the session",
        bodyEs:
          "Al pulsar aquí se actualiza tu cookie de sesión firmada al instante.",
        bodyEn: "Clicking here updates your signed session cookie immediately.",
      },
    ];
  }

  // Portada "/" para usuarios logueados
  return [
    {
      id: "home-cta",
      selector: ".portada .hero .acciones .boton",
      mood: "pointing",
      titleEs: "Empieza un nuevo acuerdo aquí",
      titleEn: "Start a new agreement here",
      bodyEs:
        role === "arbiter"
          ? "Tienes sesión como Árbitro: puedes ir a «Mesa arbitral» en la barra superior para resolver casos."
          : "Ya tienes sesión activa. Pulsa aquí para abrir el asistente paso a paso y crear un acuerdo.",
      bodyEn:
        role === "arbiter"
          ? "You are signed in as Arbiter: open 'Arbiter desk' in the top bar to settle disputes."
          : "You're signed in. Click here to open the step-by-step agreement wizard.",
    },
    {
      id: "home-sim",
      selector: ".portada #costo input[type='range']",
      mood: "pointing",
      titleEs: "Calcula tu cobro neto con el deslizador",
      titleEn: "Calculate your net payout with the slider",
      bodyEs:
        "Mueve este deslizador para comparar cuánto recibes con la comisión propuesta del 0,5 %.",
      bodyEn:
        "Drag this slider to see how much you keep with the proposed 0.5% fee.",
    },
  ];
}

export function findVisibleElement(selector: string): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const parts = selector.split(",").map((s) => s.trim()).filter(Boolean);
  for (const sel of parts) {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(sel));
    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      if (
        rect.width > 4 &&
        rect.height > 4 &&
        style.visibility !== "hidden" &&
        style.display !== "none"
      ) {
        return el;
      }
    }
  }
  return null;
}
