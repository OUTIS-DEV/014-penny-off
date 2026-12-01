import { BANK_PAYMENTS, CUSTOMERS, INVOICES } from './seed.js';
import type { Customer, Invoice } from '../invoices/types.js';

// Read-only, in-memory copy of the seed data. Callers get clones so nothing
// they do can change the stored invoices.

export function listInvoices(): Invoice[] {
  return INVOICES.map((invoice) => structuredClone(invoice));
}

export function findInvoice(number: string): Invoice | undefined {
  const invoice = INVOICES.find((candidate) => candidate.number === number);
  return invoice && structuredClone(invoice);
}

export function findCustomer(id: string): Customer | undefined {
  const customer = CUSTOMERS.find((candidate) => candidate.id === id);
  return customer && { ...customer };
}

export function listBankPayments() {
  return BANK_PAYMENTS.map((payment) => ({ ...payment }));
}
