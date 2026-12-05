const test = require('node:test');
const assert = require('node:assert/strict');

const pricing = require('../lib/pricing');
const invoice = require('../lib/invoice');

const items = [{ id: 1, name: 'Rice', price: 1000, qty: 1, hsn: '1006' }];
const billed = pricing.computeTotals(items, 'SAVE10');
const order = { id: 1001, coupon: 'SAVE10', items, subtotal: billed.subtotal, discount: billed.discount, tax: billed.tax, total: billed.total };

test('CURRENT BEHAVIOUR: order pricing applies HSN GST after proportional coupon discount', () => {
  assert.deepEqual([billed.subtotal, billed.discount, billed.tax, billed.total], [1000, 100, 45, 945]);
});

test('invoice reproduces the order ledger total and GST breakdown', () => {
  const figures = invoice.computeInvoiceFigures(order);
  assert.deepEqual([figures.subtotal, figures.discount, figures.tax, figures.cgst, figures.sgst, figures.total], [1000, 100, 45, 22.5, 22.5, 945]);
  assert.equal(figures.rows[0].gstPercent, 5);
});

test('CURRENT BEHAVIOUR: invoice used to show recalculated mismatch warning', () => {
  const html = invoice.render(order);
  assert.match(html, /Invoice Total<\/td><td class="r">₹945\.00/);
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});
