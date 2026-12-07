import { useState } from 'react';
import { X } from 'lucide-react';
import { missingRequired } from '../data/menuData';

// Selector de opciones y nota para UN producto. Se usa al agregar (bebidas) y al personalizar desde el carrito.
// `qty > 1` ofrece elegir si el cambio aplica a 1 unidad o a todas.
export default function ItemOptionsModal({ title, schema, initialOpts = [], initialNote = '', qty = 1, saveLabel = 'Guardar', onSave, onClose }) {
  const [vals, setVals] = useState(() => Object.fromEntries(initialOpts.map((o) => [o.id, o.values])));
  const [note, setNote] = useState(initialNote);
  const [scope, setScope] = useState(qty > 1 ? 'one' : 'all');
  const [err, setErr] = useState('');

  const toggle = (o, c) => {
    setErr('');
    setVals((v) => {
      const cur = v[o.id] || [];
      if (o.type === 'single') return { ...v, [o.id]: [c] };
      return { ...v, [o.id]: cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c] };
    });
  };

  const save = () => {
    const opts = schema.map((o) => ({ id: o.id, label: o.label, values: vals[o.id] || [] })).filter((o) => o.values.length);
    const missing = missingRequired(schema, opts);
    if (missing.length) return setErr(`Falta elegir: ${missing.join(', ')}.`);
    onSave({ opts, note: note.trim(), scope });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end bg-black/50 sm:items-center sm:justify-center" role="dialog" aria-modal="true" aria-label={`Opciones de ${title}`}>
      <div className="max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-brand-cream p-5 sm:max-w-md sm:rounded-3xl">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-extrabold">{title}</h3>
          <button aria-label="Cerrar" onClick={onClose}><X /></button>
        </div>

        {qty > 1 && (
          <fieldset className="mt-3">
            <legend className="mb-1 text-sm font-bold">Tienes {qty} unidades. ¿A cuáles aplica este cambio?</legend>
            <div className="grid grid-cols-2 gap-2">
              {[['one', 'Solo a 1 unidad'], ['all', `A las ${qty} unidades`]].map(([id, label]) => (
                <button key={id} type="button" aria-pressed={scope === id} onClick={() => setScope(id)}
                  className={`rounded-xl border px-3 py-2 text-sm font-semibold ${scope === id ? 'border-brand-dark bg-brand-dark text-white' : 'border-brand-dark/20 bg-white'}`}>{label}</button>
              ))}
            </div>
          </fieldset>
        )}

        {schema.map((o) => (
          <fieldset key={o.id} className="mt-4">
            <legend className="mb-1 text-sm font-bold">{o.label}{o.required ? ' (obligatorio)' : ' (opcional)'}</legend>
            <div className="flex flex-wrap gap-2">
              {o.choices.map((c) => {
                const on = (vals[o.id] || []).includes(c);
                return (
                  <button key={c} type="button" aria-pressed={on} onClick={() => toggle(o, c)}
                    className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${on ? 'border-brand bg-brand text-white' : 'border-brand-dark/20 bg-white'}`}>
                    {o.type === 'multi' && o.id === 'sin' ? `Sin ${c}` : c}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}

        <div className="mt-4">
          <label className="label" htmlFor="inote">Nota para este ítem (opcional)</label>
          <input id="inote" maxLength={140} className="field" placeholder="Ej. poco picante" value={note} onChange={(e) => setNote(e.target.value)} />
        </div>

        {err && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{err}</p>}
        <button onClick={save} className="btn btn-primary mt-4 w-full">{saveLabel}</button>
      </div>
    </div>
  );
}
