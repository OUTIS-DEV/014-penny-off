// Runs the accounts team's payment reconciliation against the bank feed in
// src/data/seed.ts and prints the same log they read every morning.
import { formatReconciliationLog, reconcile } from '../src/reconciliation/reconcile.js';

const report = reconcile();
for (const line of formatReconciliationLog(report)) console.log(line);
process.exitCode = report.matched === report.checked ? 0 : 1;
