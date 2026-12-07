import { BUSINESS } from '../data/config';
import { itemDetails, itemLine, mapsLink, modeLabel, money } from '../utils/format';

// Tarjeta visual del pedido que se descarga o comparte como imagen para que el negocio valide rápido.
// Estilos inline para que html2canvas la exporte idéntica a lo que se ve.
const S = { ink: '#1D421E', green: '#659B28', line: '#e3e8d6', mist: '#F4F8E8', soft: '#4b5a3f' };

export default function OrderSummaryCard({ data, folio, cardRef }) {
  const { client, service, items, totals } = data;
  return (
    <div ref={cardRef} style={{ background: '#fff', color: S.ink, fontFamily: 'Inter, sans-serif', border: `1px solid ${S.line}`, borderRadius: 16, overflow: 'hidden' }}>
      <div style={{ background: S.ink, color: '#fff', padding: '14px 18px' }}>
        <div style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, fontSize: 16 }}>{BUSINESS.name}</div>
        <div style={{ fontSize: 11, opacity: 0.85 }}>Consulta de disponibilidad (aún sin pagar)</div>
      </div>
      <div style={{ padding: 18, fontSize: 12, lineHeight: 1.5 }}>
        <div style={{ background: S.mist, borderRadius: 10, padding: '8px 12px', marginBottom: 12 }}>
          <div style={{ fontSize: 10, color: S.soft }}>Folio de consulta</div>
          <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: 1 }}>{folio}</div>
        </div>
        <div><b>{client.name}</b>, tel. {client.phone}</div>
        <div style={{ marginTop: 4 }}>
          {modeLabel(service)}
          {service.mode === 'dine' && <>, {service.date} {service.time}</>}
          {service.mode === 'delivery' && <><br />{service.reference}<br />GPS: {mapsLink(service.coords)}</>}
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 12 }}>
          <thead><tr style={{ borderBottom: `2px solid ${S.ink}`, textAlign: 'left' }}><th style={{ padding: '5px 0', width: 26 }}>Cant.</th><th>Producto</th><th style={{ textAlign: 'right' }}>Subtotal</th></tr></thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.key} style={{ borderBottom: `1px solid ${S.line}`, verticalAlign: 'top' }}>
                <td style={{ padding: '6px 0' }}>{i.qty}</td>
                <td style={{ padding: '6px 6px 6px 0' }}>
                  {itemLine(i)}
                  {itemDetails(i).map((d) => <div key={d} style={{ fontStyle: 'italic', color: S.soft }}>{d}</div>)}
                </td>
                <td style={{ textAlign: 'right' }}>{i.price == null ? 'Por confirmar' : money(i.price * i.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ marginTop: 10, textAlign: 'right' }}>
          {totals.delivery > 0 && <div>Delivery: {money(totals.delivery)}</div>}
          <div style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, fontSize: 16, color: S.green }}>TOTAL: {money(totals.total)} USD</div>
          {totals.pending.length > 0 && <div style={{ fontSize: 10, color: S.soft }}>Más {totals.pending.length} ítem(s) con precio por confirmar.</div>}
        </div>
      </div>
    </div>
  );
}
