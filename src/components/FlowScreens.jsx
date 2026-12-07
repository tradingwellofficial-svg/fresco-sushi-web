import { useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Download, Image as ImageIcon, MessageCircle, Share2, XCircle } from 'lucide-react';
import { BUSINESS } from '../data/config';
import { CANCEL_REASONS, OTHER_REASON } from '../flow/orderFlow';
import { formatDateTime, itemDetails, itemLine, modeLabel, money, nextOrderNumber } from '../utils/format';
import { buildCancelMessage, buildConsultMessage, whatsappUrl } from '../utils/whatsapp';
import { canvasToBlob, captureElement, downloadBlob, shareImage } from '../utils/capture';
import OrderSummaryCard from './OrderSummaryCard';
import Invoice from './Invoice';
import Payment from './Payment';

const Step = ({ n, title, done, children }) => (
  <li className="rounded-2xl border border-brand-dark/10 bg-white p-4">
    <p className="flex items-center gap-2 text-sm font-extrabold">
      {done ? <CheckCircle2 size={18} className="text-brand" /> : <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-dark text-[11px] text-white">{n}</span>}
      {title}
    </p>
    <div className="mt-2 space-y-2">{children}</div>
  </li>
);

// ---------- Estado 2: pendiente de validación por WhatsApp ----------
export function ConsultScreen({ flow, dispatch, onEdit, onCancel }) {
  const cardRef = useRef(null);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const snap = flow.snapshot;
  const full = { ...snap, folio: flow.folio };
  const text = buildConsultMessage(full);

  const sendWa = () => {
    window.open(whatsappUrl(text), '_blank', 'noopener');
    dispatch({ type: 'MARK_SENT', at: new Date().toISOString() });
  };

  const image = async (mode) => {
    setBusy(mode); setMsg('');
    try {
      const blob = await canvasToBlob(await captureElement(cardRef.current));
      const name = `Pedido-${flow.folio}.jpg`;
      if (mode === 'share') {
        const ok = await shareImage(blob, name, text);
        if (!ok) { downloadBlob(blob, name); setMsg('Tu navegador no permite compartir imágenes. La descargamos: adjúntala en el chat de WhatsApp.'); }
      } else downloadBlob(blob, name);
    } catch {
      setMsg('No pudimos generar la imagen. Puedes enviar solo el texto por WhatsApp.');
    } finally { setBusy(''); }
  };

  return (
    <main className="mx-auto max-w-md px-4 py-5">
      <button className="btn btn-ghost mb-3" onClick={onEdit}><ArrowLeft size={16} /> Editar pedido</button>
      <h1 className="text-xl font-extrabold">Confirma la disponibilidad</h1>
      <p className="mb-4 text-sm text-brand-dark/70">Aún no hay nada pagado. Primero el negocio revisa que todo esté disponible.</p>

      <OrderSummaryCard data={snap} folio={flow.folio} cardRef={cardRef} />

      <ol className="mt-4 space-y-3">
        <Step n={1} title="Envía la consulta por WhatsApp" done={!!flow.sentAt}>
          <button onClick={sendWa} className="btn btn-primary w-full"><MessageCircle size={18} /> {flow.sentAt ? 'Enviar de nuevo' : 'Enviar consulta a WhatsApp'}</button>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => image('share')} disabled={!!busy} className="btn btn-dark !px-2 text-xs"><Share2 size={14} /> {busy === 'share' ? 'Generando...' : 'Compartir imagen'}</button>
            <button onClick={() => image('download')} disabled={!!busy} className="btn btn-ghost !px-2 text-xs"><Download size={14} /> {busy === 'download' ? 'Generando...' : 'Descargar imagen'}</button>
          </div>
          <p className="text-xs text-brand-dark/60">WhatsApp no permite adjuntar la imagen de forma automática. El texto va completo; si quieres sumar la imagen, usa "Compartir" o adjúntala en el chat.</p>
          {msg && <p role="status" className="text-xs font-semibold text-brand-dark">{msg}</p>}
        </Step>

        <Step n={2} title="Espera la respuesta del negocio" done={flow.ack}>
          <label className={`flex items-start gap-2 text-sm ${flow.sentAt ? '' : 'opacity-50'}`}>
            <input type="checkbox" className="mt-1 h-4 w-4" disabled={!flow.sentAt} checked={flow.ack}
              onChange={(e) => dispatch({ type: 'SET_ACK', value: e.target.checked })} />
            <span>Envié mi pedido (folio <b>{flow.folio}</b>) y el negocio me confirmó que todo está disponible.</span>
          </label>
          {!flow.sentAt && <p className="text-xs text-brand-dark/60">Se habilita después de enviar la consulta.</p>}
        </Step>

        <Step n={3} title="Continúa a la confirmación final">
          <button className="btn btn-primary w-full" disabled={!flow.sentAt || !flow.ack} onClick={() => dispatch({ type: 'GOTO_FINAL' })}>Continuar</button>
        </Step>
      </ol>

      <button className="mt-4 w-full text-center text-sm font-semibold text-red-700 underline" onClick={onCancel}>Cancelar este pedido</button>
    </main>
  );
}

