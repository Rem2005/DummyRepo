import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import NodeCache from 'node-cache';
import path from 'path';
import { navigate } from './gemini';

const app = express();
const port = process.env.PORT || 8080;
const clientDist = path.join(__dirname, '../../client/dist');
const routeCache = new NodeCache({ stdTTL: 3600 });

app.set('trust proxy', 1);
app.use(helmet());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

const navigateLimiter = rateLimit({
  windowMs: 60_000,
  limit: 15,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many navigation requests. Please try again shortly.' },
});
app.post('/api/navigate', navigateLimiter, (req, res) => navigate(req, res, routeCache));

app.use(express.static(clientDist));
app.get('*', (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

app.listen(port, () => {
  console.log(`MetroMap server listening on port ${port}`);
});
