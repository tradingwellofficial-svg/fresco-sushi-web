import { lazy, Suspense, useState } from 'react';
import { Minus, Plus, SlidersHorizontal, Store, Truck, Utensils, X } from 'lucide-react';
import { BUSINESS } from '../data/config';
import { getItem, getOptions } from '../data/menuData';
import { useCart } from '../context/CartContext';
import { useFlow } from '../context/FlowContext';
import { itemDetails, itemLine, money } from '../utils/format';
import ItemOptionsModal from './ItemOptionsModal';

const MapPicker = lazy(() => import('./MapPicker'));

const MODES = [
  { id: 'dine', label: 'Comer en el local', sub: 'Reserva de mesa', Icon: Utensils },
  { id: 'delivery', label: 'Delivery', sub: `+ ${money(BUSINESS.deliveryFee)} fijo`, Icon: Truck },
  { id: 'pickup', label: 'Retiro en local', sub: 'Gratis', Icon: Store },
];

export function validateService(s) {
  if (s.mode === 'dine') {
    if (!s.date || !s.time) return 'Indica la fecha y la hora estimada de tu reserva.';
    if (!(Number(s.people) >= 1)) return 'Indica cuántas personas irán a la mesa.';
  }
  if (s.mode === 'delivery') {
    if (!s.coords) return 'Marca tu ubicación en el mapa para el delivery.';
    if (s.reference.trim().length < 5) return 'Escribe la referencia de tu dirección (urbanización, calle, casa o edificio).';
  }
  return '';
}

export default function CartPanel({ open, onClose, onConfirm }) {
  const { items, service, totals, dispatch } = useCart();
  const { flow, dispatch: flowDispatch } = useFlow();
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // línea que se está personalizando
  if (!open) return null;
  const set = (patch) => dispatch({ type: 'SERVICE', patch });
  const today = new Date().toISOString().slice(0, 10);

  const confirm = () => {
    if (!items.length) return setError('Agrega al menos un plato a tu pedido.');
    const err = validateService(service);
    setError(err);
    if (!err) onConfirm();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" role="dialog" aria-modal="true" aria-label="Tu pedido">
      <div className="flex h-full w-full max-w-md flex-col bg-brand-cream">
        <header className="flex items-center justify-between border-b border-brand-dark/10 px-4 py-3">
          <h2 className="text-lg font-extrabold">Tu pedido</h2>
          <button aria-label="Cerrar pedido" onClick={onClose}><X /></button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          {flow.notice && (
            <div role="status" className="flex items-start justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm">
              <span>{flow.notice}</span>
              <button aria-label="Cerrar aviso" onClick={() => flowDispatch({ type: 'DISMISS_NOTICE' })}><X size={16} /></button>
            </div>
          )}

          {items.length === 0 ? (
            <p className="py-10 text-center text-sm text-brand-dark/70">Tu pedido está vacío. Agrega roles, combos, ensaladas o bebidas desde la carta.</p>
          ) : (
            <ul className="space-y-3">
              {items.map((i) => (
                <li key={i.key} className="rounded-xl border border-brand-dark/10 bg-white p-3">
                  <div className="flex justify-between gap-2">
                    <p className="text-sm font-bold">{itemLine(i)}</p>
                    <p className="text-sm font-bold">{i.price == null ? 'Consultar' : money(i.price * i.qty)}</p>
                  </div>
                  {itemDetails(i).map((d) => <p key={d} className="text-xs italic text-brand-dark/70">{d}</p>)}
                  <div className="mt-2 flex items-center gap-2">
                    <button aria-label="Quitar uno" className="btn btn-ghost !p-1.5" onClick={() => dispatch({ type: 'QTY', key: i.key, delta: -1 })}><Minus size={14} /></button>
                    <span className="w-5 text-center text-sm font-bold">{i.qty}</span>
                    <button aria-label="Sumar uno" className="btn btn-ghost !p-1.5" onClick={() => dispatch({ type: 'QTY', key: i.key, delta: 1 })}><Plus size={14} /></button>
                    <button className="btn btn-ghost ml-auto !px-3 !py-1.5 text-xs" onClick={() => setEditing(i)}><SlidersHorizontal size={14} /> Personalizar</button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <fieldset>
            <legend className="mb-2 text-sm font-bold">¿Cómo quieres tu pedido?</legend>
            <div className="grid grid-cols-3 gap-2">
              {MODES.map(({ id, label, sub, Icon }) => (
                <button key={id} type="button" aria-pressed={service.mode === id} onClick={() => set({ mode: id })}
                  className={`rounded-xl border p-2 text-center ${service.mode === id ? 'border-brand-dark bg-brand-dark text-white' : 'border-brand-dark/20 bg-white'}`}>
                  <Icon size={18} className="mx-auto" />
                  <span className="mt-1 block text-xs font-bold leading-tight">{label}</span>
                  <span className="block text-[11px] opacity-80">{sub}</span>
                </button>
              ))}
            </div>
          </fieldset>

          {service.mode === 'dine' && (
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label" htmlFor="d">Fecha</label><input id="d" type="date" min={today} className="field" value={service.date} onChange={(e) => set({ date: e.target.value })} /></div>
              <div><label className="label" htmlFor="t">Hora estimada</label><input id="t" type="time" className="field" value={service.time} onChange={(e) => set({ time: e.target.value })} /></div>
              <div className="col-span-2"><label className="label" htmlFor="p">Cantidad de personas</label>
                <input id="p" type="number" min={1} max={60} className="field" value={service.people} onChange={(e) => set({ people: Math.max(1, Number(e.target.value) || 1) })} /></div>
            </div>
          )}

          {service.mode === 'delivery' && (
            <div className="space-y-3">
              <Suspense fallback={<p className="text-sm">Cargando mapa...</p>}>
                <MapPicker coords={service.coords} onChange={(c) => set({ coords: c })} />
              </Suspense>
              <div><label className="label" htmlFor="r">Referencia de la dirección</label>
                <textarea id="r" rows={2} className="field" placeholder="Urbanización, calle, casa o edificio, punto de referencia" value={service.reference} onChange={(e) => set({ reference: e.target.value })} /></div>
            </div>
          )}

          {service.mode === 'pickup' && <p className="rounded-xl bg-brand-mist p-3 text-sm">Retira en {BUSINESS.addressShort}. Sin costo.</p>}
        </div>

        <footer className="space-y-2 border-t border-brand-dark/10 bg-white p-4">
          <div className="flex justify-between text-sm"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>
          {totals.delivery > 0 && <div className="flex justify-between text-sm"><span>Delivery</span><span>{money(totals.delivery)}</span></div>}
          <div className="flex justify-between text-lg font-extrabold"><span>Total</span><span>{money(totals.total)}</span></div>
          {totals.pending.length > 0 && <p className="text-xs text-brand-dark/70">Hay productos sin precio publicado. Te confirmamos su valor por WhatsApp.</p>}
          {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
          <button onClick={confirm} className="btn btn-primary w-full">Consultar disponibilidad por WhatsApp</button>
          <p className="text-center text-xs text-brand-dark/60">Todavía no se paga: primero confirmamos que todo esté disponible.</p>
        </footer>
      </div>

      {editing && (
        <ItemOptionsModal
          title={itemLine(editing)}
          schema={getOptions(getItem(editing.id) || { id: editing.id })}
          initialOpts={editing.opts}
          initialNote={editing.note}
          qty={editing.qty}
          saveLabel="Guardar cambios"
          onSave={({ opts, note, scope }) => { dispatch({ type: 'CUSTOMIZE', key: editing.key, scope, opts, note }); setEditing(null); }}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
