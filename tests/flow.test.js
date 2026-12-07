import test from 'node:test';
import assert from 'node:assert/strict';
import { flowReducer, initialFlow, cartSignature, newFolio, STAGES, OTHER_REASON } from '../src/flow/orderFlow.js';
import { cartReducer, initialCart } from '../src/context/cartReducer.js';

const item = { id: 'cafe', name: 'Café', price: null, opts: [{ id: 'temp', label: 'Temperatura', values: ['Caliente'] }] };
const cartWith = () => cartReducer(initialCart, { type: 'ADD', item });
const snapshotOf = (c) => ({ client: { name: 'Ana', phone: '0414-1234567' }, service: c.service, items: c.items, totals: { total: 0 } });
const start = (c = cartWith()) => flowReducer(initialFlow, { type: 'START_CONSULT', snapshot: snapshotOf(c), sig: cartSignature(c.items, c.service), folio: 'CON-TEST01' });
const reach = (stage) => {
  let f = start();
  if (stage === STAGES.PENDING) return f;
  f = flowReducer(f, { type: 'MARK_SENT', at: 't' });
  f = flowReducer(f, { type: 'SET_ACK', value: true });
  f = flowReducer(f, { type: 'GOTO_FINAL' });
  if (stage === STAGES.FINAL) return f;
  return flowReducer(f, { type: 'CONFIRM_FINAL', order: { number: 'ORD-1' } });
};

test('camino feliz: draft -> pending -> final -> payment', () => {
  const f = reach(STAGES.PAYMENT);
  assert.equal(f.stage, STAGES.PAYMENT);
  assert.equal(f.order.folio, 'CON-TEST01');
});

test('no se puede avanzar sin haber enviado a WhatsApp', () => {
  let f = start();
  f = flowReducer(f, { type: 'SET_ACK', value: true });
  assert.equal(f.ack, false);
  f = flowReducer(f, { type: 'GOTO_FINAL' });
  assert.equal(f.stage, STAGES.PENDING);
});

test('no se puede avanzar sin la declaración del usuario', () => {
  let f = flowReducer(start(), { type: 'MARK_SENT', at: 't' });
  f = flowReducer(f, { type: 'GOTO_FINAL' });
  assert.equal(f.stage, STAGES.PENDING);
});

test('no se salta etapas: CONFIRM_FINAL desde pending se ignora', () => {
  const f = flowReducer(start(), { type: 'CONFIRM_FINAL', order: { number: 'X' } });
  assert.equal(f.stage, STAGES.PENDING);
});

test('no inicia consulta con carrito vacío', () => {
  const f = flowReducer(initialFlow, { type: 'START_CONSULT', snapshot: { items: [] }, sig: 's', folio: 'F' });
  assert.equal(f.stage, STAGES.DRAFT);
});

test('la firma cambia al modificar cantidad, opciones, notas o servicio', () => {
  const c = cartWith();
  const base = cartSignature(c.items, c.service);
  const more = cartReducer(c, { type: 'QTY', key: c.items[0].key, delta: 1 });
  assert.notEqual(cartSignature(more.items, more.service), base);
  const opt = cartReducer(c, { type: 'CUSTOMIZE', key: c.items[0].key, scope: 'all', opts: [{ id: 'temp', label: 'Temperatura', values: ['Frío'] }], note: '' });
  assert.notEqual(cartSignature(opt.items, opt.service), base);
  const svc = cartReducer(c, { type: 'SERVICE', patch: { mode: 'delivery' } });
  assert.notEqual(cartSignature(svc.items, svc.service), base);
});

test('la firma NO cambia por datos que no aplican a la modalidad', () => {
  const c = cartWith();
  const base = cartSignature(c.items, c.service);
  const other = cartReducer(c, { type: 'SERVICE', patch: { reference: 'otra dirección', people: 9 } });
  assert.equal(cartSignature(other.items, other.service), base);
});

test('INVALIDATE devuelve a draft, retira el folio y avisa', () => {
  for (const st of [STAGES.PENDING, STAGES.FINAL, STAGES.PAYMENT]) {
    const f = flowReducer(reach(st), { type: 'INVALIDATE' });
    assert.equal(f.stage, STAGES.DRAFT);
    assert.equal(f.folio, null);
    assert.ok(f.notice.length > 10);
  }
});

test('INVALIDATE en draft no hace nada', () => {
  assert.equal(flowReducer(initialFlow, { type: 'INVALIDATE' }), initialFlow);
});

test('cancelar desde cada etapa registra motivo y folio', () => {
  for (const st of [STAGES.PENDING, STAGES.FINAL, STAGES.PAYMENT]) {
    const f = flowReducer(reach(st), { type: 'CANCEL', reason: 'Cambié de opinión', at: 't' });
    assert.equal(f.stage, STAGES.CANCELLED);
    assert.equal(f.cancellation.reason, 'Cambié de opinión');
    assert.equal(f.cancellation.folio, 'CON-TEST01');
    assert.equal(f.cancellation.stageAtCancel, st);
  }
});

test('cancelar exige motivo, y detalle si es "Otro motivo"', () => {
  const p = reach(STAGES.PAYMENT);
  assert.equal(flowReducer(p, { type: 'CANCEL', reason: '' }).stage, STAGES.PAYMENT);
  assert.equal(flowReducer(p, { type: 'CANCEL', reason: OTHER_REASON, detail: 'x' }).stage, STAGES.PAYMENT);
  assert.equal(flowReducer(p, { type: 'CANCEL', reason: OTHER_REASON, detail: 'me equivoqué de día', at: 't' }).stage, STAGES.CANCELLED);
});

test('no se puede cancelar desde draft', () => {
  assert.equal(flowReducer(initialFlow, { type: 'CANCEL', reason: 'x' }).stage, STAGES.DRAFT);
});

test('volver a editar limpia la consulta; RESET limpia todo', () => {
  const f = flowReducer(reach(STAGES.FINAL), { type: 'BACK_TO_DRAFT', notice: 'edita' });
  assert.equal(f.stage, STAGES.DRAFT);
  assert.equal(f.sentAt, null);
  assert.equal(f.ack, false);
  assert.equal(flowReducer(reach(STAGES.PAYMENT), { type: 'RESET' }), initialFlow);
});

test('el folio tiene formato CON-XXXXXX', () => {
  assert.match(newFolio(), /^CON-[0-9A-Z]{7}$/);
});
