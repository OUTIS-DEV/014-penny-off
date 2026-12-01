import type { InvoiceLine, VatRate } from './types.js';

const RATES: VatRate[] = ['standard', 'reduced', 'zero'];
export const MAX_LINES = 200;
export const MAX_QUANTITY = 10_000;
export const MAX_UNIT_PRICE = 100_000;

export type ValidationResult = { ok: true; lines: InvoiceLine[] } | { ok: false; error: string };

function hasAtMostTwoDecimals(value: number): boolean {
  return /^\d+(\.\d{1,2})?$/.test(String(value));
}

/** Checks the body of POST /api/invoices/preview: { lines: InvoiceLine[] }. */
export function validateDraft(body: unknown): ValidationResult {
  const lines = (body as { lines?: unknown } | null)?.lines;
  if (!Array.isArray(lines) || lines.length === 0) return { ok: false, error: 'lines must be a non-empty array' };
  if (lines.length > MAX_LINES) return { ok: false, error: `an invoice has at most ${MAX_LINES} lines` };

  const valid: InvoiceLine[] = [];
  for (const [index, raw] of lines.entries()) {
    const line = raw as Partial<InvoiceLine> | null;
    const where = `lines[${index}]`;
    if (!line || typeof line !== 'object') return { ok: false, error: `${where} must be an object` };
    if (typeof line.description !== 'string' || !line.description.trim() || line.description.length > 120) {
      return { ok: false, error: `${where}.description must be 1–120 characters` };
    }
    if (!Number.isInteger(line.quantity) || (line.quantity as number) < 1 || (line.quantity as number) > MAX_QUANTITY) {
      return { ok: false, error: `${where}.quantity must be a whole number from 1 to ${MAX_QUANTITY}` };
    }
    if (
      typeof line.unitPrice !== 'number'
      || !Number.isFinite(line.unitPrice)
      || line.unitPrice < 0
      || line.unitPrice > MAX_UNIT_PRICE
      || !hasAtMostTwoDecimals(line.unitPrice)
    ) {
      return { ok: false, error: `${where}.unitPrice must be an amount in pounds from 0 to ${MAX_UNIT_PRICE} with at most two decimals` };
    }
    if (!RATES.includes(line.vatRate as VatRate)) {
      return { ok: false, error: `${where}.vatRate must be one of ${RATES.join(', ')}` };
    }
    valid.push({
      description: line.description.trim(),
      quantity: line.quantity as number,
      unitPrice: line.unitPrice,
      vatRate: line.vatRate as VatRate,
    });
  }
  return { ok: true, lines: valid };
}
