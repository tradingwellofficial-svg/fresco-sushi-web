// Máquina de estados del pedido (pura, sin React):
//   draft -> pending_wa -> final_confirm -> payment        (cancelable desde las 3 últimas)
// Cualquier cambio en el carrito mientras hay una consulta activa invalida el flujo y vuelve a draft.

export const STAGES = {
  DRAFT: 'draft',               // Estado 1: armando el pedido
  PENDING: 'pending_wa',        // Estado 2: pendiente de validación por WhatsApp
  FINAL: 'final_confirm',       // Estado 3: confirmación final
  PAYMENT: 'payment',           // Estado 4: pago o cancelación
  CANCELLED: 'cancelled',
};

export const GUARDED = [STAGES.PENDING, STAGES.FINAL, STAGES.PAYMENT];
export const OTHER_REASON = 'Otro motivo';
export const CANCEL_REASONS = [
  'Un producto no está disponible',
  'Cambié de opinión',
  'Me equivoqué al armar el pedido',
  'El negocio demoró en responder',
  OTHER_REASON,
];
export const CHANGED_NOTICE =
  'Modificaste tu pedido después de consultarlo. Para evitar errores, debes consultar de nuevo por WhatsApp antes de confirmar.';

export const initialFlow = {
  stage: STAGES.DRAFT,
  folio: null,       // código temporal de la consulta, ej. CON-K3F9A2
  sig: null,         // firma del carrito consultado
  snapshot: null,    // copia congelada del pedido consultado (cliente, servicio, ítems, totales)
  sentAt: null,      // cuándo se abrió WhatsApp con la consulta
  ack: false,        // declaración del usuario de haber recibido validación
  order: null,       // pedido formal (al confirmar)
  cancellation: null,
  notice: '',
};

export function newFolio(now = Date.now(), rnd = Math.random) {
  const t = now.toString(36).slice(-4).toUpperCase();
  const r = Math.floor(rnd() * 36 ** 3).toString(36).toUpperCase().padStart(3, '0');
  return `CON-${t}${r}`;
}

// Firma estable de lo que el negocio validó: productos, opciones, notas, cantidades y datos del servicio.
export function cartSignature(items, service) {
  const delivery = service.mode === 'delivery';
  const dine = service.mode === 'dine';
  const s = {
    mode: service.mode,
    date: dine ? service.date : '',
    time: dine ? service.time : '',
    people: dine ? Number(service.people) : null,
    reference: delivery ? (service.reference || '').trim() : '',
    coords: delivery && service.coords ? service.coords.map((n) => Number(n).toFixed(5)) : null,
  };
  return JSON.stringify([items.map((i) => [i.key, i.qty]), s]);
}

export function flowReducer(state, a) {
  const s = state.stage;
  switch (a.type) {
    case 'START_CONSULT':
      if (s !== STAGES.DRAFT || !a.snapshot?.items?.length || !a.folio || !a.sig) return state;
      return { ...initialFlow, stage: STAGES.PENDING, folio: a.folio, sig: a.sig, snapshot: a.snapshot };
    case 'MARK_SENT':
      if (s !== STAGES.PENDING) return state;
      return { ...state, sentAt: a.at };
    case 'SET_ACK':
      if (s !== STAGES.PENDING) return state;
      return { ...state, ack: Boolean(a.value) && Boolean(state.sentAt) }; // no se puede declarar sin haber enviado
    case 'GOTO_FINAL':
      if (s !== STAGES.PENDING || !state.sentAt || !state.ack) return state;
      return { ...state, stage: STAGES.FINAL };
    case 'CONFIRM_FINAL':
      if (s !== STAGES.FINAL || !a.order) return state;
      return { ...state, stage: STAGES.PAYMENT, order: { ...a.order, folio: state.folio } };
    case 'BACK_TO_DRAFT':
      if (s !== STAGES.PENDING && s !== STAGES.FINAL) return state;
      return { ...initialFlow, notice: a.notice || '' };
    case 'INVALIDATE':
      if (!GUARDED.includes(s)) return state;
      return { ...initialFlow, notice: a.notice || CHANGED_NOTICE };
    case 'DISMISS_NOTICE':
      return { ...state, notice: '' };
    case 'CANCEL': {
      if (!GUARDED.includes(s)) return state;
      const reason = (a.reason || '').trim();
      const detail = (a.detail || '').trim();
      if (!reason) return state;
      if (reason === OTHER_REASON && detail.length < 3) return state;
      return {
        ...state,
        stage: STAGES.CANCELLED,
        cancellation: {
          folio: state.folio,
          orderNumber: state.order?.number || null,
          stageAtCancel: s,
          reason,
          detail,
          total: state.snapshot?.totals?.total ?? null,
          at: a.at,
        },
      };
    }
    case 'RESET':
      return initialFlow;
    default:
      return state;
  }
}

// Registro local de cancelaciones (últimas 20) para que el negocio/usuario pueda revisarlas.
export function logCancellation(entry) {
  try {
    const key = 'fresco-cancel-log';
    const list = JSON.parse(localStorage.getItem(key) || '[]');
    localStorage.setItem(key, JSON.stringify([entry, ...list].slice(0, 20)));
  } catch { /* sin almacenamiento disponible */ }
}
