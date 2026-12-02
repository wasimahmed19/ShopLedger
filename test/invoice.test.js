var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function totals(figures) {
  return {
    subtotal: figures.subtotal,
    discount: figures.discount,
    tax: figures.tax,
    cgst: figures.cgst,
    sgst: figures.sgst,
    total: figures.total
  };
}

test('CURRENT BEHAVIOUR: #1001 invoice uses 5% and 12% HSN slabs', function () {
  // Saved order lines carry HSN and omit the explicit gstRate override.
  var order = {
    items: [
      { name: 'Rice', price: 250, qty: 2, hsn: '1006' },
      { name: 'Ghee', price: 500, qty: 1, hsn: '0405' }
    ],
    coupon: ''
  };
  var printed = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(totals(printed), {
    subtotal: 1000, discount: 0, tax: 85, cgst: 42.5, sgst: 42.5, total: 1085
  });
  assert.deepEqual(printed.rows.map(function (row) {
    return [row.hsn, row.gstPercent, row.lineTax];
  }), [['1006', 5, 25], ['0405', 12, 60]]);
  assert.deepEqual(billed.lines.map(function (line) {
    return [line.hsn, line.gstPercent, line.tax];
  }), [['1006', 5, 25], ['0405', 12, 60]]);
  assert.deepEqual(totals(billed), {
    subtotal: 1000, discount: 0, tax: 85, cgst: 42.5, sgst: 42.5, total: 1085
  });
});

test('CURRENT BEHAVIOUR: #1002 invoice applies SAVE10 before GST', function () {
  var order = {
    items: [{ name: 'Tea', price: 500, qty: 2, hsn: '0902' }],
    coupon: 'SAVE10'
  };
  var printed = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(totals(printed), {
    subtotal: 1000, discount: 100, tax: 162, cgst: 81, sgst: 81, total: 1062
  });
  assert.equal(printed.rows[0].lineTax, 162);
  assert.deepEqual(totals(billed), {
    subtotal: 1000, discount: 100, tax: 162, cgst: 81, sgst: 81, total: 1062
  });
});

test('CURRENT BEHAVIOUR: #1004 invoice honors the SAVE10 cap', function () {
  var order = {
    items: [{ name: 'Tea', price: 560, qty: 4, hsn: '0902' }],
    coupon: 'SAVE10'
  };
  var printed = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(totals(printed), {
    subtotal: 2240, discount: 150, tax: 376.2, cgst: 188.1, sgst: 188.1, total: 2466.2
  });
  assert.equal(printed.rows[0].lineTax, 376.2);
  assert.deepEqual(totals(billed), {
    subtotal: 2240, discount: 150, tax: 376.2, cgst: 188.1, sgst: 188.1, total: 2466.2
  });
});

test('CURRENT BEHAVIOUR: #1008 invoice matches checkout for 18% items without a coupon', function () {
  var order = {
    items: [
      { name: 'Coffee', price: 150, qty: 2, hsn: '0901', gstRate: 18 },
      { name: 'Tea', price: 100, qty: 1, hsn: '0902' }
    ],
    coupon: ''
  };
  var printed = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(totals(printed), {
    subtotal: 400, discount: 0, tax: 72, cgst: 36, sgst: 36, total: 472
  });
  assert.deepEqual(printed.rows.map(function (row) {
    return [row.gstPercent, row.lineTax];
  }), [[18, 54], [18, 18]]);
  assert.deepEqual(totals(billed), totals(printed));
});

test('invoice matches checkout for mixed HSN slabs and a capped SAVE10 coupon', function () {
  var order = {
    items: [
      { name: 'Rice', price: 560, qty: 2, hsn: '1006' },
      { name: 'Ghee', price: 1120, qty: 1, hsn: '0405' }
    ],
    coupon: 'SAVE10'
  };
  var printed = invoice.computeInvoiceFigures(order);
  var billed = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(totals(printed), totals(billed));
  assert.deepEqual(totals(printed), {
    subtotal: 2240, discount: 150, tax: 177.65, cgst: 88.83, sgst: 88.82, total: 2267.65
  });
  assert.deepEqual(printed.rows.map(function (row) {
    return [row.hsn, row.gstPercent, row.line, row.lineTax];
  }), [['1006', 5, 1120, 52.25], ['0405', 12, 1120, 125.4]]);
});
