import { useMemo, useState } from 'react';
import { LayoutGrid, List, Plus, Search, X, Minus } from 'lucide-react';
import { CATEGORIES, MENU, COMBO_ROLES, getOptions, hasRequired } from '../data/menuData';
import ItemOptionsModal from './ItemOptionsModal';
import { money, normalize } from '../utils/format';
import { useCart } from '../context/CartContext';

function PriceTag({ item }) {
  return item.price == null ? (
    <span className="rounded-full bg-brand-mist px-2.5 py-1 text-xs font-semibold text-brand-dark">Consultar</span>
  ) : (
    <span className="rounded-full bg-brand-lime/60 px-2.5 py-1 text-sm font-bold text-brand-dark">{money(item.price)}</span>
  );
}

function Meta({ item }) {
  const bits = [];
  if (item.pieces) bits.push(`${item.pieces} piezas`);
  if (item.style) bits.push(item.style);
  if (item.signature) bits.push('Firma de la casa');
  return bits.length ? <p className="text-xs font-medium text-brand">{bits.join(', ')}</p> : null;
}

function Card({ item, onAdd }) {
  return (
    <article className="flex flex-col rounded-2xl border border-brand-dark/10 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold leading-tight">{item.name}</h3>
          <Meta item={item} />
        </div>
        <PriceTag item={item} />
      </div>
      <p className="mt-2 text-sm text-brand-dark/80">{item.ingredients}</p>
      {item.topping && <p className="mt-1 text-sm"><span className="font-semibold">Topping:</span> {item.topping}</p>}
      <button onClick={() => onAdd(item)} className="btn btn-primary mt-4 self-start">
        <Plus size={16} /> {item.picks ? 'Elegir roles' : hasRequired(item) ? 'Elegir opciones' : 'Agregar'}
      </button>
    </article>
  );
}

function Row({ item, onAdd }) {
  return (
    <article className="flex items-center gap-3 border-b border-brand-dark/10 py-3">
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold">{item.name} <span className="font-normal text-brand">{item.pieces ? `(${item.pieces} pzs)` : ''}</span></h3>
        <p className="truncate text-xs text-brand-dark/70">{item.ingredients}</p>
      </div>
      <PriceTag item={item} />
      <button aria-label={`Agregar ${item.name}`} onClick={() => onAdd(item)} className="btn btn-primary !p-2"><Plus size={16} /></button>
    </article>
  );
}

function ComboModal({ combo, onClose }) {
  const { dispatch } = useCart();
  const [sel, setSel] = useState({});
  const total = Object.values(sel).reduce((a, b) => a + b, 0);
  const change = (id, d) => setSel((s) => {
    const next = Math.max(0, (s[id] || 0) + d);
    if (d > 0 && total >= combo.picks) return s;
    return { ...s, [id]: next };
  });
  const confirm = () => {
    const choices = Object.entries(sel).flatMap(([id, n]) => Array(n).fill(COMBO_ROLES.find((r) => r.id === id).name));
    dispatch({ type: 'ADD', item: { ...combo, choices } });
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/50 sm:items-center sm:justify-center" role="dialog" aria-modal="true" aria-label={`Elegir roles para ${combo.name}`}>
      <div className="max-h-[88vh] w-full overflow-y-auto rounded-t-3xl bg-brand-cream p-5 sm:max-w-lg sm:rounded-3xl">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-extrabold">{combo.name}: {combo.pieces} piezas, {money(combo.price)}</h3>
            <p className="text-sm text-brand-dark/70">Elige {combo.picks} roles. Incluye 100 g de ensalada de wakame y cangrejo y {combo.drink.toLowerCase()}.</p>
          </div>
          <button aria-label="Cerrar" onClick={onClose} className="p-1"><X /></button>
        </div>
        <p className="mt-3 text-sm font-semibold">{total} de {combo.picks} elegidos</p>
        <ul className="mt-2 divide-y divide-brand-dark/10">
          {COMBO_ROLES.map((r) => (
            <li key={r.id} className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-semibold">{r.name}</p>
                <p className="text-xs text-brand-dark/60">{r.pieces} piezas</p>
              </div>
              <div className="flex items-center gap-2">
                <button aria-label={`Quitar ${r.name}`} className="btn btn-ghost !p-1.5" onClick={() => change(r.id, -1)}><Minus size={14} /></button>
                <span className="w-5 text-center text-sm font-bold">{sel[r.id] || 0}</span>
                <button aria-label={`Sumar ${r.name}`} className="btn btn-ghost !p-1.5" onClick={() => change(r.id, 1)}><Plus size={14} /></button>
              </div>
            </li>
          ))}
        </ul>
        <button disabled={total !== combo.picks} onClick={confirm} className="btn btn-primary mt-4 w-full">
          {total === combo.picks ? 'Agregar combo al pedido' : `Faltan ${combo.picks - total} rol(es)`}
        </button>
      </div>
    </div>
  );
}

