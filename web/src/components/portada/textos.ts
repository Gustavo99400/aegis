import type { IconoNombre } from "@/components/brand/Iconos";
import type { Lang } from "@/context/LanguageContext";

/* El español es el de brand/pruebas/pinza/index-v6.html. El acuerdo de la cafetería es un ejemplo. */

export interface Punto {
  icono: IconoNombre;
  titulo: string;
  texto: string;
}

const es = {
  h1: "El pago ya está puesto",
  entrada:
    "Para quien trabaja por encargo con clientes en el extranjero. Tu cliente deposita antes de que empieces.",
  crear: "Crear un acuerdo",
  comoFunciona: "Ver cómo funciona",
  claves: ["Cobras por hitos, no al final", "El silencio no te frena", "0,5\u00a0% solo al cobrar"],
  ejemplo: "Ejemplo: sitio web para una cafetería",
  depositado: "Total depositado",
  hitos: [
    ["Diseño", "Aprobado: recibiste $497,50"],
    ["Desarrollo", "Entregado, en revisión"],
    ["Publicación", "Protegido, sin entregar"],
  ],
  verAcuerdo: "Ver un acuerdo de ejemplo",
  deuda: "Entregar primero y cobrar después es prestarle dinero a tu cliente",
  sin: {
    titulo: "Sin depósito",
    pasos: ["Entregas", "Esperas", "¿Cobras?"],
    texto: "Si tu cliente desaparece, pierdes tus horas.",
  },
  con: {
    titulo: "Con Aegis",
    pasos: ["Depósito", "Entregas", "Cobras"],
    texto: "Empiezas con el total ya depositado.",
  },
  flujo: {
    titulo: "Así llega el dinero a ti",
    toca: "Toca para repetir",
    repetir: "Repetir la animación del pago",
    pasos: [
      { titulo: "Tu cliente deposita", texto: "El total queda en medio. Ninguno lo mueve por su cuenta." },
      { titulo: "Entregas", texto: "Registras el hito terminado." },
      { titulo: "Tu cliente revisa", texto: "En el plazo acordado. Aquí, 5 días." },
      { titulo: "Se te paga", texto: "Recibes la parte de ese hito. El resto sigue en medio." },
    ],
  },
  finales: [
    { icono: "aprueba", titulo: "Si aprueba", texto: "Cobras en ese momento." },
    { icono: "reloj", titulo: "Si no responde", texto: "Al vencer el plazo, pides el cobro." },
    {
      icono: "reparto",
      titulo: "Si hay disputa",
      texto: "El hito se pausa y el Consejo de Mediación Aegis decide.",
    },
  ] as Punto[],
  costo: "Cuánto recibes por un hito",
  costoEntrada: "Si no cobras, no pagas.",
  simulador: {
    monto: "Monto del hito",
    recibes: "Recibes",
    comision: "Comisión, 0,5\u00a0%",
    devuelve: "Si se devuelve, 0\u00a0%",
    aCliente: "a tu cliente",
    corte: "El corte es la comisión, a escala. La de la red va aparte.",
    dibujo: "Una moneda con un corte muy fino: el 0,5 % de comisión",
  },
  para: "Para quien entrega aquí y cobra de otro país",
  paraLista: [
    { icono: "persona", titulo: "Freelancers", texto: "Diseñas, programas o escribes." },
    { icono: "equipo", titulo: "Estudios pequeños", texto: "Pagas a tu equipo con cada hito aprobado." },
    { icono: "hitos", titulo: "Proyectos por hitos", texto: "Hasta 20 por acuerdo, en USDC, EURC o XLM." },
  ] as Punto[],
  tuCliente: "Tu cliente",
  tu: "Tú",
  limite: [
    "No es para ti",
    "si necesitas cobrar directo en tu banco: Aegis paga en tu cuenta de Stellar.",
  ],
  cliente: "A tu cliente también le conviene",
  clienteEntrada: "¿Te incomoda pedir un depósito? Envía este mensaje.",
  carta: "Para enviar a tu cliente",
  mensaje: [
    "Hola. Te propongo usar Aegis.",
    "Depositas el total antes de empezar. Queda en medio y apruebas cada hito para pagarlo.",
    "Si algo no está bien, abres una disputa dentro del plazo y ese hito se pausa. Si no respondes, puedo cobrarlo al vencer.",
  ],
  copiar: "Copiar mensaje",
  copiado: "Mensaje copiado.",
  noCopiado: "No se pudo copiar. El mensaje quedó seleccionado para que lo copies tú.",
  gana: [
    { icono: "hoja", titulo: "Revisa antes de pagar", texto: "Ve la entrega y decide." },
    { icono: "reparto", titulo: "Puede disputar un hito", texto: "Los demás siguen." },
    { icono: "vuelve", titulo: "Recupera sin comisión", texto: "Lo devuelto le llega completo." },
  ] as Punto[],
  faq: "Preguntas frecuentes",
  preguntas: [
    [
      "¿Qué pasa si mi cliente no responde?",
      "Si el plazo vence sin disputa, pides el cobro y recibes el hito. No hace falta su aprobación.",
    ],
    [
      "¿Quién decide si hay una disputa?",
      "El Consejo de Mediación Aegis. Puede dártelo todo, devolverlo o repartirlo entre los dos.",
    ],
    ["¿El dinero llega a mi banco?", "No, recibes tokens. Pasarlos a moneda local va aparte."],
    [
      "¿Cuánto dura el plazo de revisión?",
      "Lo eligen al crear el acuerdo. Corre desde que registras la entrega.",
    ],
    [
      "¿Con qué monedas se puede pagar?",
      "USDC, dólares digitales; EURC, euros digitales, y XLM, la moneda de Stellar.",
    ],
    ["¿Y si no puedo terminar un hito?", "Puedes devolverlo. Tu cliente recupera el monto completo."],
    [
      "¿Alguien puede detener los pagos?",
      "Sí. Quien administra el contrato puede activar una pausa general: nadie deposita, cobra ni devuelve mientras dure.",
    ],
  ],
  cierre: "Empieza tu próximo proyecto con el pago puesto",
  necesitas: "Qué necesitas para crear un acuerdo",
  lleva: [
    { icono: "persona", titulo: "Los datos de tu cliente", texto: "Nombre y correo o cuenta de Stellar." },
    { icono: "hitos", titulo: "Tus hitos", texto: "Nombre y monto de cada entrega." },
    { icono: "reloj", titulo: "El plazo de revisión", texto: "3, 5, 7 o 14 días." },
  ] as Punto[],
};

