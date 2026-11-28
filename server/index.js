import express from 'express';
import mongoose from 'mongoose';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spendingRoutes } from './routes/spending.js';

const port = 4000;
const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error('Set MONGODB_URI in .env before starting the server.');
  process.exit(1);
}

try {
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
} catch (error) {
  console.error('MongoDB connection failed (' + error.name + '). Check the database connection settings.');
  process.exit(1);
}

const server = express();
server.disable('x-powered-by');
server.use(express.json({ limit: '8kb' }));
server.use('/api', spendingRoutes);
server.use('/api', (_request, response) => response.status(404).json({ message: 'API route not found.' }));

const clientDirectory = fileURLToPath(new URL('../client/dist/', import.meta.url));
if (existsSync(clientDirectory)) {
  server.use(express.static(clientDirectory));
  server.get('/{*page}', (_request, response) => response.sendFile('index.html', { root: clientDirectory }));
}

server.use((error, _request, response, _next) => {
  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ message: 'Request must contain valid JSON.' });
  }
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ message: 'Request is too large.' });
  }
  console.error('Spending request failed (' + error.name + ').');
  return response.status(500).json({ message: 'Something went wrong. Please try again.' });
});

const listener = server.listen(port, '127.0.0.1', () => {
  console.log('Student Spend API: http://127.0.0.1:' + port);
});
listener.on('error', async (error) => {
  console.error('Unable to start server (' + error.code + ').');
  await mongoose.disconnect();
  process.exitCode = 1;
});
