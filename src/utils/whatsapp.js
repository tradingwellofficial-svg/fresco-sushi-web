import { BUSINESS, WHATSAPP } from '../data/config';
import { itemDetails, itemLine, mapsLink, money, modeLabel, formatDateTime } from './format';

export const whatsappUrl = (text) => `https://wa.me/${WHATSAPP.number}?text=${encodeURIComponent(text)}`;

function itemLines(items) {
  const L = [];
  items.forEach((i) => {
    const price = i.price == null ? 'precio por confirmar' : money(i.price * i.qty);
    L.push(`• ${i.qty} x ${itemLine(i)} - ${price}`);
    itemDetails(i).forEach((d) => L.push(`   _${d}_`));
  });
  return L;
}

function serviceLines(service) {
  const L = [`📍 *MODALIDAD:* ${modeLabel(service)}`];
  if (service.mode === 'dine') {
    L.push(`Fecha: ${service.date}  Hora: ${service.time}`);
    L.push(`Personas: ${service.people}`);
  }
  if (service.mode === 'delivery') {
    L.push(`Dirección: ${service.reference}`);
    L.push(`Ubicación GPS: ${mapsLink(service.coords)}`);
  }
  return L;
}

function totalLines(totals) {
  const L = [];
  if (totals.delivery) L.push(`Delivery: ${money(totals.delivery)}`);
  L.push(`💰 *TOTAL: ${money(totals.total)}*${totals.pending.length ? ' + ítems por confirmar' : ''}`);
  return L;
}

// Paso 2: consulta de disponibilidad ANTES de pagar. `order` = { folio, client, service, items, totals }.
export function buildConsultMessage(order) {
  const { client, service, items, totals, folio } = order;
  return [
    `🍣 *${WHATSAPP.consult.title}*`,
    `Folio: *${folio}*`,
    '',
    WHATSAPP.consult.intro,
    '',
    `👤 ${client.name}, tel. ${client.phone}`,
    ...serviceLines(service),
    '',
    '🧾 *PEDIDO*',
    ...itemLines(items),
    '',
    ...totalLines(totals),
    '',
    WHATSAPP.consult.closing,
  ].join('\n');
}

// Paso final: notificación del pedido confirmado, con el método de pago elegido.
export function buildWhatsAppMessage(order, payment) {
  const { client, service, items, totals } = order;
  const L = [];
  L.push(`🍣 *NUEVO PEDIDO #${order.number}*`);
  if (order.folio) L.push(`Folio de consulta: ${order.folio}`);
  L.push(`🕒 ${formatDateTime(order.issuedAt)}`);
  L.push('');
  L.push('👤 *CLIENTE*');
  L.push(`Nombre: ${client.name}`);
  L.push(`C.I./RIF: ${client.doc}`);
  L.push(`Teléfono: ${client.phone}`);
  L.push('');
  L.push(...serviceLines(service));
  L.push('');
  L.push('🧾 *PEDIDO*');
  L.push(...itemLines(items));
  L.push('');
  L.push(...totalLines(totals));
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

export function buildCancelMessage(c) {
  return [
    `❌ *${WHATSAPP.cancel.title}*`,
    `Folio: ${c.folio}`,
    c.orderNumber ? `Pedido: #${c.orderNumber}` : null,
    `Motivo: ${c.reason}${c.detail ? ` (${c.detail})` : ''}`,
    `Hola, cancelo este pedido. Gracias, ${BUSINESS.name}.`,
  ].filter(Boolean).join('\n');
}
