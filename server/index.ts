import express from 'express';
import path from 'path';

const app = express();
const port = process.env.PORT || 8080;
const clientDist = path.join(__dirname, '../../client/dist');

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use(express.static(clientDist));
app.get('*', (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

app.listen(port, () => {
  console.log(`MetroMap server listening on port ${port}`);
});
