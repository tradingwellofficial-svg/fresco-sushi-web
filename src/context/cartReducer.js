// Reducer puro del carrito (sin React) para poder probarlo con `npm test`.
// Cada LÍNEA del carrito = un producto + sus opciones + su nota. Dos unidades con opciones distintas son líneas distintas.

export const initialCart = {
  items: [],
  service: { mode: 'pickup', date: '', time: '', people: 2, reference: '', coords: null },
};

const normOpts = (opts = []) =>
  opts
    .filter((o) => o.values && o.values.length)
    .map((o) => [o.id, [...o.values].sort()])
    .sort((a, b) => (a[0] < b[0] ? -1 : 1));

export const lineKey = (l) =>
  JSON.stringify([l.id, [...(l.choices || [])].sort(), normOpts(l.opts), (l.note || '').trim()]);

export function makeLine(item, qty = 1) {
  const line = {
    id: item.id,
    name: item.name,
    price: item.price ?? null,
    choices: item.choices || [],
    opts: (item.opts || []).filter((o) => o.values && o.values.length),
    note: (item.note || '').trim(),
    qty,
  };
  return { ...line, key: lineKey(line) };
}

function addLine(items, line) {
  const found = items.find((i) => i.key === line.key);
  return found
    ? items.map((i) => (i.key === line.key ? { ...i, qty: i.qty + line.qty } : i))
    : [...items, line];
}

export function cartReducer(state, a) {
  switch (a.type) {
    case 'ADD':
      return { ...state, items: addLine(state.items, makeLine(a.item)) };
    case 'QTY':
      return {
        ...state,
        items: state.items.map((i) => (i.key === a.key ? { ...i, qty: i.qty + a.delta } : i)).filter((i) => i.qty > 0),
      };
    case 'CUSTOMIZE': {
      // scope 'one': solo 1 unidad de la línea cambia (se separa). scope 'all': cambian todas las unidades.
      const cur = state.items.find((i) => i.key === a.key);
      if (!cur) return state;
      const split = a.scope === 'one' && cur.qty > 1;
      const changed = makeLine({ ...cur, opts: a.opts, note: a.note }, split ? 1 : cur.qty);
      if (changed.key === cur.key) return state;
      const out = [];
      for (const i of state.items) {
        if (i.key !== a.key) { out.push(i); continue; }
        if (split) out.push({ ...i, qty: i.qty - 1 });
        out.push(changed);
      }
      return { ...state, items: out.reduce((acc, l) => addLine(acc, l), []) };
    }
    case 'SERVICE':
      return { ...state, service: { ...state.service, ...a.patch } };
    case 'CLEAR':
      return { ...initialCart, service: { ...initialCart.service, mode: state.service.mode } };
    default:
      return state;
  }
}

// Al cargar del navegador se reconstruyen las líneas para tolerar datos viejos o dañados.
export function sanitizeCart(raw) {
  if (!raw || !Array.isArray(raw.items)) return initialCart;
  return {
    items: raw.items.filter((i) => i && i.id).map((i) => makeLine(i, Math.max(1, Number(i.qty) || 1))),
    service: { ...initialCart.service, ...(raw.service || {}) },
  };
}