export default function Menu() {
  const { dispatch } = useCart();
  const [view, setView] = useState('catalog');
  const [cat, setCat] = useState('all');
  const [q, setQ] = useState('');
  const [combo, setCombo] = useState(null);
  const [optItem, setOptItem] = useState(null);

  const items = useMemo(() => {
    const nq = normalize(q);
    return MENU.filter((i) => (cat === 'all' || i.category === cat) &&
      (!nq || normalize(`${i.name} ${i.ingredients} ${i.topping || ''}`).includes(nq)));
  }, [cat, q]);

  const add = (item) => {
    if (item.picks) return setCombo(item);
    if (hasRequired(item)) return setOptItem(item); // bebidas: se elige antes de agregar
    dispatch({ type: 'ADD', item });
  };

  return (
    <section id="menu" className="mx-auto max-w-5xl px-4 py-8">
      <h2 className="text-2xl font-extrabold">Nuestra carta</h2>
      <div className="sticky top-14 z-20 -mx-4 mt-3 space-y-2 bg-brand-cream/95 px-4 py-2 backdrop-blur">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-3 text-brand-dark/50" />
            <input className="field pl-9" placeholder="Busca por nombre o ingrediente" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar en el menú" />
          </div>
          <div className="flex overflow-hidden rounded-xl border border-brand-dark/20 bg-white" role="group" aria-label="Tipo de vista">
            <button aria-pressed={view === 'catalog'} aria-label="Vista catálogo" onClick={() => setView('catalog')} className={`px-3 ${view === 'catalog' ? 'bg-brand text-white' : ''}`}><LayoutGrid size={18} /></button>
            <button aria-pressed={view === 'list'} aria-label="Vista lista" onClick={() => setView('list')} className={`px-3 ${view === 'list' ? 'bg-brand text-white' : ''}`}><List size={18} /></button>
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[{ id: 'all', label: 'Todo' }, ...CATEGORIES].map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)} aria-pressed={cat === c.id}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-semibold ${cat === c.id ? 'border-brand-dark bg-brand-dark text-white' : 'border-brand-dark/20 bg-white'}`}>
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 && <p className="mt-8 text-center text-sm text-brand-dark/70">No encontramos platos con "{q}". Prueba con otro ingrediente, por ejemplo salmón o pollo.</p>}

      {(cat === 'all' ? CATEGORIES : CATEGORIES.filter((c) => c.id === cat)).map((c) => {
        const list = items.filter((i) => i.category === c.id);
        if (!list.length) return null;
        return (
          <div key={c.id} className="mt-6">
            <h3 className="text-lg font-bold">{c.label}</h3>
            <p className="mb-3 text-sm text-brand-dark/60">{c.hint}</p>
            {view === 'catalog'
              ? <div className="grid gap-3 sm:grid-cols-2">{list.map((i) => <Card key={i.id} item={i} onAdd={add} />)}</div>
              : <div>{list.map((i) => <Row key={i.id} item={i} onAdd={add} />)}</div>}
          </div>
        );
      })}
      {optItem && (
        <ItemOptionsModal title={optItem.name} schema={getOptions(optItem)} saveLabel="Agregar al pedido"
          onSave={({ opts, note }) => { dispatch({ type: 'ADD', item: { ...optItem, opts, note } }); setOptItem(null); }}
          onClose={() => setOptItem(null)} />
      )}
      {combo && <ComboModal combo={combo} onClose={() => setCombo(null)} />}
    </section>
  );
}
