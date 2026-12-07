import { normalize } from '../utils/format';

// Catálogo oficial. Para cambiar un precio edita `price`.
// price: null + priceLabel: 'Consultar' => se puede agregar al pedido y el precio se confirma por WhatsApp.

export const CATEGORIES = [
  { id: 'naturales', label: 'Roles naturales', hint: '10 piezas, $5.99 c/u' },
  { id: 'tempurizados', label: 'Roles tempurizados', hint: '12 piezas, $5.99 c/u' },
  { id: 'combos', label: 'Combos', hint: 'Tú eliges los roles' },
  { id: 'especiales', label: 'Rollos de la casa', hint: 'Precio por consultar' },
  { id: 'entradas', label: 'Entradas y ensaladas', hint: 'Ensaladas y ceviches' },
  { id: 'bebidas', label: 'Bebidas', hint: 'Provisional: pronto sumaremos más' },
];

const P = 5.99;

const roll = (id, category, name, price, pieces, ingredients, topping, extra = {}) => ({
  id, category, name, price, pieces, ingredients, topping, ...extra,
});

export const MENU = [
  // A. Roles naturales (10 piezas)
  roll('tsunami', 'naturales', 'Tsunami Roll', P, 10, 'Arroz, queso crema, cebollín, camarón apanado, cangrejo.', 'Ensalada wakame y cangrejo, salsa dragón.'),
  roll('tokio', 'naturales', 'Tokio Roll', P, 10, 'Arroz, queso crema, aguacate, langostino apanado.', 'Tartar de camarón.'),
  roll('acevichado', 'naturales', 'Acevichado Roll', P, 10, 'Arroz, queso crema, róbalo apanado, pepino.', 'Ceviche.'),
  roll('dinamita', 'naturales', 'Dinamita Roll', P, 10, 'Arroz, queso crema, cebollín, pasta dinamita y aguacate.', 'Camarón tempura.'),
  roll('latin', 'naturales', 'Latin Roll', P, 10, 'Arroz, nori, queso crema, aguacate, wakame, langostino apanado.', 'Tajada.'),

  // B. Roles tempurizados (12 piezas)
  roll('fishwhite', 'tempurizados', 'Fishwhite Roll', P, 12, 'Arroz, queso crema, cebollín, camarón apanado, aguacate, róbalo blanco.', 'Pasta dinamita.'),
  roll('futomaki', 'tempurizados', 'Futomaki Roll', P, 12, 'Arroz, queso crema, cebollín, langostino apanado, aguacate.', 'Ensalada.'),
  roll('fuji', 'tempurizados', 'Fuji Roll', P, 12, 'Arroz, queso crema, cebollín, aguacate, camarón apanado.', 'Camarones rebozados.'),
  roll('chicken', 'tempurizados', 'Chicken Roll', P, 12, 'Arroz, queso crema, pollo apanado, tocineta.', 'Pollo, tocineta y cangrejo.'),
  roll('king', 'tempurizados', 'King Roll', P, 12, 'Arroz, queso crema, cebollín, aguacate, pescado blanco apanado, piel de salmón crujiente, wakame.', null),
  roll('kani', 'tempurizados', 'Kani Roll', P, 12, 'Queso crema, aguacate, cangrejo apanado.', null, { style: 'Tempurizado' }),
  roll('chicken2', 'tempurizados', 'Chicken Roll 2', P, 12, 'Pollo apanado, queso crema, plátano y aguacate.', null, { style: 'Tempurizado' }),
  roll('fishwhite2', 'tempurizados', 'Fishwhite Roll 2', P, 12, 'Queso crema, cebollín, pescado blanco y aguacate.', null, { style: 'Tempurizado' }),

  // C. Combos (el cliente elige los roles incluidos entre categorías A y B)
  { id: 'combo1', category: 'combos', name: 'Combo 1', price: 13, pieces: 24, picks: 2, drink: 'Refresco de 1 Litro',
    ingredients: '2 roles a elección + 100 g de ensalada de wakame y cangrejo + refresco de 1 Litro.' },
  { id: 'combo2', category: 'combos', name: 'Combo 2', price: 19, pieces: 36, picks: 3, drink: 'Refresco de 1.5 Litros',
    ingredients: '3 roles a elección + 100 g de ensalada de wakame y cangrejo + refresco de 1.5 Litros.' },
  { id: 'combo3', category: 'combos', name: 'Combo 3', price: 25, pieces: 48, picks: 4, drink: 'Refresco de 2 Litros',
    ingredients: '4 roles a elección + 100 g de ensalada de wakame y cangrejo + refresco de 2 Litros.' },

  // D. Rollos especiales de la casa (precio por consultar)
  roll('alaska-esp', 'especiales', 'Alaska Roll Especial', null, null, 'Cama de arroz, queso crema, salmón fresco, aguacate, lonjas de salmón, coronado con wakame.', null),
  roll('alaska', 'especiales', 'Alaska Roll Normal', null, null, 'Cama de arroz, queso crema, salmón fresco, aguacate.', null),
  roll('dinamita-esp', 'especiales', 'Dinamita Roll (Especial)', null, null, 'Cama de arroz, queso crema, pasta de dinamita, aguacate.', null),
  roll('california', 'especiales', 'California Roll', null, null, 'Cama de arroz, pepino, aguacate, bastones de cangrejo.', null),
  roll('fuji-esp', 'especiales', 'Fuji Roll (Especial)', null, null, 'Cama de arroz, queso crema, ensalada de cangrejo, camarones crispy, rebozado de camarones crispy.', null),
  roll('acevichado-esp', 'especiales', 'Acevichado Roll (Especial)', null, null, 'Cama de arroz, róbalo tempurizado, aguacate, coronado con un topping de ceviche.', null),
  roll('vulcano', 'especiales', 'Vulcano Roll', null, null, 'Cama de arroz, salmón tempurizado, camarones crispy, topping gratinado de queso crema y pescado blanco.', null),
  roll('tentacion', 'especiales', 'Tentación Roll', null, null, 'Cama de arroz, queso crema, cangrejo y camarones apanados, topping de ensalada de cangrejo y wakame spicy.', null),
  roll('avocado', 'especiales', 'Avocado Roll', null, null, 'Cama de arroz, queso crema, cebollín, camarones y cangrejo apanados, topping de lonjas finas de aguacate.', null),
  roll('fresco-roll', 'especiales', 'Fresco Roll', null, null, 'Lonjas de salmón, queso crema, róbalo, cangrejo y aguacate.', null, { signature: true }),

  // E. Entradas, ensaladas y ceviches
  { id: 'ens-fresco', category: 'entradas', name: 'Ensalada Fresco', price: 6, ingredients: 'Wakame, cangrejo, aguacate y salmón.' },
  { id: 'ceviche', category: 'entradas', name: 'Ceviche', price: 8, ingredients: '150 gramos de proteína fresca marinada.' },
  { id: 'ens-crispy', category: 'entradas', name: 'Ensalada Crispy', price: null, ingredients: 'Ensalada de cangrejo y wakame, aderezada con mayo spicy y cangrejo crispy.' },
  { id: 'ens-neptuno', category: 'entradas', name: 'Ensalada Neptuno', price: null, ingredients: 'Ensalada de cangrejo y wakame con trozos de salmón y atún.' },
  { id: 'ens-dinamita', category: 'entradas', name: 'Ensalada Dinamita', price: null, ingredients: 'Ensalada de cangrejo y wakame.' },
  { id: 'bocaditos', category: 'entradas', name: 'Bocaditos de Salmón', price: null, ingredients: 'Cama de salmón, queso crema, cebollín y pasta dinamita.' },
  { id: 'ceviche-esp', category: 'entradas', name: 'Ceviche Especial', price: null,
    ingredients: 'Róbalo, camarones, limón, leche de tigre, cebolla morada, pimentón, pasta de ajo y cilantro. Acompañado con galletas de pan árabe.' },

  // F. Bebidas (PROVISIONAL: solo Agua y Café hasta que el socio confirme disponibilidad).
  // Para agregar una bebida nueva basta con sumar un objeto aquí. `options` define lo que el cliente elige por unidad.
  { id: 'agua', category: 'bebidas', name: 'Agua', price: null, provisional: true, ingredients: 'Agua.',
    options: [{ id: 'temp', label: 'Temperatura', type: 'single', required: true, choices: ['Fría', 'Ambiente'] }] },
  { id: 'cafe', category: 'bebidas', name: 'Café', price: null, provisional: true, ingredients: 'Café.',
    options: [
      { id: 'temp', label: 'Temperatura', type: 'single', required: true, choices: ['Caliente', 'Frío'] },
      { id: 'size', label: 'Tamaño', type: 'single', required: true, choices: ['Pequeño', 'Grande'] },
    ] },
].map((i) => ({ priceLabel: i.price == null ? 'Consultar' : null, ...i }));