// ---------- Estado 3: confirmación final ----------
export function FinalScreen({ flow, dispatch, onEdit, onCancel }) {
  const { client, service, items, totals } = flow.snapshot;
  const confirm = () =>
    dispatch({ type: 'CONFIRM_FINAL', order: { number: nextOrderNumber(), issuedAt: new Date().toISOString(), ...flow.snapshot } });

  return (
    <main className="mx-auto max-w-md px-4 py-5">
      <button className="btn btn-ghost mb-3" onClick={onEdit}><ArrowLeft size={16} /> Editar pedido</button>
      <h1 className="text-xl font-extrabold">Confirmación final</h1>
      <p className="mb-4 text-sm text-brand-dark/70">Revisa por última vez. Al confirmar pasas al pago. Si cambias algo después, tendrás que consultar de nuevo.</p>

      <section className="rounded-2xl border border-brand-dark/10 bg-white p-4 text-sm">
        <p className="text-xs text-brand-dark/60">Folio {flow.folio}</p>
        <p className="mt-1 font-bold">{client.name}, {client.phone}</p>
        <p className="text-brand-dark/80">{modeLabel(service)}</p>
        <ul className="mt-3 divide-y divide-brand-dark/10">
          {items.map((i) => (
            <li key={i.key} className="py-2">
              <div className="flex justify-between gap-2"><span className="font-semibold">{i.qty} x {itemLine(i)}</span><span>{i.price == null ? 'Por confirmar' : money(i.price * i.qty)}</span></div>
              {itemDetails(i).map((d) => <p key={d} className="text-xs italic text-brand-dark/70">{d}</p>)}
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between text-base font-extrabold"><span>Total</span><span>{money(totals.total)}</span></div>
        {totals.pending.length > 0 && <p className="text-xs text-brand-dark/70">Hay ítems con precio por confirmar con el negocio.</p>}
      </section>

      <button className="btn btn-primary mt-4 w-full !py-3.5 text-base" onClick={confirm}>Confirmar pedido</button>
      <button className="mt-3 w-full text-center text-sm font-semibold text-red-700 underline" onClick={onCancel}>Cancelar este pedido</button>
    </main>
  );
}

// ---------- Estado 4: pago o cancelación ----------
export function PaymentScreen({ flow, onCancel }) {
  return (
    <main className="mx-auto max-w-md px-4 py-5">
      <h1 className="mb-1 text-xl font-extrabold">Tu pedido está confirmado</h1>
      <p className="mb-3 text-sm text-brand-dark/70">Ahora puedes pagar. Si ya no lo quieres, puedes cancelarlo abajo.</p>
      <Invoice order={flow.order} />
      <Payment order={flow.order} />
      <button className="btn btn-ghost mt-4 w-full !border-red-300 text-red-700" onClick={onCancel}><XCircle size={16} /> Cancelar pedido</button>
    </main>
  );
}

// ---------- Diálogo de cancelación (motivo obligatorio) ----------
export function CancelDialog({ flow, onConfirm, onClose }) {
  const [reason, setReason] = useState('');
  const [detail, setDetail] = useState('');
  const other = reason === OTHER_REASON;
  const valid = reason && (!other || detail.trim().length >= 3);

  return (
    <div className="fixed inset-0 z-[80] flex items-end bg-black/50 sm:items-center sm:justify-center" role="dialog" aria-modal="true" aria-label="Cancelar pedido">
      <div className="w-full space-y-3 rounded-t-3xl bg-brand-cream p-5 sm:max-w-md sm:rounded-3xl">
        <h2 className="text-lg font-extrabold">¿Cancelar el pedido {flow.folio}?</h2>
        <p className="text-sm text-brand-dark/70">Se limpiará tu pedido y quedará registrado el motivo.</p>
        <fieldset className="space-y-2">
          <legend className="sr-only">Motivo</legend>
          {CANCEL_REASONS.map((r) => (
            <label key={r} className="flex items-center gap-2 rounded-xl border border-brand-dark/15 bg-white px-3 py-2 text-sm">
              <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} /> {r}
            </label>
          ))}
        </fieldset>
        {other && <input className="field" maxLength={120} placeholder="Cuéntanos el motivo" value={detail} onChange={(e) => setDetail(e.target.value)} aria-label="Detalle del motivo" />}
        <div className="grid grid-cols-2 gap-2">
          <button className="btn btn-ghost" onClick={onClose}>Volver</button>
          <button className="btn btn-dark" disabled={!valid} onClick={() => onConfirm(reason, detail.trim())}>Sí, cancelar</button>
        </div>
      </div>
    </div>
  );
}

// ---------- Pedido cancelado ----------
export function CancelledScreen({ flow, onNew }) {
  const c = flow.cancellation;
  return (
    <main className="mx-auto max-w-md px-4 py-8 text-center">
      <XCircle size={40} className="mx-auto text-red-700" />
      <h1 className="mt-2 text-xl font-extrabold">Pedido cancelado</h1>
      <section className="mt-4 rounded-2xl border border-brand-dark/10 bg-white p-4 text-left text-sm">
        <p><b>Folio:</b> {c.folio}</p>
        {c.orderNumber && <p><b>Pedido:</b> {c.orderNumber}</p>}
        <p><b>Motivo:</b> {c.reason}{c.detail ? `: ${c.detail}` : ''}</p>
        <p><b>Fecha:</b> {formatDateTime(c.at)}</p>
        <p className="mt-2 text-xs text-brand-dark/60">Si ya pagaste algo, escríbenos por WhatsApp para coordinar.</p>
      </section>
      <a className="btn btn-ghost mt-4 w-full" target="_blank" rel="noreferrer" href={whatsappUrl(buildCancelMessage(c))}><MessageCircle size={16} /> Avisar la cancelación a {BUSINESS.name}</a>
      <button className="btn btn-primary mt-3 w-full" onClick={onNew}>Hacer un pedido nuevo</button>
    </main>
  );
}