const en: typeof es = {
  h1: "The payment is already in place",
  entrada: "For people who do client work across borders. Your client deposits before you start.",
  crear: "Create an agreement",
  comoFunciona: "See how it works",
  claves: ["Paid per milestone, not at the end", "Silence doesn’t stop you", "0.5% only when you get paid"],
  ejemplo: "Example: website for a coffee shop",
  depositado: "Total deposited",
  hitos: [
    ["Design", "Approved: you received $497.50"],
    ["Development", "Delivered, in review"],
    ["Launch", "Protected, not delivered"],
  ],
  verAcuerdo: "See a sample agreement",
  deuda: "Delivering first and getting paid later is lending your client money",
  sin: {
    titulo: "Without a deposit",
    pasos: ["Deliver", "Wait", "Paid?"],
    texto: "If your client disappears, you lose your hours.",
  },
  con: {
    titulo: "With Aegis",
    pasos: ["Deposit", "Deliver", "Paid"],
    texto: "You start with the full amount already deposited.",
  },
  flujo: {
    titulo: "How the money reaches you",
    toca: "Tap to replay",
    repetir: "Replay the payment animation",
    pasos: [
      { titulo: "Your client deposits", texto: "The total stays in the middle. Neither of you can move it alone." },
      { titulo: "You deliver", texto: "You register the finished milestone." },
      { titulo: "Your client reviews", texto: "Within the agreed window. Here, 5 days." },
      { titulo: "You get paid", texto: "You receive that milestone’s share. The rest stays in the middle." },
    ],
  },
  finales: [
    { icono: "aprueba", titulo: "If they approve", texto: "You get paid right then." },
    { icono: "reloj", titulo: "If they don’t answer", texto: "When the window ends, you claim the payment." },
    {
      icono: "reparto",
      titulo: "If there is a dispute",
      texto: "The milestone pauses and the Aegis Mediation Council decides.",
    },
  ],
  costo: "What you receive for a milestone",
  costoEntrada: "If you don’t get paid, you don’t pay.",
  simulador: {
    monto: "Milestone amount",
    recibes: "You receive",
    comision: "Fee, 0.5%",
    devuelve: "If refunded, 0%",
    aCliente: "to your client",
    corte: "The cut is the fee, to scale. The network fee is separate.",
    dibujo: "A coin with a very thin cut: the 0.5% fee",
  },
  para: "For people who deliver here and get paid from abroad",
  paraLista: [
    { icono: "persona", titulo: "Freelancers", texto: "You design, code or write." },
    { icono: "equipo", titulo: "Small studios", texto: "You pay your team with each approved milestone." },
    { icono: "hitos", titulo: "Milestone projects", texto: "Up to 20 per agreement, in USDC, EURC or XLM." },
  ],
  tuCliente: "Your client",
  tu: "You",
  limite: [
    "It’s not for you",
    "if you need to be paid straight to your bank: Aegis pays into your Stellar account.",
  ],
  cliente: "It works for your client too",
  clienteEntrada: "Is asking for a deposit awkward? Send this message.",
  carta: "To send to your client",
  mensaje: [
    "Hi. I’d like us to use Aegis.",
    "You deposit the total before I start. It stays in the middle and you approve each milestone to pay it.",
    "If something isn’t right, you open a dispute within the window and that milestone pauses. If you don’t answer, I can claim it when the window ends.",
  ],
  copiar: "Copy message",
  copiado: "Message copied.",
  noCopiado: "Couldn’t copy. The message is selected so you can copy it yourself.",
  gana: [
    { icono: "hoja", titulo: "Reviews before paying", texto: "Sees the delivery and decides." },
    { icono: "reparto", titulo: "Can dispute a milestone", texto: "The others continue." },
    { icono: "vuelve", titulo: "Refunds carry no fee", texto: "What is refunded arrives in full." },
  ],
  faq: "Frequently asked questions",
  preguntas: [
    [
      "What if my client doesn’t answer?",
      "If the window ends without a dispute, you claim the payment and receive the milestone. Their approval isn’t needed.",
    ],
    [
      "Who decides a dispute?",
      "The Aegis Mediation Council. It can give you everything, refund it or split it between you.",
    ],
    ["Does the money reach my bank?", "No, you receive tokens. Converting them to local currency is separate."],
    [
      "How long is the review window?",
      "You both choose it when creating the agreement. It runs from the moment you register the delivery.",
    ],
    [
      "Which currencies can be used?",
      "USDC, digital dollars; EURC, digital euros; and XLM, Stellar’s currency.",
    ],
    ["What if I can’t finish a milestone?", "You can refund it. Your client gets the full amount back."],
    [
      "Can anyone stop payments?",
      "Yes. Whoever administers the contract can turn on a general pause: nobody deposits, claims or refunds while it lasts.",
    ],
  ],
  cierre: "Start your next project with the payment in place",
  necesitas: "What you need to create an agreement",
  lleva: [
    { icono: "persona", titulo: "Your client’s details", texto: "Name and email or Stellar account." },
    { icono: "hitos", titulo: "Your milestones", texto: "Name and amount of each delivery." },
    { icono: "reloj", titulo: "The review window", texto: "3, 5, 7 or 14 days." },
  ],
};

export const TEXTOS: Record<Lang, typeof es> = { es, en };
