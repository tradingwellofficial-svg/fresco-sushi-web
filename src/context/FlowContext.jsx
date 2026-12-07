import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { useCart } from './CartContext';
import { cartSignature, flowReducer, GUARDED, initialFlow, STAGES } from '../flow/orderFlow';

const Ctx = createContext(null);
const STORAGE = 'fresco-flow-v1';

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE));
    if (!raw || !Object.values(STAGES).includes(raw.stage)) return initialFlow;
    if (raw.stage !== STAGES.DRAFT && !raw.snapshot) return initialFlow; // estado dañado
    return { ...initialFlow, ...raw };
  } catch {
    return initialFlow;
  }
}

export function FlowProvider({ children }) {
  const cart = useCart();
  const [flow, dispatch] = useReducer(flowReducer, undefined, load);

  useEffect(() => {
    try { localStorage.setItem(STORAGE, JSON.stringify(flow)); } catch { /* sin almacenamiento */ }
  }, [flow]);

  // Candado: si el carrito cambia mientras hay una consulta activa, se invalida y hay que consultar de nuevo.
  const sig = useMemo(() => cartSignature(cart.items, cart.service), [cart.items, cart.service]);
  useEffect(() => {
    if (GUARDED.includes(flow.stage) && flow.sig !== sig) dispatch({ type: 'INVALIDATE' });
  }, [flow.stage, flow.sig, sig]);

  const value = useMemo(() => ({ flow, dispatch, sig }), [flow, sig]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useFlow = () => useContext(Ctx);
