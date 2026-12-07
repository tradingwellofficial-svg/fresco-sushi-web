import test from 'node:test';
import assert from 'node:assert/strict';
import { cartReducer, initialCart, sanitizeCart } from '../src/context/cartReducer.js';

const roll = { id: 'tsunami', name: 'Tsunami Roll', price: 5.99 };
const add = (s, item) => cartReducer(s, { type: 'ADD', item });
const sin = (...v) => [{ id: 'sin', label: 'Quitar ingredientes', values: v }];

test('mismo producto y mismas opciones se agrupa en una línea', () => {
  let s = add(initialCart, roll);
  s = add(s, roll);
  assert.equal(s.items.length, 1);
  assert.equal(s.items[0].qty, 2);
});

test('mismo producto con opciones distintas queda en líneas separadas', () => {
  let s = add(initialCart, roll);
  s = add(s, { ...roll, opts: sin('cebollín') });
  assert.equal(s.items.length, 2);
});

test('el orden de las opciones no crea líneas duplicadas', () => {
  let s = add(initialCart, { ...roll, opts: sin('cebollín', 'aguacate') });
  s = add(s, { ...roll, opts: sin('aguacate', 'cebollín') });
  assert.equal(s.items.length, 1);
  assert.equal(s.items[0].qty, 2);
});

test('CUSTOMIZE one separa solo 1 unidad de una línea con 3', () => {
  let s = add(add(add(initialCart, roll), roll), roll);
  s = cartReducer(s, { type: 'CUSTOMIZE', key: s.items[0].key, scope: 'one', opts: sin('aguacate'), note: '' });
  assert.deepEqual(s.items.map((i) => i.qty), [2, 1]);
  assert.equal(s.items[1].opts[0].values[0], 'aguacate');
});

test('CUSTOMIZE all cambia todas las unidades', () => {
  let s = add(add(initialCart, roll), roll);
  s = cartReducer(s, { type: 'CUSTOMIZE', key: s.items[0].key, scope: 'all', opts: [], note: 'bien frío' });
  assert.equal(s.items.length, 1);
  assert.equal(s.items[0].qty, 2);
  assert.equal(s.items[0].note, 'bien frío');
});

test('CUSTOMIZE que iguala otra línea la fusiona', () => {
  let s = add(initialCart, roll);
  s = add(s, { ...roll, opts: sin('cebollín') });
  s = cartReducer(s, { type: 'CUSTOMIZE', key: s.items[1].key, scope: 'all', opts: [], note: '' });
  assert.equal(s.items.length, 1);
  assert.equal(s.items[0].qty, 2);
});

test('QTY a cero elimina la línea', () => {
  let s = add(initialCart, roll);
  s = cartReducer(s, { type: 'QTY', key: s.items[0].key, delta: -1 });
  assert.equal(s.items.length, 0);
});

test('sanitizeCart tolera datos viejos o dañados', () => {
  assert.deepEqual(sanitizeCart(null), initialCart);
  const s = sanitizeCart({ items: [{ id: 'x', name: 'X', price: 1, qty: 'abc' }, null] });
  assert.equal(s.items.length, 1);
  assert.equal(s.items[0].qty, 1);
});
