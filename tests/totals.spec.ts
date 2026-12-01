// The accounts team's rounding rule (see README):
//   VAT is calculated for each line and rounded to the nearest penny, halves up.
//   A line's total is its net amount plus its rounded VAT.
//   The invoice subtotal, VAT and total due are the sums of the line figures,
//   so the lines on an invoice always add up to the total due.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getJson, postJson, startApi, sumPence, pence, type RunningApi } from './helpers.js';

let api: RunningApi;

beforeAll(async () => {
  api = await startApi();
});

afterAll(async () => {
  await api?.close();
});

type DraftLine = { description: string; quantity: number; unitPrice: number; vatRate: 'standard' | 'reduced' | 'zero' };
type Expected = { subtotal: string; vat: string; total: string; lineVat?: string[] };

const line = (description: string, quantity: number, unitPrice: number, vatRate: DraftLine['vatRate']): DraftLine => ({
  description, quantity, unitPrice, vatRate,
});

const TRICKY: Array<[string, DraftLine[], Expected]> = [
  [
    "St Aidan's order: lines add up to £120.10",
    [
      line('Gel pens, black, box of 12', 7, 7.49, 'standard'),
      line('Whiteboard markers, 4 colours', 5, 3.95, 'standard'),
      line('Correction tape, pack of 3', 6, 3.33, 'standard'),
      line('Spelling workbook, Year 3', 2, 4.75, 'zero'),
    ],
    { subtotal: '101.66', vat: '18.44', total: '120.10', lineVat: ['10.49', '3.95', '4.00', '0.00'] },
  ],
  [
    "Fenwick's order: lines add up to £108.40",
    [
      line('Whiteboard markers, 4 colours', 1, 3.95, 'standard'),
      line('Desk organiser, bamboo', 3, 14.99, 'standard'),
      line('Sticky notes 76×76, 12 pads', 3, 5.15, 'standard'),
      line('Laminating pouches A4, 100', 2, 8.65, 'standard'),
      line('Highlighters, 6 colours', 3, 2.89, 'standard'),
    ],
    { subtotal: '90.34', vat: '18.06', total: '108.40' },
  ],
  [
    'half a penny of reduced-rate VAT rounds up',
    [line('Child booster seat, high-back', 1, 18.9, 'reduced')],
    { subtotal: '18.90', vat: '0.95', total: '19.85', lineVat: ['0.95'] },
  ],
  [
    '30p at the reduced rate',
    [line('Reflective armband', 1, 0.3, 'reduced')],
    { subtotal: '0.30', vat: '0.02', total: '0.32', lineVat: ['0.02'] },
  ],
  [
    'forty single erasers on separate lines',
    Array.from({ length: 40 }, (_, index) => line(`Eraser, class ${index + 1}`, 1, 0.07, 'standard')),
    { subtotal: '2.80', vat: '0.40', total: '3.20' },
  ],
  [
    '10p and 20p of zero-rated books',
    [line('Reading record', 1, 0.1, 'zero'), line('Bookmark', 1, 0.2, 'zero')],
    { subtotal: '0.30', vat: '0.00', total: '0.30' },
  ],
  [
    'a large paper order',
    [line('Correction tape, pack of 3', 2500, 3.33, 'standard')],
    { subtotal: '8325.00', vat: '1665.00', total: '9990.00' },
  ],
];

describe('invoice arithmetic, to the penny', () => {
  it.each(TRICKY)('%s', async (_name, lines, expected) => {
    const { status, body } = await postJson(`${api.baseUrl}/invoices/preview`, { lines });
    expect(status).toBe(200);
    expect({ subtotal: body.subtotal, vat: body.vat, total: body.total }).toEqual({
      subtotal: expected.subtotal,
      vat: expected.vat,
      total: expected.total,
    });
    if (expected.lineVat) {
      expect(body.lines.map((priced: { vat: string }) => priced.vat)).toEqual(expected.lineVat);
    }
    expect(sumPence(body.lines.map((priced: { total: string }) => priced.total))).toBe(pence(body.total));
  });

  it('every stored invoice adds up: lines to the total, subtotal plus VAT to the total', async () => {
    const { body: list } = await getJson(`${api.baseUrl}/invoices`);
    const problems: string[] = [];
    for (const { number } of list.invoices) {
      const { body: invoice } = await getJson(`${api.baseUrl}/invoices/${number}`);
      const lines = invoice.lines as Array<{ net: string; vat: string; total: string }>;
      const checks: Array<[string, number, number]> = [
        ['sum of line totals', sumPence(lines.map((l) => l.total)), pence(invoice.total)],
        ['sum of line net amounts', sumPence(lines.map((l) => l.net)), pence(invoice.subtotal)],
        ['sum of line VAT', sumPence(lines.map((l) => l.vat)), pence(invoice.vat)],
        ['subtotal + VAT', pence(invoice.subtotal) + pence(invoice.vat), pence(invoice.total)],
        ...lines.map((l, index): [string, number, number] => [`line ${index + 1} net + VAT`, pence(l.net) + pence(l.vat), pence(l.total)]),
      ];
      for (const [what, actual, expected] of checks) {
        if (actual !== expected) problems.push(`${number}: ${what} is ${actual}p, invoice says ${expected}p`);
      }
    }
    expect(problems).toEqual([]);
  });
});

describe('payment reconciliation', () => {
  it('matches every payment in the bank feed to its invoice', async () => {
    const { status, body } = await getJson(`${api.baseUrl}/reconciliation`);
    expect(status).toBe(200);
    const mismatches = body.rows
      .filter((row: { status: string }) => row.status !== 'matched')
      .map((row: { reference: string; paid: string; invoiced: string }) => `${row.reference}: paid £${row.paid}, invoiced £${row.invoiced}`);
    expect(mismatches).toEqual([]);
    expect(body).toMatchObject({ checked: 8, matched: 8 });
  });
});
