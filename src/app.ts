import express, { type NextFunction, type Request, type Response } from 'express';
import { config } from './config.js';
import { invoicesRouter } from './invoices/routes.js';
import { logger } from './logger.js';
import { reconciliationRouter } from './reconciliation/routes.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));
  if (config.logRequests) {
    app.use((request, response, next) => {
      response.on('finish', () => {
        logger.info('request', { method: request.method, path: request.path, status: response.statusCode });
      });
      next();
    });
  }

  app.get('/api/health', (_request, response) => {
    response.json({ status: 'ok' });
  });
  app.use('/api', invoicesRouter);
  app.use('/api', reconciliationRouter);

  app.use((_request, response) => {
    response.status(404).json({ error: 'Not found' });
  });
  app.use((error: unknown, _request: Request, response: Response, _next: NextFunction) => {
    if (error instanceof SyntaxError) {
      response.status(400).json({ error: 'Request body is not valid JSON' });
      return;
    }
    logger.error('unhandled error', { error: error instanceof Error ? error.message : String(error) });
    response.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
