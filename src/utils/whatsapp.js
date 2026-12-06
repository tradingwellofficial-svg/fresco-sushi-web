import { BUSINESS } from '../data/config';
import { itemLine, mapsLink, money, modeLabel, formatDateTime } from './format';

export function buildWhatsAppMessage(order, payment) {
  const { client, service, items, totals } = order;
  const L = [];
  L.push(`🍣 *NUEVO PEDIDO #${order.number}*`);
  L.push(`🕒 ${formatDateTime(order.issuedAt)}`);
  L.push('');
  L.push('👤 *CLIENTE*');
  L.push(`Nombre: ${client.name}`);
  L.push(`C.I./RIF: ${client.doc}`);
  L.push(`Teléfono: ${client.phone}`);
  L.push('');
  L.push(`📍 *MODALIDAD:* ${modeLabel(service)}`);
  if (service.mode === 'dine') {
    L.push(`Fecha: ${service.date}  Hora: ${service.time}`);
    L.push(`Personas: ${service.people}`);
  }
  if (service.mode === 'delivery') {
    L.push(`Dirección: ${service.reference}`);
    L.push(`Ubicación GPS: ${mapsLink(service.coords)}`);
  }
  L.push('');
  L.push('🧾 *PEDIDO*');
  items.forEach((i) => {
    const price = i.price == null ? 'precio por confirmar' : money(i.price * i.qty);
    L.push(`• ${i.qty} x ${itemLine(i)} - ${price}`);
    if (i.note) L.push(`   _Nota: ${i.note}_`);
  });
  L.push('');
  if (totals.delivery) L.push(`Delivery: ${money(totals.delivery)}`);
  L.push(`💰 *TOTAL: ${money(totals.total)}*${totals.pending.length ? ' + ítems por confirmar' : ''}`);
  L.push('');
  L.push('💳 *PAGO*');
  if (payment.method === 'pagomovil') {
    L.push('Pago Móvil Banesco');
    L.push(`Referencia: ${payment.reference || 'se enviará el comprobante'}`);
  } else {
    L.push(`Efectivo en ${payment.currency === 'USD' ? 'Dólares ($ USD)' : 'Bolívares (Bs.)'}`);
    if (payment.change) L.push(`Detalle: ${payment.change}`);
    if (payment.currency === 'VES') L.push('Monto en Bs. según tasa del día.');
  }
  return L.join('\n');
}

export const whatsappUrl = (text) =>
  `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(text)}`;
