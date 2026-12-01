import { Router } from 'express';
import { findCustomer, findInvoice, listInvoices } from '../data/store.js';
import { priceInvoice } from './pricing.js';
import { printInvoice } from './print.js';
import { validateDraft } from './validate.js';

export const invoicesRouter = Router();

invoicesRouter.get('/invoices', (_request, response) => {
  response.json({
    invoices: listInvoices().map((invoice) => ({
      number: invoice.number,
      customer: findCustomer(invoice.customerId)?.name ?? invoice.customerId,
      issuedOn: invoice.issuedOn,
      dueOn: invoice.dueOn,
      lineCount: invoice.lines.length,
      total: priceInvoice(invoice.lines).total,
    })),
  });
});

invoicesRouter.get('/invoices/:number', (request, response) => {
  const invoice = findInvoice(request.params.number);
  const customer = invoice && findCustomer(invoice.customerId);
  if (!invoice || !customer) {
    response.status(404).json({ error: `Invoice ${request.params.number} not found` });
    return;
  }
  response.json({
    number: invoice.number,
    customer,
    issuedOn: invoice.issuedOn,
    dueOn: invoice.dueOn,
    ...priceInvoice(invoice.lines),
  });
});

invoicesRouter.get('/invoices/:number/print', (request, response) => {
  const invoice = findInvoice(request.params.number);
  const customer = invoice && findCustomer(invoice.customerId);
  if (!invoice || !customer) {
    response.status(404).type('text/plain').send(`Invoice ${request.params.number} not found\n`);
    return;
  }
  response.type('text/plain').send(printInvoice(invoice, customer, priceInvoice(invoice.lines)));
});

invoicesRouter.post('/invoices/preview', (request, response) => {
  const result = validateDraft(request.body);
  if (!result.ok) {
    response.status(400).json({ error: result.error });
    return;
  }
  response.json(priceInvoice(result.lines));
});
