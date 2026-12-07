export const money = (n) => `$${Number(n || 0).toFixed(2)}`;

export const normalize = (s = '') =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

export function nextOrderNumber() {
  const year = new Date().getFullYear();
  let n = 0;
  try {
    n = Number(localStorage.getItem('fresco-order-seq') || 0) + 1;
    localStorage.setItem('fresco-order-seq', String(n));
  } catch {
    n = Math.floor(Math.random() * 9000) + 1;
  }
  // El sufijo aleatorio evita repetir número entre dispositivos distintos.
  const rnd = Math.floor(Math.random() * 90 + 10);
  return `ORD-${year}-${String(n).padStart(3, '0')}${rnd}`;
}

export const formatDateTime = (iso) =>
  new Date(iso).toLocaleString('es-VE', { dateStyle: 'medium', timeStyle: 'short' });

export const mapsLink = (coords) =>
  coords ? `https://www.google.com/maps?q=${coords[0].toFixed(6)},${coords[1].toFixed(6)}` : '';

export const itemLine = (it) =>
  `${it.name}${it.choices?.length ? ` (${it.choices.join(', ')})` : ''}`;

export function modeLabel(s) {
  if (s.mode === 'dine') return `Comer en el local (mesa para ${s.people} persona${s.people > 1 ? 's' : ''})`;
  if (s.mode === 'delivery') return 'Delivery';
  return 'Retiro en local (Pick-Up)';
}

export function calcTotals(items, service, fee) {
  const subtotal = items.reduce((a, i) => a + (i.price || 0) * i.qty, 0);
  const delivery = service.mode === 'delivery' ? fee : 0;
  const pending = items.filter((i) => i.price == null);
  return { subtotal, delivery, total: subtotal + delivery, pending };
}

// Líneas de detalle de un ítem: opciones elegidas y nota. Se usa en carrito, factura, resumen y WhatsApp.
export const itemDetails = (it) => [
  ...(it.opts || []).filter((o) => o.values && o.values.length).map((o) => `${o.label}: ${o.values.join(', ')}`),
  ...(it.note ? [`Nota: ${it.note}`] : []),
];
