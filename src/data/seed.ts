import type { Customer, Invoice, InvoiceLine, VatRate } from '../invoices/types.js';

// Deterministic demo data for Brightwell Educational Supplies. Prices come
// from the 2026/27 trade price list, in pounds excluding VAT.

export const SUPPLIER = {
  name: 'Brightwell Educational Supplies Ltd',
  address: 'Unit 4, Canal Wharf, Leeds LS11 5PZ',
};

type Product = { sku: string; description: string; unitPrice: number; vatRate: VatRate };

export const PRICE_LIST: Product[] = [
  { sku: 'PAP-A4-500', description: 'A4 copier paper, 500 sheets', unitPrice: 4.35, vatRate: 'standard' },
  { sku: 'PEN-GEL-12', description: 'Gel pens, black, box of 12', unitPrice: 7.49, vatRate: 'standard' },
  { sku: 'FIL-LAF-10', description: 'Lever-arch files, pack of 10', unitPrice: 12.85, vatRate: 'standard' },
  { sku: 'NOT-STK-12', description: 'Sticky notes 76×76, 12 pads', unitPrice: 5.15, vatRate: 'standard' },
  { sku: 'MRK-WB-4', description: 'Whiteboard markers, 4 colours', unitPrice: 3.95, vatRate: 'standard' },
  { sku: 'STA-266-5K', description: 'Staples 26/6, box of 5000', unitPrice: 1.19, vatRate: 'standard' },
  { sku: 'ORG-BAM', description: 'Desk organiser, bamboo', unitPrice: 14.99, vatRate: 'standard' },
  { sku: 'LAM-A4-100', description: 'Laminating pouches A4, 100', unitPrice: 8.65, vatRate: 'standard' },
  { sku: 'HIL-6', description: 'Highlighters, 6 colours', unitPrice: 2.89, vatRate: 'standard' },
  { sku: 'COR-TAPE-3', description: 'Correction tape, pack of 3', unitPrice: 3.33, vatRate: 'standard' },
  { sku: 'BK-PHON-6', description: 'Phonics reading books, set of 6', unitPrice: 18.5, vatRate: 'zero' },
  { sku: 'BK-ATLAS', description: 'Atlas of the British Isles', unitPrice: 11.99, vatRate: 'zero' },
  { sku: 'BK-SPELL-Y3', description: 'Spelling workbook, Year 3', unitPrice: 4.75, vatRate: 'zero' },
  { sku: 'SEAT-BOOST', description: 'Child booster seat, high-back', unitPrice: 18.9, vatRate: 'reduced' },
];

function item(sku: string, quantity: number): InvoiceLine {
  const product = PRICE_LIST.find((candidate) => candidate.sku === sku);
  if (!product) throw new Error(`Unknown SKU ${sku}`);
  return { ...product, quantity };
}

export const CUSTOMERS: Customer[] = [
  { id: 'c-larkfield', name: 'Larkfield Primary School', town: 'Wakefield' },
  { id: 'c-oakmere', name: 'Oakmere Academy', town: 'Harrogate' },
  { id: 'c-holloway', name: 'Holloway Lane Nursery', town: 'Bradford' },
  { id: 'c-kingsbridge', name: 'Kingsbridge High School', town: 'Huddersfield' },
  { id: 'c-st-aidans', name: "St Aidan's C of E Primary School", town: 'Ilkley' },
  { id: 'c-fenwick', name: 'Fenwick Grammar School', town: 'York' },
  { id: 'c-millbrook', name: 'Millbrook Primary School', town: 'Halifax' },
  { id: 'c-westgate', name: 'Westgate Infant School', town: 'Otley' },
];

export const INVOICES: Invoice[] = [
  {
    number: 'INV-2026-0401',
    customerId: 'c-larkfield',
    issuedOn: '2026-11-02',
    dueOn: '2026-12-02',
    lines: [item('PAP-A4-500', 10), item('MRK-WB-4', 6), item('BK-ATLAS', 2)],
  },
  {
    number: 'INV-2026-0404',
    customerId: 'c-oakmere',
    issuedOn: '2026-11-02',
    dueOn: '2026-12-02',
    lines: [item('FIL-LAF-10', 4), item('STA-266-5K', 5), item('NOT-STK-12', 3)],
  },
  {
    number: 'INV-2026-0407',
    customerId: 'c-holloway',
    issuedOn: '2026-11-03',
    dueOn: '2026-12-03',
    lines: [item('SEAT-BOOST', 3), item('BK-PHON-6', 2), item('HIL-6', 4)],
  },
  {
    number: 'INV-2026-0409',
    customerId: 'c-kingsbridge',
    issuedOn: '2026-11-03',
    dueOn: '2026-12-03',
    lines: [item('PAP-A4-500', 40), item('LAM-A4-100', 5), item('ORG-BAM', 2)],
  },
  {
    number: 'INV-2026-0412',
    customerId: 'c-st-aidans',
    issuedOn: '2026-11-03',
    dueOn: '2026-12-03',
    lines: [item('PEN-GEL-12', 7), item('MRK-WB-4', 5), item('COR-TAPE-3', 6), item('BK-SPELL-Y3', 2)],
  },
  {
    number: 'INV-2026-0415',
    customerId: 'c-fenwick',
    issuedOn: '2026-11-04',
    dueOn: '2026-12-04',
    lines: [item('MRK-WB-4', 1), item('ORG-BAM', 3), item('NOT-STK-12', 3), item('LAM-A4-100', 2), item('HIL-6', 3)],
  },
  {
    number: 'INV-2026-0418',
    customerId: 'c-millbrook',
    issuedOn: '2026-11-04',
    dueOn: '2026-12-04',
    lines: [item('BK-SPELL-Y3', 30), item('PEN-GEL-12', 2)],
  },
  {
    number: 'INV-2026-0421',
    customerId: 'c-westgate',
    issuedOn: '2026-11-05',
    dueOn: '2026-12-05',
    lines: [item('NOT-STK-12', 2), item('HIL-6', 5), item('STA-266-5K', 2)],
  },
];

/**
 * Payments from the bank feed of 28 November 2026. Schools pay the amount
 * their own finance system adds up from the lines on the invoice they were sent.
 */
export const BANK_PAYMENTS = [
  { receivedOn: '2026-11-20', reference: 'INV-2026-0401', payer: 'LARKFIELD PRIMARY', amount: '104.62' },
  { receivedOn: '2026-11-21', reference: 'INV-2026-0404', payer: 'OAKMERE ACADEMY TRUST', amount: '87.36' },
  { receivedOn: '2026-11-24', reference: 'INV-2026-0407', payer: 'HOLLOWAY LANE NURSERY', amount: '110.41' },
  { receivedOn: '2026-11-24', reference: 'INV-2026-0409', payer: 'KINGSBRIDGE HIGH SCH', amount: '296.68' },
  { receivedOn: '2026-11-25', reference: 'INV-2026-0412', payer: 'ST AIDANS CE PRIMARY', amount: '120.10' },
  { receivedOn: '2026-11-26', reference: 'INV-2026-0415', payer: 'FENWICK GRAMMAR SCH', amount: '108.40' },
  { receivedOn: '2026-11-27', reference: 'INV-2026-0418', payer: 'MILLBROOK PRIMARY', amount: '160.48' },
  { receivedOn: '2026-11-28', reference: 'INV-2026-0421', payer: 'WESTGATE INFANT SCH', amount: '32.56' },
];
