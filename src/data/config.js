const env = import.meta.env;

// Datos del negocio. Edita aquí y se actualiza toda la web, la factura y el mensaje de WhatsApp.
export const BUSINESS = {
  name: 'Fresco - Casa de Sushi y Ensaladas',
  legalName: 'FRESCO CAFE SUSHI',
  slogan: 'Sabor Fresco en Cada Bocado',
  address:
    'Urb. del Este, Calle 4 con Calle 5, a una cuadra del C.C. Sambil Barquisimeto, Barquisimeto, Estado Lara',
  addressShort: 'Urb. del Este, Calle 4 con 5 (a una cuadra del Sambil)',
  phoneDisplay: '+58 416-2500298',
  whatsapp: '584162500298',
  instagram: '@soyfresco.ve',
  instagramUrl: 'https://www.instagram.com/soyfresco.ve',
  mapCenter: [10.0736, -69.2861],
  deliveryFee: 5,
  // Datos de Pago Móvil: NO se escriben en el código. Se leen de variables de entorno (ver .env.example).
  pagoMovil: {
    bankCode: env.VITE_PM_BANK_CODE || '',
    bankName: env.VITE_PM_BANK_NAME || '',
    phone: env.VITE_PM_PHONE || '',
    phoneDisplay: env.VITE_PM_PHONE_DISPLAY || env.VITE_PM_PHONE || '',
    id: env.VITE_PM_ID || '',
    holder: env.VITE_PM_HOLDER || '',
  },
};

// Mensajes de WhatsApp: edita aquí el número y los textos fijos de la consulta previa.
export const WHATSAPP = {
  number: BUSINESS.whatsapp,
  consult: {
    title: 'CONSULTA DE DISPONIBILIDAD',
    intro: 'Hola, antes de pagar quisiera confirmar que tienen disponibles estos productos:',
    closing: '¿Me confirman si todo está disponible o si hay algún ajuste? Gracias.',
  },
  cancel: { title: 'CANCELACIÓN DE PEDIDO' },
};
