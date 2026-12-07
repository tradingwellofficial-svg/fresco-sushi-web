import { useRef, useState } from 'react';
import { Download, Image as ImageIcon } from 'lucide-react';
import { BUSINESS } from '../data/config';
import { formatDateTime, itemDetails, itemLine, mapsLink, modeLabel, money } from '../utils/format';

// La factura usa estilos inline simples para que html2canvas la exporte idéntica a lo que se ve.
const S = { ink: '#1D421E', green: '#659B28', line: '#e3e8d6', mist: '#F4F8E8' };

export default function Invoice({ order }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState('');
  const { client, service, items, totals } = order;

  const capture = async () => {
    const html2canvas = (await import('html2canvas')).default;
    return html2canvas(ref.current, { scale: 3, backgroundColor: '#ffffff', useCORS: true });
  };

  const downloadPdf = async () => {
    setBusy('pdf');
    try {
      const [{ jsPDF }, canvas] = await Promise.all([import('jspdf'), capture()]);
      const w = canvas.width / 3, h = canvas.height / 3;
      const pdf = new jsPDF({ orientation: h > w ? 'p' : 'l', unit: 'px', format: [w, h], hotfixes: ['px_scaling'] });
      pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, w, h);
      pdf.save(`Factura-${order.number}.pdf`);
    } finally { setBusy(''); }
  };

  const downloadJpg = async () => {
    setBusy('jpg');
    try {
      const canvas = await capture();
      canvas.toBlob((blob) => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `Factura-${order.number}.jpg`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      }, 'image/jpeg', 0.95);
    } finally { setBusy(''); }
  };

  return (
    <div>
      <div ref={ref} style={{ background: '#fff', color: S.ink, fontFamily: 'Inter, sans-serif', border: `1px solid ${S.line}`, borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ background: S.ink, color: '#fff', padding: '18px 20px' }}>
          <div style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, fontSize: 20 }}>{BUSINESS.name}</div>
          <div style={{ fontSize: 12, opacity: 0.85, marginTop: 2 }}>{BUSINESS.slogan}</div>
        </div>
        <div style={{ padding: 20, fontSize: 12, lineHeight: 1.5 }}>
          <div style={{ color: '#4b5a3f' }}>
            {BUSINESS.legalName}<br />{BUSINESS.address}<br />Tel. {BUSINESS.phoneDisplay}, Instagram {BUSINESS.instagram}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', margin: '16px 0', padding: '10px 12px', background: S.mist, borderRadius: 10 }}>
            <div><div style={{ fontSize: 10, color: '#4b5a3f' }}>Nota de pedido</div><div style={{ fontWeight: 800, fontSize: 15 }}>{order.number}</div>{order.folio && <div style={{ fontSize: 10, color: '#4b5a3f' }}>Folio de consulta: {order.folio}</div>}</div>
            <div style={{ textAlign: 'right' }}><div style={{ fontSize: 10, color: '#4b5a3f' }}>Emitida</div><div style={{ fontWeight: 600 }}>{formatDateTime(order.issuedAt)}</div></div>
          </div>

          <div style={{ fontWeight: 700, marginBottom: 4 }}>Cliente</div>
          <div>{client.name}<br />C.I./RIF: {client.doc}<br />Teléfono: {client.phone}</div>

          <div style={{ fontWeight: 700, margin: '14px 0 4px' }}>Modalidad</div>
          <div>
            {modeLabel(service)}
            {service.mode === 'dine' && <><br />Fecha: {service.date}, hora estimada: {service.time}</>}
            {service.mode === 'delivery' && <><br />Dirección: {service.reference}<br />GPS: {mapsLink(service.coords)}</>}
            {service.mode === 'pickup' && <><br />{BUSINESS.addressShort}</>}
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 16, fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${S.ink}`, textAlign: 'left' }}>
                <th style={{ padding: '6px 0', width: 28 }}>Cant.</th><th>Descripción</th><th style={{ textAlign: 'right' }}>P. unit.</th><th style={{ textAlign: 'right' }}>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.key} style={{ borderBottom: `1px solid ${S.line}`, verticalAlign: 'top' }}>
                  <td style={{ padding: '7px 0' }}>{i.qty}</td>
                  <td style={{ padding: '7px 6px 7px 0' }}>{itemLine(i)}{itemDetails(i).map((d) => <div key={d} style={{ fontStyle: 'italic', color: '#4b5a3f' }}>{d}</div>)}</td>
                  <td style={{ textAlign: 'right' }}>{i.price == null ? 'Por confirmar' : money(i.price)}</td>
                  <td style={{ textAlign: 'right' }}>{i.price == null ? 'Por confirmar' : money(i.price * i.qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ marginTop: 12, textAlign: 'right' }}>
            <div>Subtotal productos: {money(totals.subtotal)}</div>
            {totals.delivery > 0 && <div>Cargo delivery: {money(totals.delivery)}</div>}
            <div style={{ marginTop: 6, fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, fontSize: 18, color: S.green }}>TOTAL A PAGAR: {money(totals.total)} USD</div>
            {totals.pending.length > 0 && <div style={{ fontSize: 11, color: '#4b5a3f' }}>Más {totals.pending.length} ítem(s) con precio por confirmar por WhatsApp.</div>}
          </div>
          <div style={{ marginTop: 16, textAlign: 'center', fontSize: 11, color: '#4b5a3f' }}>Gracias por elegir Fresco. Documento de pedido sin validez fiscal.</div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button className="btn btn-dark" onClick={downloadPdf} disabled={!!busy}><Download size={16} /> {busy === 'pdf' ? 'Generando...' : 'Descargar factura PDF'}</button>
        <button className="btn btn-ghost" onClick={downloadJpg} disabled={!!busy}><ImageIcon size={16} /> {busy === 'jpg' ? 'Generando...' : 'Descargar imagen JPG'}</button>
      </div>
    </div>
  );
}
