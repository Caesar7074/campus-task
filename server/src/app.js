import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assignmentRoutes } from './routes/assignments.js';
import { mongoAssignments } from './repositories/mongoAssignments.js';
import { errorHandler } from './middleware/errors.js';

export function createApp(repository = mongoAssignments, { serveClient = false } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/assignments', assignmentRoutes(repository));
  app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found.' }));
  if (serveClient) {
    const dist = fileURLToPath(new URL('../../client/dist/', import.meta.url));
    app.use(express.static(dist));
    app.get(/.*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
  }
  app.use((req, res) => res.status(404).json({ message: 'Page not found.' }));
  app.use(errorHandler);
  return app;
}
