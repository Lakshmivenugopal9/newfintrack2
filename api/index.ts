/**
 * Vercel Serverless Function entry point.
 *
 * All `/api/*` requests are routed here by vercel.json.
 * The Express app is re-used across warm invocations via module-level caching.
 */
import 'dotenv/config';
import express from 'express';
import { authRouter } from '../src/server/routes/authRoutes.ts';
import { financeRouter } from '../src/server/routes/financeRoutes.ts';

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRouter);
app.use('/api', financeRouter);

export default app;
