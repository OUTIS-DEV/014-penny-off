/** UK VAT rate bands used on Brightwell's invoices. */
export type VatRate = 'standard' | 'reduced' | 'zero';

/** One line as it comes from the price list or a draft invoice: prices in pounds. */
export interface InvoiceLine {
  sku?: string;
  description: string;
  quantity: number;
  /** Price per unit in pounds, excluding VAT, at most two decimal places (e.g. 7.49). */
  unitPrice: number;
  vatRate: VatRate;
}

export interface Customer {
  id: string;
  name: string;
  town: string;
}

export interface Invoice {
  number: string;
  customerId: string;
  issuedOn: string;
  dueOn: string;
  lines: InvoiceLine[];
}

/** Money in API responses is always a string with exactly two decimals, e.g. "120.10". */
export type Money = string;

export interface PricedLine {
  sku?: string;
  description: string;
  quantity: number;
  unitPrice: Money;
  vatRate: VatRate;
  net: Money;
  vat: Money;
  total: Money;
}

export interface PricedInvoice {
  currency: 'GBP';
  lines: PricedLine[];
  subtotal: Money;
  vat: Money;
  total: Money;
}
