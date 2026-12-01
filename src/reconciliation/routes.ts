import { Router } from 'express';
import { reconcile } from './reconcile.js';

export const reconciliationRouter = Router();

reconciliationRouter.get('/reconciliation', (_request, response) => {
  response.json(reconcile());
});
