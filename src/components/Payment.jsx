import { useState } from 'react';
import { Check, Copy, MessageCircle } from 'lucide-react';
import { BUSINESS } from '../data/config';
import { buildWhatsAppMessage, whatsappUrl } from '../utils/whatsapp';

function CopyRow({ label, value, shown }) {
  const [ok, setOk] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); }
    catch {
      const t = document.createElement('textarea'); t.value = value; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
    }
    setOk(true); setTimeout(() => setOk(false), 1500);
  };
  return (
    <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
      <div><p className="text-[11px] text-brand-dark/60">{label}</p><p className="text-sm font-bold">{shown || value}</p></div>
      <button type="button" onClick={copy} className="btn btn-ghost !px-3 !py-1.5" aria-label={`Copiar ${label}`}>
        {ok ? <><Check size={14} /> Copiado</> : <><Copy size={14} /> Copiar</>}
      </button>
    </div>
  );
}

export default function Payment({ order, onSent }) {
  const pm = BUSINESS.pagoMovil;
  const [p, setP] = useState({ method: 'pagomovil', reference: '', currency: '', change: '' });
  const [error, setError] = useState('');
  const set = (patch) => setP({ ...p, ...patch });

  const send = () => {
    if (p.method === 'cash' && !p.currency) return setError('Elige si pagarás en dólares o en bolívares.');
    if (p.method === 'pagomovil' && p.reference && !/^\d{4,6}$/.test(p.reference)) return setError('La referencia debe tener 4 a 6 dígitos.');
    setError('');
    window.open(whatsappUrl(buildWhatsAppMessage(order, p)), '_blank', 'noopener');
    onSent?.();
  };

  return (
    <section aria-labelledby="pagar" className="mt-6 rounded-2xl border-2 border-brand bg-brand-mist p-4">
      <h2 id="pagar" className="text-xl font-extrabold">PAGAR</h2>
      <p className="text-sm text-brand-dark/70">Elige cómo pagas y envía tu pedido a recepción.</p>

      <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Método de pago">
        {[['pagomovil', 'Pago Móvil Banesco'], ['cash', 'Efectivo']].map(([id, label]) => (
          <button key={id} aria-pressed={p.method === id} onClick={() => set({ method: id })}
            className={`rounded-xl border px-3 py-2.5 text-sm font-bold ${p.method === id ? 'border-brand-dark bg-brand-dark text-white' : 'border-brand-dark/20 bg-white'}`}>{label}</button>
        ))}
      </div>

      {p.method === 'pagomovil' && !pm.phone ? (
        <p className="mt-3 rounded-xl bg-white p-3 text-sm">Los datos de Pago Móvil se confirman por WhatsApp. Toca el botón de abajo para enviar tu pedido y te los compartimos al instante.</p>
      ) : p.method === 'pagomovil' ? (
        <div className="mt-3 space-y-2">
          <CopyRow label="Banco" value={`${pm.bankCode}`} shown={`${pm.bankCode} - ${pm.bankName}`} />
          <CopyRow label="Teléfono" value={pm.phone} shown={pm.phoneDisplay} />
          <CopyRow label="Cédula / ID" value={pm.id} />
          <CopyRow label="Beneficiario" value={pm.holder} />
          <div>
            <label className="label mt-2" htmlFor="ref">Referencia del pago (últimos 4 a 6 dígitos, opcional)</label>
            <input id="ref" inputMode="numeric" maxLength={6} className="field" value={p.reference} onChange={(e) => set({ reference: e.target.value.replace(/\D/g, '') })} placeholder="123456" />
          </div>
        </div>
      ) : (
        <div className="mt-3 space-y-3">
          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Moneda del efectivo">
            {[['USD', 'Efectivo en Dólares ($ USD)'], ['VES', 'Efectivo en Bolívares (Bs.)']].map(([id, label]) => (
              <button key={id} aria-pressed={p.currency === id} onClick={() => set({ currency: id })}
                className={`rounded-xl border px-2 py-2.5 text-xs font-bold ${p.currency === id ? 'border-brand bg-brand text-white' : 'border-brand-dark/20 bg-white'}`}>{label}</button>
            ))}
          </div>
          {p.currency === 'VES' && <p className="text-xs text-brand-dark/70">El monto en bolívares se confirma por WhatsApp según la tasa del día.</p>}
          <div>
            <label className="label" htmlFor="chg">¿Con qué billete pagas? (opcional)</label>
            <input id="chg" className="field" placeholder="Ej. Pago con billete de $20, necesito cambio" value={p.change} onChange={(e) => set({ change: e.target.value })} />
          </div>
        </div>
      )}

      {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{error}</p>}
      <button onClick={send} className="btn btn-primary mt-4 w-full !py-3.5 text-base"><MessageCircle size={18} /> Notificar pedido al WhatsApp del negocio</button>
      <p className="mt-2 text-center text-xs text-brand-dark/60">Se abrirá WhatsApp con tu pedido listo para enviar. Si pagas por Pago Móvil, adjunta el comprobante en ese chat.</p>
    </section>
  );
}
