import { findCustomer, findInvoice, listBankPayments } from '../data/store.js';
import { priceInvoice } from '../invoices/pricing.js';

export type ReconciliationRow = {
  reference: string;
  customer: string;
  receivedOn: string;
  paid: string;
  invoiced: string | null;
  status: 'matched' | 'mismatch' | 'unknown-invoice';
};

export type ReconciliationReport = {
  checked: number;
  matched: number;
  rows: ReconciliationRow[];
};

/**
 * Matches each bank payment to its invoice by reference. A payment is only
 * applied when it equals the invoice total exactly; anything else goes to the
 * accounts team's manual queue.
 */
export function reconcile(): ReconciliationReport {
  const rows = listBankPayments().map((payment): ReconciliationRow => {
    const invoice = findInvoice(payment.reference);
    if (!invoice) {
      return { reference: payment.reference, customer: payment.payer, receivedOn: payment.receivedOn, paid: payment.amount, invoiced: null, status: 'unknown-invoice' };
    }
    const invoiced = priceInvoice(invoice.lines).total;
    return {
      reference: invoice.number,
      customer: findCustomer(invoice.customerId)?.name ?? invoice.customerId,
      receivedOn: payment.receivedOn,
      paid: payment.amount,
      invoiced,
      status: invoiced === payment.amount ? 'matched' : 'mismatch',
    };
  });
  return { checked: rows.length, matched: rows.filter((row) => row.status === 'matched').length, rows };
}

/** One log line per payment, as printed by npm run reconcile. */
export function formatReconciliationLog(report: ReconciliationReport): string[] {
  const lines = report.rows.map((row) => {
    const head = `[recon] ${row.receivedOn} ${row.reference} ${row.customer}`;
    if (row.status === 'unknown-invoice') return `${head} · paid £${row.paid} · no such invoice`;
    if (row.status === 'matched') return `${head} · paid £${row.paid} · invoiced £${row.invoiced} · matched`;
    return `${head} · paid £${row.paid} · invoiced £${row.invoiced} · MISMATCH, sent to manual review`;
  });
  const unmatched = report.checked - report.matched;
  lines.push(`[recon] ${report.matched} of ${report.checked} payments matched · ${unmatched} need manual review`);
  return lines;
}
