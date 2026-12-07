import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { BUSINESS } from '../data/config';
import { calcTotals } from '../utils/format';
import { cartReducer, initialCart, sanitizeCart } from './cartReducer';

const Ctx = createContext(null);
const STORAGE = 'fresco-cart-v2';

function load() {
  try {
    return sanitizeCart(JSON.parse(localStorage.getItem(STORAGE)));
  } catch {
    return initialCart;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, undefined, load);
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
