import { BUSINESS } from './config';

export const FAQ = [
  { q: '¿Dónde están ubicados?', a: `${BUSINESS.address}.` },
  { q: '¿Cuánto cuesta el delivery?', a: `Tarifa plana de $${BUSINESS.deliveryFee.toFixed(2)} USD. Marcas tu ubicación en el mapa (o usas el GPS) y la sumamos a tu total.` },
  { q: '¿Cómo armo los combos de 24, 36 y 48 piezas?', a: 'Combo 1 (24 piezas, $13): 2 roles a elección y refresco de 1 L. Combo 2 (36 piezas, $19): 3 roles y refresco de 1.5 L. Combo 3 (48 piezas, $25): 4 roles y refresco de 2 L. Todos incluyen 100 g de ensalada de wakame y cangrejo. Al tocar "Elegir roles" te mostramos los roles disponibles.' },
  { q: '¿Cuál es la diferencia entre roles naturales y tempurizados?', a: 'Los roles naturales traen 10 piezas y se arman con topping. Los tempurizados traen 12 piezas y van apanados en tempura. Todos cuestan $5.99.' },
  { q: '¿Cómo reservo una mesa?', a: 'En tu pedido elige "Comer en el local", indica fecha, hora estimada y cantidad de personas. La reserva llega a recepción junto con tu pedido por WhatsApp.' },
  { q: '¿Qué métodos de pago aceptan?', a: 'Pago Móvil Banesco (con datos para copiar y pegar) y efectivo en dólares o bolívares.' },
  { q: '¿Por qué debo consultar por WhatsApp antes de pagar?', a: 'Para asegurarnos de que todo lo que pediste está disponible. Envías tu pedido por WhatsApp, esperas nuestra respuesta, y solo entonces confirmas y pagas. Si cambias algo después de consultar, debes consultar de nuevo.' },
  { q: '¿Cómo recibo mi factura?', a: 'Al confirmar tu pedido y llenar 3 datos, generamos tu factura digital. La descargas en PDF o imagen JPG.' },
];
