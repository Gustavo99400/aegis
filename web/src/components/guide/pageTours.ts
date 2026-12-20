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
 * Recorrido 1 (Completar sección):
 * Señala TODOS los pasos necesarios para completar la sección actual —
 * no solo campos donde se escribe, sino también barra de etapas, selectores,
 * botones para añadir/ordenar/confirmar, pestañas y acciones finales.
 * Solo se activan pasos cuyo elemento existe y es visible en el DOM actual.
 */
export function getTourStepsForRoute(
  pathname: string,
  role: UserRole
): SpotlightTourStep[] {
  if (pathname === "/vaults/new") {
    return [
      // Navegación del asistente (visible en los 4 pasos)
      {
        id: "new-stepper",
        selector: "nav.p-steps",
        mood: "wave",
        titleEs: "Sigue las 4 etapas del acuerdo",
        titleEn: "Follow the 4 agreement stages",
        bodyEs:
          "Aquí ves en qué etapa estás: Participantes, Entregas, Revisión y Confirmar. Puedes volver a cualquier etapa anterior para corregir datos.",
        bodyEn:
          "Track your progress across People, Deliveries, Review, and Confirm. You can jump back to any earlier stage to edit.",
      },
      // Paso 1: Participantes
      {
        id: "new-title",
        selector: "form.p-form[data-step='1'] #project-title",
        mood: "pointing",
        titleEs: "Escribe el nombre del proyecto",
        titleEn: "Enter the project name",
        bodyEs:
          "Pon un título claro que identifique el trabajo para ambas partes (por ejemplo: Diseño de identidad y web).",
        bodyEn:
          "Use a clear title that identifies the work for both sides (e.g., Brand identity & website).",
        hintEs: "Obligatorio · Puedes editar el ejemplo o escribir el tuyo",
        hintEn: "Required · Edit the example or write your own",
      },
      {
        id: "new-counterparty",
        selector: "form.p-form[data-step='1'] #counterparty-name",
        mood: "pointing",
        titleEs: "Indica quién es la otra persona",
        titleEn: "Name the other person",
        bodyEs:
          role === "client"
            ? "Escribe el nombre del profesional o estudio al que le vas a pagar por entregas."
            : "Escribe el nombre del cliente o empresa con quien harás el acuerdo.",
        bodyEn:
          role === "client"
            ? "Enter the professional or studio you will pay by milestone."
            : "Enter the client or company you are creating this agreement with.",
      },
      {
        id: "new-currency",
        selector: "form.p-form[data-step='1'] #agreement-currency",
        mood: "pointing",
        titleEs: "Elige la moneda del acuerdo",
        titleEn: "Choose the agreement currency",
        bodyEs:
          "USDC representa dólares digitales (1 a 1 con USD). También puedes elegir XLM o EURC según lo acordado.",
        bodyEn:
          "USDC tracks USD 1:1. You can also choose XLM or EURC depending on your agreement.",
      },
      {
        id: "new-contact-mode",
        selector: "form.p-form[data-step='1'] #contact-mode",
        mood: "pointing",
        titleEs: "Selecciona cómo identificarás a la contraparte",
        titleEn: "Choose how to identify the counterparty",
        bodyEs:
          "Deja «Correo» para usar un email o cambia a «Cuenta» si prefieres pegar una dirección Stellar G…",
        bodyEn:
          "Keep 'Email' for an email address, or switch to 'Account' if you want to paste a Stellar G… address.",
      },
      {
        id: "new-contact",
        selector: "form.p-form[data-step='1'] #counterparty-contact",
        mood: "pointing",
        titleEs: "Rellena el correo o código de cuenta",
        titleEn: "Fill in the email or account ID",
        bodyEs:
          "Completa este campo según el tipo elegido arriba. Se valida automáticamente antes de pasar a Entregas.",
        bodyEn:
          "Complete this field matching the contact type above. It is validated before moving to Deliveries.",
      },

      // Paso 2: Entregas (todos los controles para completar la sección)
      {
        id: "new-ms-add",
        selector: "form.p-form[data-step='2'] > .p-head button.p-button",
        mood: "pointing",
        titleEs: "Añade más entregas si el proyecto tiene varios hitos",
        titleEn: "Add more deliveries for multi-milestone work",
        bodyEs:
          "Cada entrega tiene su propio pago independiente. Pulsa este botón para sumar tantos hitos como necesites.",
        bodyEn:
          "Each delivery has its own independent payout. Click here to add as many milestones as you need.",
      },
      {
        id: "new-ms-order",
        selector: "form.p-form[data-step='2'] .p-section .p-milestone-head .p-actions",
        mood: "curious",
        titleEs: "Ordena o elimina entregas con ↑, ↓ y ×",
        titleEn: "Reorder or remove deliveries with ↑, ↓ and ×",
        bodyEs:
          "Usa estas flechas para cambiar el orden en que se entregarán los hitos o la × para quitar uno que sobre.",
        bodyEn:
          "Use these arrows to adjust milestone order or × to remove one you don't need.",
      },
      {
        id: "new-ms-title",
        selector:
          "form.p-form[data-step='2'] .p-section input[required]:not([type='number']):not([type='date'])",
        mood: "pointing",
        titleEs: "Define el título de la entrega",
        titleEn: "Set the delivery title",
        bodyEs:
          "Describe concretamente qué entregable desbloquea este pago (ej. Identidad visual y wireframes).",
        bodyEn:
          "Describe the concrete deliverable that unlocks this payout (e.g., Brand identity & wireframes).",
      },
      {
        id: "new-ms-amount",
        selector: "form.p-form[data-step='2'] .p-section input[type='number']",
        mood: "pointing",
        titleEs: "Escribe el importe de la entrega",
        titleEn: "Enter the delivery amount",
        bodyEs:
          "Debe ser mayor que cero. Al cambiarlo, el panel «Resumen del acuerdo» recalcula al instante el total, la comisión y el neto.",
        bodyEn:
          "Must be greater than zero. Changing it updates the 'Agreement summary' panel with total, fee, and net live.",
      },
      {
        id: "new-ms-date",
        selector: "form.p-form[data-step='2'] .p-section input[type='date']",
        mood: "pointing",
        titleEs: "Elige la fecha estimada de entrega",
        titleEn: "Pick the estimated due date",
        bodyEs:
          "Establece una fecha clara de referencia para ambas partes antes de comenzar.",
        bodyEn: "Sets a clear schedule reference for both sides before work begins.",
      },
      {
        id: "new-ms-desc",
        selector: "form.p-form[data-step='2'] .p-section .p-fields label.full:last-of-type input",
        mood: "pointing",
        titleEs: "Aclara qué incluye la entrega",
        titleEn: "Clarify what is included",
        bodyEs:
          "Anota brevemente qué archivos o criterios definen que esta entrega está lista para aprobar.",
        bodyEn:
          "Briefly note which files or acceptance criteria define this delivery as ready to approve.",
      },

      // Paso 3: Revisión
      {
        id: "new-review-window",
        selector: "form.p-form[data-step='3'] > label select",
        mood: "pointing",
        titleEs: "Elige el plazo de revisión",
        titleEn: "Choose the review window",
        bodyEs:
          "Define cuántos días tendrá el cliente tras cada entrega para aprobar o abrir disputa (o elige «60 segundos» para probar el vencimiento rápido).",
        bodyEn:
          "Set how many days the client has after each delivery to approve or dispute (or choose '60 seconds' for a quick live expiry test).",
      },
      {
        id: "new-review-rule",
        selector: "form.p-form[data-step='3'] .p-notice",
        mood: "curious",
        titleEs: "Comprueba la regla anti-silencio",
        titleEn: "Check the anti-ghosting rule",
        bodyEs:
          "Cuando vence el plazo sin respuesta ni disputa, se habilita el botón de cobro para el profesional. Una disputa siempre pausa el reloj.",
        bodyEn:
          "Once the window expires with no approval or dispute, the claim button unlocks for the professional. A dispute always pauses the clock.",
      },

      // Paso 4: Confirmar + opción Testnet real
      {
        id: "new-confirm-facts",
        selector: "form.p-form[data-step='4'] dl.p-facts",
        mood: "curious",
        titleEs: "Verifica las partes y el plazo antes de crear",
        titleEn: "Verify people and review window before creating",
        bodyEs:
          "Confirma que el nombre del proyecto, el contacto de la contraparte y el plazo de revisión sean exactamente los que acordaron.",
        bodyEn:
          "Double-check that the project name, counterparty contact, and review window match what you agreed.",
      },
      {
        id: "new-confirm-list",
        selector: "form.p-form[data-step='4'] ul.p-list",
        mood: "curious",
        titleEs: "Revisa todas las entregas e importes",
        titleEn: "Review all deliveries and amounts",
        bodyEs:
          "Comprueba cada hito, fecha y monto. Si algo no cuadra, usa el botón «Atrás» o la barra superior para ajustarlo.",
        bodyEn:
          "Verify each milestone, date, and amount. If anything needs tweaking, click 'Back' or the step bar above.",
      },
      {
        id: "new-submit",
        selector: ".p-actions.end button[type='submit']",
        mood: "celebrate",
        titleEs: "Avanza de etapa o crea tu acuerdo aquí",
        titleEn: "Continue to next step or create agreement here",
        bodyEs:
          "En los pasos 1 a 3 este botón te lleva a la siguiente etapa; en el paso 4 guarda el acuerdo y lo abre listo para operar.",
        bodyEn:
          "On steps 1–3 this moves to the next stage; on step 4 it creates your agreement and opens it ready for action.",
      },
      {
        id: "new-testnet-amount",
        selector: "form.p-form[data-step='4'] #testnet-xlm-amount",
        mood: "pointing",
        titleEs: "Opcional: define cuántos XLM de prueba fondear",
        titleEn: "Optional: choose test XLM amount to fund",
        bodyEs:
          "Si quieres crear un acuerdo real en Soroban Testnet, escribe aquí el importe en XLM de prueba.",
        bodyEn:
          "If you want to fund a real agreement on Soroban Testnet, set the test XLM amount here.",
      },
      {
        id: "new-testnet-fund-btn",
        selector: "form.p-form[data-step='4'] section.p-section button.p-button.secondary",
        mood: "celebrate",
        titleEs: "Opcional: firma y fondea en Testnet con Freighter",
        titleEn: "Optional: sign & fund on Testnet with Freighter",
        bodyEs:
          "Pulsa este botón con Freighter en red TESTNET para ejecutar AegisCore::create_deal(fund_now=true) en cadena (sin dinero real).",
        bodyEn:
          "Click with Freighter on TESTNET to execute AegisCore::create_deal(fund_now=true) on-chain (no real funds).",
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
            ? "Como árbitro, entra aquí para revisar disputas abiertas y dictar el reparto imparcial."
            : "Inicia el asistente de 4 pasos para pactar entregas, montos y plazo de revisión.",
        bodyEn:
          role === "arbiter"
            ? "As arbiter, go here to inspect open disputes and issue an impartial split ruling."
            : "Start the 4-step wizard to set up deliveries, amounts, and the review window.",
      },
      {
        id: "dash-search",
        selector: ".p-toolbar input[type='search']",
        mood: "pointing",
        titleEs: "Busca acuerdos por nombre, persona o código",
        titleEn: "Search by project, person, or ID",
        bodyEs:
          "Escribe cualquier parte del proyecto, contraparte o código (ej. VLT-500) para localizarlo al instante.",
        bodyEn:
          "Type any project title, person, or ID (e.g., VLT-500) to locate it right away.",
      },
      {
        id: "dash-filters",
        selector: ".p-filters",
        mood: "pointing",
        titleEs: "Filtra según el estado de trabajo",
        titleEn: "Filter by agreement status",
        bodyEs:
          "Alterna entre Todos, Activos, Por revisar, En disputa y Pagados para enfocarte solo en lo que requiere tu atención.",
        bodyEn:
          "Switch between All, Active, To review, Disputed, and Paid to focus on what needs action.",
      },
      {
        id: "dash-row",
        selector: ".p-list a.p-row",
        mood: "pointing",
        titleEs: "Abre un acuerdo para completar sus entregas",
        titleEn: "Open an agreement to act on deliveries",
        bodyEs:
          "Haz clic en cualquier fila para registrar entregas SHA-256, aprobar pagos, ver el reloj de revisión o consultar Testnet.",
        bodyEn:
          "Click any row to log SHA-256 deliveries, approve payouts, watch the review clock, or check Testnet.",
      },
      {
        id: "dash-fiat",
        selector: ".p-side select",
        mood: "curious",
        titleEs: "Elige tu moneda de referencia local",
        titleEn: "Pick your local reference currency",
        bodyEs:
          "Cambia entre PEN, COP, BRL, MXN, ARS o EUR para ver cuánto representa el saldo en medio en tu moneda.",
        bodyEn:
          "Switch between PEN, COP, BRL, MXN, ARS, or EUR to see the held USDC amount in local terms.",
      },
      {
        id: "dash-history-link",
        selector: ".p-side a.p-link",
        mood: "celebrate",
        titleEs: "Consulta tu historial y recibos",
        titleEn: "Open your history and receipts",
        bodyEs:
          "Cuando necesites comprobantes o descargar un CSV con tus movimientos, entra directamente desde aquí.",
        bodyEn:
          "Whenever you need receipts or a CSV export of your records, jump straight in from here.",
      },
    ];
  }

  if (pathname.startsWith("/vaults/")) {
    return [
      {
        id: "vault-head",
        selector: ".p-head",
        mood: "wave",
        titleEs: "Identifica el acuerdo y su estado",
        titleEn: "Check the agreement header & status",
        bodyEs:
          "Muestra el código, las partes involucradas y el estado general. Si hay una entrega esperando revisión, el botón «Revisar entrega» te lleva directo a ella.",
        bodyEn:
          "Shows the code, involved parties, and overall status. If a delivery awaits review, 'Review delivery' jumps straight to it.",
      },
      {
        id: "vault-tabs",
        selector: ".p-filters[role='tablist']",
        mood: "pointing",
        titleEs: "Cambia entre las 5 pestañas del expediente",
        titleEn: "Switch across the 5 dossier tabs",
        bodyEs:
          "Entregas (donde operas), Archivos (huellas SHA-256), Movimientos (bitácora), Reglas (plazos y comisión) y Ficha técnica (contratos Testnet).",
        bodyEn:
          "Deliveries (where you act), Files (SHA-256 hashes), Activity (timeline), Rules (deadlines & fee), and Technical sheet (Testnet contracts).",
      },
      {
        id: "vault-hash",
        selector: ".p-milestone .p-hash",
        mood: "curious",
        titleEs: "Inspecciona la huella SHA-256 registrada",
        titleEn: "Inspect the logged SHA-256 fingerprint",
        bodyEs:
          "Despliega este bloque para ver el código único del archivo entregado. El archivo nunca se sube a internet; solo se guarda su huella.",
        bodyEn:
          "Expand here to view the delivered file's unique code. The file never leaves your device; only its fingerprint is stored.",
      },
      {
        id: "vault-action",
        selector:
          ".p-milestone .p-clock .p-actions, .p-milestone .p-split, .p-milestone button.p-button",
        mood: "pointing",
        titleEs:
          role === "client"
            ? "Ejecuta tu acción como cliente"
            : role === "arbiter"
            ? "Emite la resolución arbitral"
            : "Ejecuta tu acción como profesional",
        titleEn:
          role === "client"
            ? "Take your action as client"
            : role === "arbiter"
            ? "Issue the arbitration ruling"
            : "Take your action as professional",
        bodyEs:
          role === "client"
            ? "En una entrega en revisión puedes «Aprobar y pagar» para liberar el dinero o «Abrir disputa» para pausar el reloj."
            : role === "arbiter"
            ? "Ajusta el reparto porcentual con el deslizador y confirma tu fallo imparcial."
            : "Pulsa «Registrar entrega» para anclar la huella de tu archivo terminado, o solicita el cobro si el plazo ya venció.",
        bodyEn:
          role === "client"
            ? "On a delivery under review, click 'Approve & pay' to release funds or 'Open dispute' to pause the clock."
            : role === "arbiter"
            ? "Adjust the percentage split slider and confirm your impartial ruling."
            : "Click 'Log delivery' to anchor your completed file's fingerprint, or request payout once the window expires.",
      },
      {
        id: "vault-side-actions",
        selector: ".p-side a[href='/history']",
        mood: "celebrate",
        titleEs: "Descarga recibos o prueba otro rol",
        titleEn: "View receipts or switch roles",
        bodyEs:
          "Desde aquí vas a tus comprobantes en Historial o cambias de cuenta (Cliente / Profesional / Árbitro) para completar el ciclo completo.",
        bodyEn:
          "Jump to your receipts in History or switch accounts (Client / Professional / Arbiter) to test the full end-to-end flow.",
      },
    ];
  }

  if (pathname === "/arbiter") {
    return [
      {
        id: "arb-reason",
        selector: ".p-milestone .p-notice",
        mood: "curious",
        titleEs: "Lee el motivo y detalle de la disputa",
        titleEn: "Read the dispute reason and details",
        bodyEs:
          "Revisa primero qué reclama la parte que pausó el pago antes de decidir el reparto.",
        bodyEn:
          "Review what the disputing party reported before deciding the split.",
      },
      {
        id: "arb-proof",
        selector: ".p-milestone .p-hash",
        mood: "pointing",
        titleEs: "Comprueba la huella SHA-256 de la entrega",
        titleEn: "Inspect the delivery's SHA-256 fingerprint",
        bodyEs:
          "Despliega el archivo registrado para contrastar la prueba entregada por el profesional.",
        bodyEn:
          "Expand the logged file to verify the proof submitted by the professional.",
      },
      {
        id: "arb-slider",
        selector: ".p-split input[type='range']",
        mood: "pointing",
        titleEs: "Ajusta el reparto imparcial (0 % a 100 %)",
        titleEn: "Adjust the impartial split (0% to 100%)",
        bodyEs:
          "Desliza este control para definir qué porcentaje cobra el profesional. El resto se devuelve al cliente con 0 % de comisión.",
        bodyEn:
          "Slide to pick the professional's share. The remainder is refunded to the client with 0% fee.",
      },
      {
        id: "arb-confirm",
        selector: ".p-split button.p-button",
        mood: "celebrate",
        titleEs: "Confirma el fallo arbitral",
        titleEn: "Confirm the arbitration ruling",
        bodyEs:
          "Cuando las cifras del desglose sean correctas, pulsa aquí para cerrar la disputa y emitir el recibo.",
        bodyEn:
          "Once the preview numbers look right, click here to close the dispute and issue the receipt.",
      },
      {
        id: "arb-passkey",
        selector: "main details.p-section summary",
        mood: "curious",
        titleEs: "Ejemplo opcional: recuperación de Passkey",
        titleEn: "Optional demo: Passkey recovery",
        bodyEs:
          "Despliega este apartado para probar la simulación de autorización de guardián sobre AegisSmartWallet.",
        bodyEn:
          "Expand this section to try the guardian authorization simulation for AegisSmartWallet.",
      },
    ];
  }

  if (pathname === "/history") {
    return [
      {
        id: "hist-search",
        selector: ".p-toolbar input[type='search']",
        mood: "pointing",
        titleEs: "Busca cualquier acuerdo, recibo o hash",
        titleEn: "Search any agreement, receipt, or hash",
        bodyEs:
          "Escribe el nombre del proyecto, el código de recibo o parte del hash de transacción.",
        bodyEn: "Type the project name, receipt ID, or part of a transaction hash.",
      },
      {
        id: "hist-type",
        selector: ".p-toolbar select",
        mood: "pointing",
        titleEs: "Filtra por tipo de movimiento",
        titleEn: "Filter by record type",
        bodyEs:
          "Muestra solo Depósitos, Entregas registradas, Pagos aprobados, Cobros tras plazo, Repartos o Reembolsos.",
        bodyEn:
          "Show only Deposits, Logged deliveries, Approved payments, Post-deadline claims, Splits, or Refunds.",
      },
      {
        id: "hist-row",
        selector: ".p-list button.p-row",
        mood: "pointing",
        titleEs: "Selecciona un movimiento para ver su recibo",
        titleEn: "Pick a record to inspect its receipt",
        bodyEs:
          "Haz clic en cualquier fila para cargar su detalle completo en el panel de recibo.",
        bodyEn: "Click any row to load its full details into the receipt panel.",
      },
      {
        id: "hist-open-receipt",
        selector: ".p-side .p-receipt button.p-button",
        mood: "pointing",
        titleEs: "Abre o imprime el comprobante completo",
        titleEn: "Open or print the full receipt",
        bodyEs:
          "Este botón abre la vista imprimible del comprobante con todas las referencias.",
        bodyEn: "Opens the printable receipt view with full references.",
      },
      {
        id: "hist-csv",
        selector: ".p-head button.p-button",
        mood: "celebrate",
        titleEs: "Descarga tus resultados en CSV",
        titleEn: "Download filtered results as CSV",
        bodyEs:
          "Exporta exactamente los movimientos filtrados en un archivo compatible con Excel y Google Sheets.",
        bodyEn:
          "Exports your filtered records cleanly for Excel and Google Sheets.",
      },
    ];
  }

  if (pathname === "/verify") {
    return [
      {
        id: "ver-presets",
        selector: "main button[class*='vault-success'], main button[class*='vault-danger']",
        mood: "wave",
        titleEs: "Prueba rápida en 1 clic (opcional)",
        titleEn: "1-click quick test (optional)",
        bodyEs:
          "Si no tienes un archivo a mano, prueba aquí la huella real anclada en Testnet (Deal #1) o un archivo alterado para ver cómo responde.",
        bodyEn:
          "Don't have a file handy? Test the live Testnet Deal #1 fingerprint or an altered file here.",
      },
      {
        id: "ver-drop",
        selector: "main label",
        mood: "pointing",
        titleEs: "Arrastra o selecciona el archivo recibido",
        titleEn: "Drop or pick the received file",
        bodyEs:
          "Tu navegador calcula el SHA-256 de forma 100 % local; el archivo jamás se sube ni sale de tu dispositivo.",
        bodyEn:
          "Your browser computes SHA-256 100% locally; your file is never uploaded or sent anywhere.",
      },
      {
        id: "ver-hash",
        selector: "main form input[type='text']",
        mood: "pointing",
        titleEs: "O pega manualmente la huella SHA-256",
        titleEn: "Or paste the SHA-256 fingerprint manually",
        bodyEs:
          "Si solo tienes el código hexadecimal de 64 caracteres, pégalo en este campo.",
        bodyEn:
          "If you only have the 64-character hex fingerprint, paste it here.",
      },
      {
        id: "ver-submit",
        selector: "main form button[type='submit']",
        mood: "celebrate",
        titleEs: "Pulsa «Verificar huella» para consultar en vivo",
        titleEn: "Click 'Verify fingerprint' for live check",
        bodyEs:
          "Contrastaremos la huella en tiempo real contra el contrato AegisCore en Stellar Testnet y contra el registro local.",
        bodyEn:
          "Checks the fingerprint live against the AegisCore contract on Stellar Testnet and the local registry.",
      },
    ];
  }

  if (pathname === "/testnet") {
    return [
      {
        id: "tn-refresh",
        selector: "main button",
        mood: "pointing",
        titleEs: "Actualiza la consulta al nodo Soroban RPC",
        titleEn: "Refresh the Soroban RPC query",
        bodyEs:
          "Pulsa este botón cuando quieras volver a leer en tiempo real el ledger actual y los saldos en Stellar Testnet.",
        bodyEn:
          "Click anytime to re-query the latest ledger number and live balances on Stellar Testnet.",
      },
      {
        id: "tn-live",
        selector: "main section",
        mood: "pointing",
        titleEs: "Explora Deal #1 y Deal #2 en vivo en cadena",
        titleEn: "Inspect live on-chain Deal #1 & Deal #2",
        bodyEs:
          "Cambia entre Deal #1 (flujo completo) y Deal #2 (verificación ZK) para leer el estado directo de AegisCore::get_deal().",
        bodyEn:
          "Switch between Deal #1 (full payout flow) and Deal #2 (ZK proof) to read live AegisCore::get_deal() state.",
      },
      {
        id: "tn-table",
        selector: "main table",
        mood: "celebrate",
        titleEs: "Audita cada transacción en Stellar Expert",
        titleEn: "Audit each transaction on Stellar Expert",
        bodyEs:
          "Cada fila enlaza directamente a la transacción real en Testnet (incluido el cobro tras 60 s y la prueba ZK).",
        bodyEn:
          "Each row links directly to the real Testnet transaction (including the 60s timelock claim and ZK proof).",
      },
    ];
  }

  if (pathname === "/settings") {
    return [
      {
        id: "set-profile",
        selector: "main form section:nth-of-type(1)",
        mood: "pointing",
        titleEs: "Actualiza tu nombre y organización",
        titleEn: "Update your name and organization",
        bodyEs:
          "Edita aquí tu nombre visible y el nombre de tu estudio o empresa.",
        bodyEn: "Edit your display name and studio or company name here.",
      },
      {
        id: "set-access",
        selector: "main form section:nth-of-type(2) button",
        mood: "pointing",
        titleEs: "Prueba el acceso con Passkey o cartera",
        titleEn: "Try Passkey or wallet sign-in",
        bodyEs:
          "Abre el selector de acceso biométrico (Passkey) o cartera Stellar simulada para esta sesión.",
        bodyEn:
          "Opens the biometric Passkey or simulated Stellar wallet modal for this session.",
      },
      {
        id: "set-prefs",
        selector: "main form section:nth-of-type(3)",
        mood: "curious",
        titleEs: "Ajusta idioma, tema y moneda local",
        titleEn: "Set language, theme, and local currency",
        bodyEs:
          "Elige Español/English, modo claro u oscuro y la divisa de referencia; estos cambios se aplican al instante.",
        bodyEn:
          "Choose Spanish/English, light or dark mode, and reference currency; these apply immediately.",
      },
      {
        id: "set-save",
        selector: "main form button[type='submit']",
        mood: "celebrate",
        titleEs: "Guarda los cambios de tu perfil",
        titleEn: "Save your profile changes",
        bodyEs:
          "Al pulsar Guardar se actualiza tu cookie de sesión firmada con tu nuevo nombre y organización.",
        bodyEn:
          "Clicking Save updates your signed session cookie with your new display name and organization.",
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
          ? "Tienes sesión como Árbitro: entra a «Mesa arbitral» desde la barra superior para resolver casos."
          : "Ya tienes sesión activa. Pulsa aquí para abrir el asistente de 4 pasos y crear tu acuerdo.",
      bodyEn:
        role === "arbiter"
          ? "You're signed in as Arbiter: open 'Arbiter desk' in the top bar to settle disputes."
          : "You're signed in. Click here to open the 4-step wizard and create your agreement.",
    },
    {
      id: "home-how",
      selector: ".portada #como-funciona",
      mood: "curious",
      titleEs: "Recorre cómo funciona Aegis",
      titleEn: "Walk through how Aegis works",
      bodyEs:
        "Aquí se resumen las 4 etapas: pactar entregas, depositar en el contrato, registrar la huella SHA-256 y cobrar al aprobarse o vencer el plazo.",
      bodyEn:
        "Summarizes the 4 stages: agree on milestones, deposit into the contract, log the SHA-256 fingerprint, and get paid on approval or after deadline.",
    },
    {
      id: "home-sim",
      selector: ".portada #costo input[type='range']",
      mood: "pointing",
      titleEs: "Calcula tu cobro neto con el deslizador",
      titleEn: "Calculate your net payout with the slider",
      bodyEs:
        "Mueve este control para ver cuánto recibes con la comisión propuesta del 0,5 % frente a otros medios.",
      bodyEn:
        "Drag this slider to see how much you keep with the proposed 0.5% fee.",
    },
    {
      id: "home-jump",
      selector: ".guia-salto",
      mood: "celebrate",
      titleEs: "Usa el salto rápido entre secciones",
      titleEn: "Use quick section jumping",
      bodyEs:
        "Este botón te lleva de sección en sección encuadrando cada parada en el centro de la pantalla.",
      bodyEn:
        "This button jumps from section to section centering each stop cleanly on screen.",
    },
  ];
}

/**
 * Recorrido 2 (Explicar los resúmenes):
 * Señala cada bloque de resumen, tarjeta de totales, desglose financiero o panel
 * lateral de la pantalla actual y explica en lenguaje simple qué indica cada cifra.
 */
export function getSummaryStepsForRoute(
  pathname: string,
  role: UserRole
): SpotlightTourStep[] {
  if (pathname === "/vaults/new") {
    return [
      {
        id: "sum-new-total",
        selector: ".p-side .p-total",
        mood: "curious",
        titleEs: "Total del acuerdo",
        titleEn: "Agreement total",
        bodyEs:
          "Es la suma exacta de todas las entregas que hayas cargado en el Paso 2. Si cambias un importe o añades una entrega, este monto se actualiza al instante.",
        bodyEn:
          "The exact sum of every delivery configured in Step 2. Editing an amount or adding a delivery updates this figure immediately.",
      },
      {
        id: "sum-new-breakdown",
        selector: ".p-side dl",
        mood: "pointing",
        titleEs: "Entregas, Comisión (0,5 %) y Neto del profesional",
        titleEn: "Deliveries, Fee (0.5%), and Professional net",
        bodyEs:
          "Indica cuántas entregas tiene el acuerdo, cuánto corresponde a la comisión propuesta del 0,5 % (solo sobre pagos aprobados; reembolsos: 0 %) y cuánto dinero neto recibirá el profesional.",
        bodyEn:
          "Shows how many deliveries exist, the proposed 0.5% fee (charged only on approved payouts; refunds are 0%), and the net amount the professional receives.",
      },
      {
        id: "sum-new-mode",
        selector: ".p-side .p-note",
        mood: "curious",
        titleEs: "Qué indica el aviso de simulación vs. Testnet",
        titleEn: "Simulation vs. Testnet note",
        bodyEs:
          "Aclara que el botón principal guarda el acuerdo localmente sin tarifa de red, mientras que fondear con Freighter en el Paso 4 sí envía una transacción real en Stellar Testnet usando XLM de prueba.",
        bodyEn:
          "Clarifies that the main button saves locally with no network fee, while funding with Freighter in Step 4 submits a real Stellar Testnet transaction using test XLM.",
      },
      {
        id: "sum-new-confirm-facts",
        selector: "form.p-form[data-step='4'] dl.p-facts",
        mood: "celebrate",
        titleEs: "Resumen final de condiciones",
        titleEn: "Final terms summary",
        bodyEs:
          "Reúne en un bloque lo acordado antes de firmar: proyecto, persona/contacto y plazo exacto de revisión por cada entrega.",
        bodyEn:
          "Gathers the agreed terms before confirming: project name, counterparty contact, and exact review window per delivery.",
      },
    ];
  }

  if (pathname === "/dashboard") {
    return [
      {
        id: "sum-dash-held",
        selector: ".p-summary > div:nth-child(1)",
        mood: "curious",
        titleEs: "«En medio, en USDC» — dinero resguardado",
        titleEn: "'Held, in USDC' — safeguarded funds",
        bodyEs:
          "Indica cuánto dinero sigue hoy protegido dentro de tus acuerdos activos (total menos lo ya pagado y lo reembolsado). Nadie puede moverlo fuera de las reglas pactadas.",
        bodyEn:
          "Shows how much money is currently safeguarded inside your active agreements (total minus paid and refunded). Nobody can move it outside the agreed rules.",
      },
      {
        id: "sum-dash-paid",
        selector: ".p-summary > div:nth-child(2)",
        mood: "celebrate",
        titleEs: "«Pagado, en USDC» — entregas liquidadas",
        titleEn: "'Paid, in USDC' — settled deliveries",
        bodyEs:
          "Es la suma acumulada de todas las entregas en USDC que ya se aprobaron o se cobraron tras vencer el plazo.",
        bodyEn:
          "Cumulative total of all USDC deliveries already approved or claimed after the review deadline.",
      },
      {
        id: "sum-dash-review",
        selector: ".p-summary > div:nth-child(3)",
        mood: "pointing",
        titleEs: "«Entregas en revisión» — relojes activos",
        titleEn: "'Deliveries under review' — active clocks",
        bodyEs:
          "Indica cuántas entregas tienen archivo registrado y están esperando aprobación del cliente (o esperando a que venza su reloj).",
        bodyEn:
          "Shows how many deliveries have a logged file and are currently waiting for client approval (or clock expiry).",
      },
      {
        id: "sum-dash-side",
        selector: ".p-side",
        mood: "curious",
        titleEs: "Panel «Lo que sigue» y equivalencia local",
        titleEn: "'Up next' panel & local equivalent",
        bodyEs:
          "Muestra la entrega con vencimiento más cercano para que no se te pase ninguna fecha, y convierte de forma orientativa el saldo en medio a tu moneda local (PEN, COP, BRL, MXN, ARS o EUR).",
        bodyEn:
          "Highlights the earliest upcoming review deadline so nothing slips, and shows an informative local-currency reference for the held USDC balance.",
      },
    ];
  }

  if (pathname.startsWith("/vaults/")) {
    return [
      {
        id: "sum-vault-held",
        selector: ".p-summary > div:nth-child(1)",
        mood: "curious",
        titleEs: "«En medio» — saldo pendiente de este acuerdo",
        titleEn: "'Held' — remaining balance in this agreement",
        bodyEs:
          "Es el monto que aún queda resguardado en este acuerdo esperando que se completen y aprueben las entregas pendientes.",
        bodyEn:
          "The amount still safeguarded inside this agreement awaiting completion and approval of pending deliveries.",
      },
      {
        id: "sum-vault-paid",
        selector: ".p-summary > div:nth-child(2)",
        mood: "celebrate",
        titleEs: "«Pagado» — lo que ya cobró el profesional",
        titleEn: "'Paid' — already released to the professional",
        bodyEs:
          "Total liberado hasta ahora en las entregas completadas de este acuerdo.",
        bodyEn:
          "Total funds released so far across completed deliveries of this agreement.",
      },
      {
        id: "sum-vault-refund",
        selector: ".p-summary > div:nth-child(3)",
        mood: "curious",
        titleEs: "«Reembolsado» — devuelto al cliente sin comisión",
        titleEn: "'Refunded' — returned to client with 0% fee",
        bodyEs:
          "Aparece cuando hubo una resolución arbitral con devolución parcial o total al cliente. Los reembolsos siempre llevan 0 % de comisión.",
        bodyEn:
          "Appears when an arbitration split returned part or all of a milestone to the client. Refunds always carry 0% fee.",
      },
      {
        id: "sum-vault-side",
        selector: ".p-side",
        mood: "pointing",
        titleEs: "Resumen lateral «Lo que sigue» y ficha de totales",
        titleEn: "'Up next' sidebar & totals card",
        bodyEs:
          role === "client"
            ? "Resume de un vistazo si te toca revisar una entrega, esperar al profesional o si una disputa pausó el reloj, junto con el total, número de entregas y tarifa del 0,5 %."
            : "Indica el siguiente hito que debes entregar o vigilar, más el total pactado, cantidad de entregas y la comisión del 0,5 %.",
        bodyEn:
          role === "client"
            ? "Summarizes at a glance whether you need to review a delivery, wait for the professional, or check a paused dispute, plus total, delivery count, and 0.5% fee."
            : "Shows the next milestone to deliver or monitor, along with the total agreed amount, delivery count, and 0.5% fee.",
      },
    ];
  }

  if (pathname === "/arbiter") {
    return [
      {
        id: "sum-arb-open",
        selector: ".p-summary > div:nth-child(1)",
        mood: "curious",
        titleEs: "«Disputas abiertas» — casos pendientes",
        titleEn: "'Open disputes' — pending cases",
        bodyEs:
          "Cantidad de entregas que actualmente tienen el cobro pausado esperando tu decisión arbitral.",
        bodyEn:
          "Number of deliveries currently paused awaiting your arbitration ruling.",
      },
      {
        id: "sum-arb-total",
        selector: ".p-summary > div:nth-child(2)",
        mood: "curious",
        titleEs: "«En disputa, en USDC» — monto retenido",
        titleEn: "'Disputed, in USDC' — held dispute volume",
        bodyEs:
          "Suma total en USDC que permanece congelada en los casos abiertos hasta que confirmes el reparto.",
        bodyEn:
          "Total USDC currently frozen across open cases until you confirm the split.",
      },
      {
        id: "sum-arb-resolved",
        selector: ".p-summary > div:nth-child(3)",
        mood: "celebrate",
        titleEs: "«Resueltas» — casos ya cerrados",
        titleEn: "'Settled' — closed cases",
        bodyEs:
          "Total de disputas en las que ya se dictó un reparto definitivo y se emitieron recibos.",
        bodyEn:
          "Total disputes where a final split ruling was issued and receipts were generated.",
      },
      {
        id: "sum-arb-split-facts",
        selector: ".p-split dl.p-facts",
        mood: "pointing",
        titleEs: "Desglose en vivo del reparto",
        titleEn: "Live split breakdown",
        bodyEs:
          "Calcula al mover el deslizador 4 datos exactos: monto bruto del profesional, comisión del 0,5 % (solo sobre su parte), neto final que cobra y reembolso íntegro al cliente (0 % comisión).",
        bodyEn:
          "Updates 4 exact figures as you drag: professional gross, 0.5% fee (on their share only), professional net payout, and full client refund (0% fee).",
      },
      {
        id: "sum-arb-side",
        selector: ".p-side",
        mood: "curious",
        titleEs: "Resumen de reglas arbitrales",
        titleEn: "Arbitration rules summary",
        bodyEs:
          "Recuerda qué debes contrastar antes de fallar y que solo el árbitro designado puede resolver el caso.",
        bodyEn:
          "Reminds you what to verify before ruling and that only the designated arbiter can settle the case.",
      },
    ];
  }

  if (pathname === "/history") {
    return [
      {
        id: "sum-hist-count",
        selector: ".p-count",
        mood: "curious",
        titleEs: "Cantidad de movimientos filtrados",
        titleEn: "Filtered record count",
        bodyEs:
          "Indica cuántos registros coinciden con tu búsqueda y filtro actual. Son exactamente las filas que se incluirán al pulsar «Descargar CSV».",
        bodyEn:
          "Shows how many records match your current search and filter. These are the exact rows exported when you click 'Download CSV'.",
      },
      {
        id: "sum-hist-receipt",
        selector: ".p-side .p-receipt",
        mood: "pointing",
        titleEs: "Resumen del recibo seleccionado",
        titleEn: "Selected receipt summary",
        bodyEs:
          "Desglosa el importe total del movimiento, la comisión cobrada (0 % en depósitos, registros y reembolsos; 0,5 % en pagos al profesional), la fecha exacta, la referencia y si es simulación o copia histórica de Testnet.",
        bodyEn:
          "Breaks down the record amount, fee charged (0% on deposits, logs, and refunds; 0.5% on payouts), exact timestamp, reference ID, and whether it is a simulation or historical Testnet copy.",
      },
    ];
  }

  if (pathname === "/testnet") {
    return [
      {
        id: "sum-tn-telemetry",
        selector: "main .grid.lg\\:grid-cols-4",
        mood: "curious",
        titleEs: "Resumen de telemetría en vivo (Soroban RPC)",
        titleEn: "Live telemetry summary (Soroban RPC)",
        bodyEs:
          "Muestra 4 indicadores reales: estado del nodo Testnet y número de ledger actual, tiempo observado de finalidad (4,85 s), y los saldos reales en XLM de las cuentas cliente y profesional.",
        bodyEn:
          "Displays 4 live indicators: Testnet node status & current ledger, observed finality time (4.85s), and real XLM balances for the client and professional accounts.",
      },
      {
        id: "sum-tn-card",
        selector: "main section",
        mood: "pointing",
        titleEs: "Resumen en cadena de AegisCore::get_deal()",
        titleEn: "On-chain AegisCore::get_deal() summary",
        bodyEs:
          "Resume los datos leídos directamente del contrato en Testnet: estado del acuerdo, monto total, monto liberado, plazo de auto-liberación y si la prueba ZK fue verificada.",
        bodyEn:
          "Summarizes live data read directly from the Testnet contract: deal status, total amount, released amount, auto-release window, and whether the ZK proof passed.",
      },
    ];
  }

  if (pathname === "/verify") {
    return [
      {
        id: "sum-ver-result",
        selector: "main .mt-8.space-y-4",
        mood: "celebrate",
        titleEs: "Resumen del resultado de verificación",
        titleEn: "Verification result summary",
        bodyEs:
          "Indica en grande si tu huella COINCIDE o NO COINCIDE tanto con el contrato AegisCore en Stellar Testnet (consulta RPC en vivo) como con la simulación local, mostrando acuerdo, entrega y fecha.",
        bodyEn:
          "Clearly states whether your fingerprint MATCHES or DOES NOT MATCH both the live AegisCore contract on Stellar Testnet and the local registry, with agreement, delivery, and date.",
      },
      {
        id: "sum-ver-scope",
        selector: "main .vault-card",
        mood: "curious",
        titleEs: "Qué certifica (y qué no) el verificador",
        titleEn: "What the verifier proves (and doesn't)",
        bodyEs:
          "Una coincidencia prueba matemáticamente que el archivo es idéntico bit a bit al que se registró en esa fecha. No evalúa calidad ni autoría, y nunca sube el archivo a internet.",
        bodyEn:
          "A match mathematically proves the file is bit-for-bit identical to what was logged on that date. It does not judge quality or authorship, and never uploads the file.",
      },
    ];
  }

  if (pathname === "/settings") {
    return [
      {
        id: "sum-set-role",
        selector: "main > div > section.vault-card",
        mood: "curious",
        titleEs: "Resumen de tu tipo de cuenta y permisos",
        titleEn: "Your account type & permissions summary",
        bodyEs:
          "Indica con qué rol iniciaste sesión (Profesional, Cliente o Árbitro) y las 3 acciones exactas que tu cuenta puede hacer en la plataforma.",
        bodyEn:
          "Shows your signed-in role (Professional, Client, or Arbiter) and the 3 exact permissions enabled for your account.",
      },
    ];
  }

  // Portada "/"
  return [
    {
      id: "sum-home-cost",
      selector: ".portada #costo",
      mood: "curious",
      titleEs: "Resumen del simulador de costos (0,5 %)",
      titleEn: "Cost simulator summary (0.5%)",
      bodyEs:
        "Resume cuánto recibe neto el profesional y cuánto representa la comisión propuesta del 0,5 % para cualquier importe. Los reembolsos al cliente siempre tienen 0 %.",
      bodyEn:
        "Summarizes how much the professional keeps net and the proposed 0.5% fee for any amount. Client refunds always have 0% fee.",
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
