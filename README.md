# Fresco - Casa de Sushi y Ensaladas (web de pedidos)

Web pública mobile-first de **Fresco - Casa de Sushi y Ensaladas** (Barquisimeto, @soyfresco.ve).
El cliente arma su pedido, recibe una factura digital (PDF o JPG), elige cómo pagar y envía todo al WhatsApp del negocio.

## Funciones (estado actual)
| Función | Estado |
|---|---|
| Carta con vista catálogo/lista, filtros y buscador | Completa |
| Opciones por ítem (quitar ingredientes, nota; bebidas con temperatura/tamaño), 1 unidad o todas | Completa |
| Bebidas (provisional: Agua y Café, sin precio publicado) | Completa |
| Consulta de disponibilidad por WhatsApp con folio, texto e imagen/tarjeta | Completa |
| Confirmación por etapas, candado ante cambios, pago y cancelación con motivo | Completa |
| Combos de 24, 36 y 48 piezas con selector de roles | Completa |
| Pedidos: mesa, delivery (+$5, mapa Leaflet y GPS) y retiro | Completa (el pedido viaja por WhatsApp) |
| Reserva de mesa (fecha, hora, personas) | Se captura y se envía por WhatsApp. No hay control de disponibilidad |
| Factura digital en PDF y JPG | Completa (nota de pedido, sin validez fiscal) |
| Pago Móvil (con botones "Copiar") o efectivo USD/Bs. | Completa |
| FAQ y asistente "Fresco AI" | Reglas locales sobre la carta. IA externa opcional vía proxy |
| Verificación de comprobantes de pago | **No implementada** (requiere backend) |
| Base de datos, panel de administración, confirmar/cancelar pedidos | **No implementado** (requiere backend) |

## Flujo de confirmación (máquina de estados)
`src/flow/orderFlow.js` (lógica pura, con pruebas en `tests/`):

1. **Borrador:** el cliente arma el pedido y personaliza cada ítem con *Personalizar*. Si tiene 3 unidades y cambia solo una, esa se separa en su propia línea.
2. **Pendiente de validación por WhatsApp:** se congela el pedido, se genera un folio `CON-XXXXXXX` y se envía la consulta (texto completo, más tarjeta descargable/compartible). Para avanzar debe haber enviado y declarar que el negocio confirmó disponibilidad.
3. **Confirmación final:** revisión y botón *Confirmar pedido*.
4. **Pago o cancelación:** factura, métodos de pago y *Cancelar pedido* (motivo obligatorio, queda registrado en el navegador y se puede avisar por WhatsApp).

**Candado:** si el carrito o la modalidad cambian mientras hay una consulta activa (etapas 2 a 4), el flujo se invalida, se retira el folio y hay que consultar de nuevo.

Para editar el número y los textos de la consulta: `WHATSAPP` en `src/data/config.js`. Para agregar bebidas u opciones: `src/data/menuData.js`.

## Pruebas
```bash
npm test   # 22 pruebas del carrito y de la máquina de estados (Node, sin dependencias extra)
```

## Tecnologías
React 18, Vite, Tailwind CSS, lucide-react, Leaflet / react-leaflet, jsPDF, html2canvas. Gestor de paquetes: npm.

## Instalación local
```bash
npm install
cp .env.example .env   # y completa tus datos reales de Pago Móvil
npm run dev            # http://localhost:5173
npm run build          # genera /dist
```

## Variables de entorno
Todas son opcionales para compilar. Sin los datos de Pago Móvil, la web indica que se confirman por WhatsApp.

| Variable | Uso |
|---|---|
| `VITE_PM_BANK_CODE`, `VITE_PM_BANK_NAME` | Banco del Pago Móvil |
| `VITE_PM_PHONE`, `VITE_PM_PHONE_DISPLAY` | Teléfono del Pago Móvil |
| `VITE_PM_ID`, `VITE_PM_HOLDER` | Cédula/RIF y beneficiario |
| `VITE_AI_PROXY_URL` | URL de un proxy de IA (opcional) |

Aviso: las variables `VITE_*` se incluyen en el JavaScript público. Sirven para no escribir datos en el repositorio, pero no son secretos. **Nunca pongas aquí claves de API ni contraseñas.**

## Despliegue
### GitHub Pages (automático)
1. En el repo: **Settings, Pages, Source: GitHub Actions**.
2. En **Settings, Secrets and variables, Actions, pestaña Variables**, crea las variables de la tabla anterior.
3. Cada push a `main` ejecuta `.github/workflows/deploy.yml` y publica en `https://<usuario>.github.io/<repo>/`.

### Vercel
Importa el repo en vercel.com (framework Vite), agrega las mismas variables en Settings, Environment Variables y despliega. No definas `VITE_BASE`.

## Backend pendiente (reservas, verificación de pagos, IA)
GitHub Pages solo sirve archivos estáticos. Para confirmar o cancelar pedidos con comprobante de pago hace falta un backend (por ejemplo Supabase con Storage para las capturas, tabla de pedidos y funciones, o Vercel Functions). La API Key de cualquier IA debe vivir únicamente en ese backend.

## Notas
- La confirmación de disponibilidad es una declaración del cliente: la web no puede leer la respuesta de WhatsApp. Una validación real del negocio requiere backend.
- WhatsApp no permite adjuntar imágenes de forma automática desde un enlace; la tarjeta se comparte con el menú del teléfono o se descarga.
- La factura es una nota de pedido sin validez fiscal.
- El número de orden se genera en el navegador del cliente.
- No hay tasa de cambio automática: los pagos en Bs. se confirman por WhatsApp.

## Licencia
MIT, ver `LICENSE`.
