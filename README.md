# CompileFox — Invoice Off by a Penny

Brightwell Educational Supplies sells stationery and books to schools. Its invoicing API prices every invoice, prints the copy that is emailed to each school's finance office, and matches incoming bank payments to invoices every morning. Since the November invoices went out, the accounts team keeps finding payments that are one penny away from the invoice they belong to. Find out where the penny goes and make every invoice add up.

This project is intentionally broken. Everything you need is on your machine: no database, no external services.

## Requirements

- Node.js 20.12+ (22 recommended)
- npm

## Start locally

From this project root:

```bash
npm ci
cp .env.example .env
npm run api
```

The API listens on `127.0.0.1:3014` with eight seeded invoices (`INV-2026-0401` … `INV-2026-0421`) and the bank feed for 28 November.

Try it:

```bash
curl "http://127.0.0.1:3014/api/invoices"
curl "http://127.0.0.1:3014/api/invoices/INV-2026-0412/print"
curl "http://127.0.0.1:3014/api/reconciliation"
```

## Incident

The accounts team writes:

> St Aidan's paid £120.10 for INV-2026-0412. We added the four lines on the invoice ourselves and they come to £120.10, which is what they paid, but the invoice says TOTAL DUE £120.09. Fenwick Grammar is the other way round: they paid £108.40, the lines add up to £108.40 and the invoice says £108.41. Reconciliation refuses both, so they sit in the manual queue and the schools get "payment does not match" letters. Holloway Lane Nursery's payment went through, but their bursar says the lines on their invoice don't add up to the total either.

Reproduce it:

```bash
npm run reconcile
```

prints the reconciliation log the accounts team reads every morning (it runs without the API). Then print the invoices it complains about and add up the lines by hand.

## The rounding rule

The accounts team, the schools' finance software and HMRC's guidance agree on one rule, and every invoice must follow it:

1. VAT is calculated **for each line** and rounded to the nearest penny; an exact half penny rounds **up**.
2. A line's total is its net amount plus its rounded VAT.
3. The invoice subtotal, VAT and total due are the **sums of the line figures**, so the lines on an invoice always add up to the total due.

VAT rates: `standard` 20%, `reduced` 5%, `zero` 0%.

## API

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/invoices` | the stored invoices with their totals |
| GET | `/api/invoices/:number` | one invoice: customer, priced lines, subtotal, VAT, total |
| GET | `/api/invoices/:number/print` | the plain-text copy sent to the school |
| POST | `/api/invoices/preview` | `{ lines: [{ description, quantity, unitPrice, vatRate }] }` prices a draft; `unitPrice` is in pounds, e.g. `7.49` |
| GET | `/api/reconciliation` | matches the bank feed to the invoices |

Money in responses is always a string with exactly two decimals (`"120.10"`). Keep the routes, the request format and the response shapes as they are.

## Tests

```bash
npm test
```

The API contract tests pass on the starter. The tests in `tests/totals.spec.ts` are expected to fail until the bug is fixed: they price a set of tricky invoices and check every figure to the penny, check that every stored invoice adds up, and run the reconciliation.

## Project map

- `src/invoices/` — routes, pricing, validation and the printed copy
- `src/reconciliation/` — matching bank payments to invoices
- `src/data/` — price list, customers, invoices and the bank feed (deterministic seed data)
- `scripts/reconcile.ts` — the morning reconciliation log
- `tests/` — public API, arithmetic and reconciliation tests

## Hints

1. Take INV-2026-0412 and work through it by hand, line by line: net, VAT, total. Which figure on the printed invoice does not follow from the lines above it?
2. In a Node prompt, try `0.1 + 0.2`, `4.35 * 100` and `(0.015).toFixed(2)`. What do they tell you about adding up pounds as JavaScript numbers?
3. Money needs exact arithmetic. Work in whole pence (integers) and apply the rounding rule above once per line.
