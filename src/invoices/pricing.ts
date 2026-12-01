import type { InvoiceLine, Money, PricedInvoice, PricedLine, VatRate } from './types.js';

/** UK VAT rates as a fraction of the net amount. */
export const VAT_RATES: Record<VatRate, number> = {
  standard: 0.2,
  reduced: 0.05,
  zero: 0,
};

/** Formats an amount in pounds for the API and the printed invoice, e.g. 120.1 -> "120.10". */
export function toMoney(amount: number): Money {
  return amount.toFixed(2);
}

/** Net, VAT and gross amount of one line, in pounds. */
export function priceLine(line: InvoiceLine) {
  const net = line.unitPrice * line.quantity;
  const vat = net * VAT_RATES[line.vatRate];
  return { net, vat, total: net + vat };
}

/**
 * Prices a whole invoice: every line, then the subtotal, the VAT and the
 * amount due. Used for stored invoices, previews and the printed copy.
 */
export function priceInvoice(lines: InvoiceLine[]): PricedInvoice {
  let subtotal = 0;
  let vat = 0;

  const priced: PricedLine[] = lines.map((line) => {
    const amounts = priceLine(line);
    subtotal += amounts.net;
    vat += amounts.vat;
    return {
      ...(line.sku ? { sku: line.sku } : {}),
      description: line.description,
      quantity: line.quantity,
      unitPrice: toMoney(line.unitPrice),
      vatRate: line.vatRate,
      net: toMoney(amounts.net),
      vat: toMoney(amounts.vat),
      total: toMoney(amounts.total),
    };
  });

  // Keep full precision while adding up and round once, at the very end.
  return {
    currency: 'GBP',
    lines: priced,
    subtotal: toMoney(subtotal),
    vat: toMoney(vat),
    total: toMoney(subtotal + vat),
  };
}
