// Asistente "Fresco AI". Funciona sin conexión con reglas sobre la carta.
// Si defines VITE_AI_PROXY_URL (un proxy serverless que guarde tu API Key), responde con un modelo de IA.
import { BUSINESS } from '../data/config';
import { MENU } from '../data/menuData';
import { money, normalize } from './format';

const RAW = /salm[oó]n(?! tempur)|at[uú]n|ceviche|tartar/i;
const dishes = MENU.filter((i) => !['combos', 'bebidas'].includes(i.category));
const label = (i) => `${i.name} (${i.price == null ? 'consultar precio' : money(i.price)})`;
const list = (arr) => arr.slice(0, 8).map((i) => `• ${label(i)}`).join('\n') + (arr.length > 8 ? `\n...y ${arr.length - 8} más en la carta.` : '');
const text = (i) => `${i.ingredients} ${i.topping || ''}`;

export const QUICK_QUESTIONS = [
  'Recomiéndame algo sin mariscos crudos',
  'Platos con salmón',
  'Platos sin aguacate',
  '¿Cómo funcionan los combos?',
  '¿Cuánto cuesta el delivery?',
  '¿Cómo pago?',
];

export function systemPrompt() {
  const carta = MENU.map((i) => `- ${i.name}${i.pieces ? ` (${i.pieces} pzs)` : ''}: ${i.price == null ? 'precio por consultar' : money(i.price)}. ${text(i)}`).join('\n');
  return `Eres "Fresco AI", asistente de ${BUSINESS.name} en Barquisimeto. Responde en español, breve y amable. Usa solo esta información; si no la tienes, di que consulten por WhatsApp ${BUSINESS.phoneDisplay}.
Ubicación: ${BUSINESS.address}. Delivery: $${BUSINESS.deliveryFee} fijo. Pago: Pago Móvil Banesco o efectivo USD/Bs. Roles naturales 10 pzs y tempurizados 12 pzs a $5.99.
CARTA:\n${carta}`;
}

export function localAnswer(question) {
  const q = normalize(question);
  const has = (...w) => w.some((x) => q.includes(x));

  if (has('sin mariscos crudos', 'no crudo', 'sin crudo', 'cocido', 'sin pescado crudo', 'no como pescado crudo'))
    return `Estas opciones no llevan pescado ni marisco crudo:\n${list(dishes.filter((i) => !RAW.test(text(i)) && i.category !== 'entradas'))}\nEl Chicken Roll es la más segura: lleva pollo apanado y tocineta.`;
  if (has('sin aguacate', 'no aguacate', 'alergi') && has('aguacate', 'sin'))
    return `Sin aguacate:\n${list(dishes.filter((i) => !/aguacate/i.test(text(i))))}\nPuedes pedir cualquier plato "sin aguacate" en la nota del carrito.`;
  if (has('salmon')) return `Con salmón:\n${list(dishes.filter((i) => /salm[oó]n/i.test(text(i))))}`;
  if (has('pollo', 'chicken')) return `Con pollo:\n${list(dishes.filter((i) => /pollo/i.test(text(i))))}`;
  if (has('camaron', 'langostino')) return `Con camarón o langostino:\n${list(dishes.filter((i) => /camar|langostino/i.test(text(i))))}`;
  if (/\b(bebidas?|agua|cafe)\b/.test(q)) return 'Por ahora tenemos Agua y Café (bebidas provisionales; iremos sumando más). Los combos incluyen refresco.';
  if (has('combo')) return 'Combo 1: 24 piezas, 2 roles a elección y refresco de 1 L, $13. Combo 2: 36 piezas, 3 roles y refresco de 1.5 L, $19. Combo 3: 48 piezas, 4 roles y refresco de 2 L, $25. Todos incluyen 100 g de ensalada de wakame y cangrejo.';
  if (has('delivery', 'domicilio', 'envio', 'enviar')) return `El delivery cuesta $${BUSINESS.deliveryFee.toFixed(2)} fijos. Marca tu ubicación en el mapa o usa el GPS al confirmar tu pedido.`;
  if (has('donde', 'ubicacion', 'direccion', 'sambil', 'llegar')) return `Estamos en ${BUSINESS.address}.`;
  if (has('pago', 'pagar', 'banesco', 'efectivo', 'dolar', 'bolivar')) return 'Aceptamos Pago Móvil Banesco y efectivo en dólares o bolívares. Los datos de Pago Móvil para copiar aparecen al final de tu factura.';
  if (has('reserva', 'mesa', 'personas')) return 'Para reservar, elige "Comer en el local" en tu pedido, indica fecha, hora y cantidad de personas, y envía el pedido por WhatsApp.';
  if (has('natural', 'tempur', 'diferencia')) return 'Los roles naturales traen 10 piezas y topping. Los tempurizados traen 12 piezas apanados en tempura. Todos cuestan $5.99.';
  if (has('instagram', 'whatsapp', 'telefono', 'contacto')) return `WhatsApp ${BUSINESS.phoneDisplay}, Instagram ${BUSINESS.instagram}.`;
  if (has('barato', 'economico', 'precio', 'cuesta', 'cuanto') && !dishes.some((i) => q.includes(normalize(i.name))))
    return 'Los roles naturales y tempurizados cuestan $5.99. Ensalada Fresco $6, Ceviche $8. Combos: $13, $19 y $25. Los rollos de la casa se consultan.';

  const hit = dishes.find((i) => q.includes(normalize(i.name)));
  if (hit) return `${hit.name}: ${hit.price == null ? 'precio por consultar' : money(hit.price)}${hit.pieces ? `, ${hit.pieces} piezas` : ''}.\nLleva: ${hit.ingredients}${hit.topping ? ` Topping: ${hit.topping}` : ''}`;

  const words = q.split(/\W+/).filter((w) => w.length > 3);
  const found = dishes.filter((i) => words.some((w) => normalize(text(i) + i.name).includes(w)));
  if (found.length) return `Esto puede interesarte:\n${list(found)}`;
  return 'No tengo esa información. Pregunta por ingredientes, precios, combos, delivery o pagos, o escríbenos por WhatsApp al ' + BUSINESS.phoneDisplay + '.';
}

export async function askFresco(messages) {
  const url = import.meta.env.VITE_AI_PROXY_URL;
  const last = messages[messages.length - 1].content;
  if (url) {
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ system: systemPrompt(), messages }) });
      if (r.ok) { const d = await r.json(); if (d.reply) return d.reply; }
    } catch { /* cae al asistente local */ }
  }
  return localAnswer(last);
}
