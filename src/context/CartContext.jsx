import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { BUSINESS } from '../data/config';
import { calcTotals } from '../utils/format';

const Ctx = createContext(null);
const STORAGE = 'fresco-cart-v1';

const initial = {
  items: [],
  service: { mode: 'pickup', date: '', time: '', people: 2, reference: '', coords: null },
};

function reducer(state, a) {
  switch (a.type) {
    case 'ADD': {
      const key = `${a.item.id}|${[...(a.item.choices || [])].sort().join(',')}`;
      const found = state.items.find((i) => i.key === key);
      const items = found
        ? state.items.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
        : [...state.items, { key, id: a.item.id, name: a.item.name, price: a.item.price, choices: a.item.choices || [], note: '', qty: 1 }];
      return { ...state, items };
    }
    case 'QTY':
      return { ...state, items: state.items.map((i) => (i.key === a.key ? { ...i, qty: i.qty + a.delta } : i)).filter((i) => i.qty > 0) };
    case 'NOTE':
      return { ...state, items: state.items.map((i) => (i.key === a.key ? { ...i, note: a.note } : i)) };
    case 'SERVICE':
      return { ...state, service: { ...state.service, ...a.patch } };
    case 'CLEAR':
      return { ...initial, service: { ...initial.service, mode: state.service.mode } };
    default:
      return state;
  }
}

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE));
    return raw?.items ? raw : initial;
  } catch {
    return initial;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    try { localStorage.setItem(STORAGE, JSON.stringify(state)); } catch { /* sin almacenamiento */ }
  }, [state]);

  const value = useMemo(() => {
    const totals = calcTotals(state.items, state.service, BUSINESS.deliveryFee);
    const count = state.items.reduce((a, i) => a + i.qty, 0);
    return { ...state, totals, count, dispatch };
  }, [state]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useCart = () => useContext(Ctx);
