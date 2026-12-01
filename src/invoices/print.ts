import { SUPPLIER } from '../data/seed.js';
import type { Customer, Invoice, PricedInvoice, VatRate } from './types.js';

const RATE_LABELS: Record<VatRate, string> = { standard: '20%', reduced: '5%', zero: '0%' };

function pad(value: string, width: number, align: 'left' | 'right' = 'right') {
  return align === 'left' ? value.padEnd(width) : value.padStart(width);
}

/** The plain-text copy that is emailed to the customer's finance office. */
export function printInvoice(invoice: Invoice, customer: Customer, priced: PricedInvoice): string {
  const rows = priced.lines.map((line) => [
    pad(String(line.quantity), 4),
    pad(line.description, 36, 'left'),
    pad(line.unitPrice, 9),
    pad(RATE_LABELS[line.vatRate], 5),
    pad(line.net, 10),
    pad(line.vat, 9),
    pad(line.total, 10),
  ].join('  '));

  const width = rows[0]?.length ?? 80;
  const summary = (label: string, amount: string) => `${pad(label, width - 12)}  ${pad(`£${amount}`, 10)}`;

  return [
    `${SUPPLIER.name} · ${SUPPLIER.address}`,
    '',
    `INVOICE ${invoice.number}`,
    `Issued ${invoice.issuedOn} · Due ${invoice.dueOn}`,
    `Bill to: ${customer.name}, ${customer.town}`,
    '',
    [pad('Qty', 4), pad('Description', 36, 'left'), pad('Unit £', 9), pad('VAT', 5), pad('Net £', 10), pad('VAT £', 9), pad('Total £', 10)].join('  '),
    '-'.repeat(width),
    ...rows,
    '-'.repeat(width),
    summary('Subtotal', priced.subtotal),
    summary('VAT', priced.vat),
    summary('TOTAL DUE', priced.total),
    '',
    `Please pay ${SUPPLIER.name} quoting ${invoice.number}.`,
    '',
  ].join('\n');
}