export const COMBO_ROLES = MENU.filter((i) => i.category === 'naturales' || i.category === 'tempurizados');
export const getItem = (id) => MENU.find((i) => i.id === id);

// Opciones por producto. Las bebidas traen las suyas; los platos permiten "Quitar ingredientes"
// con los ingredientes removibles que realmente aparecen en su descripción.
const REMOVABLE = ['cebollín', 'aguacate', 'queso crema', 'tocineta', 'pepino', 'wakame', 'cilantro', 'cebolla morada', 'pimentón'];
const DISH_CATEGORIES = ['naturales', 'tempurizados', 'especiales', 'entradas'];

export function getOptions(item) {
  if (item.options) return item.options;
  if (!DISH_CATEGORIES.includes(item.category)) return [];
  const text = normalize(`${item.ingredients} ${item.topping || ''}`);
  const choices = REMOVABLE.filter((r) => text.includes(normalize(r)));
  return choices.length ? [{ id: 'sin', label: 'Quitar ingredientes', type: 'multi', required: false, choices }] : [];
}
export const hasRequired = (item) => getOptions(item).some((o) => o.required);
export const missingRequired = (schema, opts) =>
  schema.filter((o) => o.required && !(opts.find((x) => x.id === o.id)?.values || []).length).map((o) => o.label);
