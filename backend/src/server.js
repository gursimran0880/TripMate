import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { ipLimiter } from './middleware/rateLimit.js';
import routes from './routes/index.js';

const app = express();

// Behind a host's proxy, this lets Express see each visitor's own IP instead of the proxy's.
app.set('trust proxy', env.trustProxy);

// ---------- Global middleware ----------
app.use(helmet()); // secure HTTP headers
app.use(cors({ origin: env.clientUrls, credentials: true })); // only allow our frontend(s)
app.use(express.json({ limit: '1mb' })); // parse JSON bodies
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev')); // request logs

// Basic abuse protection. Signed-in requests also get a per-user limit (see middleware/rateLimit.js).
app.use('/api', ipLimiter);

// ---------- Routes ----------
app.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.use('/api', routes);

// ---------- Errors (must be last) ----------
app.use(notFound);
app.use(errorHandler);

// Vercel runs the exported app itself. Everywhere else, start listening.
if (!process.env.VERCEL) {
  app.listen(env.port, () => console.log(`🚀 TripMate API running on http://localhost:${env.port}`));
}

export default app;
