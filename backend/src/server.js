import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import routes from './routes/index.js';

const app = express();

// ---------- Global middleware ----------
app.use(helmet()); // secure HTTP headers
app.use(cors({ origin: env.clientUrls, credentials: true })); // only allow our frontend(s)
app.use(express.json({ limit: '1mb' })); // parse JSON bodies
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev')); // request logs

// Basic abuse protection: 100 requests / 15 min per IP across the API.
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: 'draft-8', legacyHeaders: false }));

// ---------- Routes ----------
app.get('/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.use('/api', routes);

// ---------- Errors (must be last) ----------
app.use(notFound);
app.use(errorHandler);

app.listen(env.port, () => console.log(`🚀 TravelAI API running on http://localhost:${env.port}`));
