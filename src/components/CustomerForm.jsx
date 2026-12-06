import { useState } from 'react';
import { X } from 'lucide-react';

const PREFIXES = ['V', 'E', 'J', 'G', 'P'];
const PHONE = /^(0412|0414|0416|0424|0426|02\d\d)\d{7}$/;

export default function CustomerForm({ initial, onSubmit, onClose }) {
  const [f, setF] = useState(initial || { name: '', prefix: 'V', doc: '', phone: '' });
  const [err, setErr] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const digitsPhone = f.phone.replace(/\D/g, '');
    const next = {};
    if (f.name.trim().length < 3) next.name = 'Escribe tu nombre completo o razón social.';
    if (!/^[0-9]{5,10}$/.test(f.doc.replace(/[-\s]/g, ''))) next.doc = 'Escribe solo los números de tu cédula o RIF (5 a 10 dígitos).';
    if (!PHONE.test(digitsPhone)) next.phone = 'Usa un teléfono venezolano, por ejemplo 0414-0000000.';
    setErr(next);
    if (Object.keys(next).length) return;
    onSubmit({ ...f, name: f.name.trim(), doc: f.doc.replace(/[-\s]/g, ''), phone: `${digitsPhone.slice(0, 4)}-${digitsPhone.slice(4)}` });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end bg-black/50 sm:items-center sm:justify-center" role="dialog" aria-modal="true" aria-label="Datos del cliente">
      <form onSubmit={submit} noValidate className="w-full space-y-4 rounded-t-3xl bg-brand-cream p-5 sm:max-w-md sm:rounded-3xl">
        <div className="flex items-center justify-between">
          <div><h2 className="text-lg font-extrabold">Datos para tu factura</h2><p className="text-sm text-brand-dark/70">Son 3 datos y generamos tu factura al instante.</p></div>
          <button type="button" aria-label="Cerrar" onClick={onClose}><X /></button>
        </div>
        <div>
          <label className="label" htmlFor="n">Nombre completo o razón social</label>
          <input id="n" className="field" placeholder="Ej. Emilio Pérez o Inversiones XYZ C.A." value={f.name} onChange={set('name')} autoComplete="name" />
          {err.name && <p role="alert" className="mt-1 text-xs text-red-700">{err.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor="doc">Cédula o RIF</label>
          <div className="flex gap-2">
            <select aria-label="Prefijo" className="field !w-20" value={f.prefix} onChange={set('prefix')}>{PREFIXES.map((p) => <option key={p}>{p}</option>)}</select>
            <input id="doc" inputMode="numeric" className="field" placeholder="12345678" value={f.doc} onChange={set('doc')} />
          </div>
          {err.doc && <p role="alert" className="mt-1 text-xs text-red-700">{err.doc}</p>}
        </div>
        <div>
          <label className="label" htmlFor="ph">Teléfono de contacto</label>
          <input id="ph" inputMode="tel" className="field" placeholder="0414-0000000" value={f.phone} onChange={set('phone')} autoComplete="tel" />
          {err.phone && <p role="alert" className="mt-1 text-xs text-red-700">{err.phone}</p>}
        </div>
        <button className="btn btn-primary w-full" type="submit">Generar factura</button>
      </form>
    </div>
  );
}
