import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getJson, getText, postJson, startApi, type RunningApi } from './helpers.js';

let api: RunningApi;

beforeAll(async () => {
  api = await startApi();
});

afterAll(async () => {
  await api?.close();
});

const MONEY = /^\d+\.\d{2}$/;

describe('invoicing API contract', () => {
  it('lists the eight November invoices', async () => {
    const { status, body } = await getJson(`${api.baseUrl}/invoices`);
    expect(status).toBe(200);
    expect(body.invoices.map((invoice: { number: string }) => invoice.number)).toEqual([
      'INV-2026-0401', 'INV-2026-0404', 'INV-2026-0407', 'INV-2026-0409',
      'INV-2026-0412', 'INV-2026-0415', 'INV-2026-0418', 'INV-2026-0421',
    ]);
    for (const invoice of body.invoices) {
      expect(invoice.total).toMatch(MONEY);
      expect(invoice.customer).toEqual(expect.any(String));
    }
  });

  it('returns one invoice with its customer, priced lines and totals as two-decimal strings', async () => {
    const { status, body } = await getJson(`${api.baseUrl}/invoices/INV-2026-0412`);
    expect(status).toBe(200);
    expect(body).toMatchObject({
      number: 'INV-2026-0412',
      currency: 'GBP',
      customer: { id: 'c-st-aidans', name: "St Aidan's C of E Primary School" },
      issuedOn: '2026-11-03',
    });
    expect(body.lines).toHaveLength(4);
    expect(body.lines[0]).toMatchObject({
      sku: 'PEN-GEL-12',
      description: 'Gel pens, black, box of 12',
      quantity: 7,
      unitPrice: '7.49',
      vatRate: 'standard',
      net: '52.43',
    });
    for (const line of body.lines) {
      expect(line.net).toMatch(MONEY);
      expect(line.vat).toMatch(MONEY);
      expect(line.total).toMatch(MONEY);
    }
    expect(body.subtotal).toMatch(MONEY);
    expect(body.vat).toMatch(MONEY);
    expect(body.total).toMatch(MONEY);
  });

  it('answers 404 for an unknown invoice', async () => {
    const json = await getJson(`${api.baseUrl}/invoices/INV-1999-0001`);
    expect(json.status).toBe(404);
    const text = await getText(`${api.baseUrl}/invoices/INV-1999-0001/print`);
    expect(text.status).toBe(404);
  });

  it('prints a plain-text copy for the customer', async () => {
    const { status, type, body } = await getText(`${api.baseUrl}/invoices/INV-2026-0412/print`);
    expect(status).toBe(200);
    expect(type).toContain('text/plain');
    expect(body).toContain('INVOICE INV-2026-0412');
    expect(body).toContain("Bill to: St Aidan's C of E Primary School, Ilkley");
    expect(body).toContain('Gel pens, black, box of 12');
    expect(body).toMatch(/TOTAL DUE\s+£\d+\.\d{2}/);
  });

  it('prices a draft invoice without storing it', async () => {
    const { status, body } = await postJson(`${api.baseUrl}/invoices/preview`, {
      lines: [{ description: 'A4 copier paper, 500 sheets', quantity: 10, unitPrice: 4.35, vatRate: 'standard' }],
    });
    expect(status).toBe(200);
    expect(body).toEqual({
      currency: 'GBP',
      lines: [{
        description: 'A4 copier paper, 500 sheets',
        quantity: 10,
        unitPrice: '4.35',
        vatRate: 'standard',
        net: '43.50',
        vat: '8.70',
        total: '52.20',
      }],
      subtotal: '43.50',
      vat: '8.70',
      total: '52.20',
    });
    const list = await getJson(`${api.baseUrl}/invoices`);
    expect(list.body.invoices).toHaveLength(8);
  });

  it.each([
    [{}, 'lines must be a non-empty array'],
    [{ lines: [] }, 'lines must be a non-empty array'],
    [{ lines: [{ description: 'Pens', quantity: 0, unitPrice: 1, vatRate: 'standard' }] }, 'quantity'],
    [{ lines: [{ description: 'Pens', quantity: 1.5, unitPrice: 1, vatRate: 'standard' }] }, 'quantity'],
    [{ lines: [{ description: 'Pens', quantity: 1, unitPrice: 1.234, vatRate: 'standard' }] }, 'unitPrice'],
    [{ lines: [{ description: 'Pens', quantity: 1, unitPrice: -1, vatRate: 'standard' }] }, 'unitPrice'],
    [{ lines: [{ description: 'Pens', quantity: 1, unitPrice: '1.00', vatRate: 'standard' }] }, 'unitPrice'],
    [{ lines: [{ description: 'Pens', quantity: 1, unitPrice: 1, vatRate: 'luxury' }] }, 'vatRate'],
    [{ lines: [{ description: '', quantity: 1, unitPrice: 1, vatRate: 'zero' }] }, 'description'],
  ])('rejects an invalid draft %j', async (payload, message) => {
    const { status, body } = await postJson(`${api.baseUrl}/invoices/preview`, payload);
    expect(status).toBe(400);
    expect(body.error).toContain(message);
  });
});
