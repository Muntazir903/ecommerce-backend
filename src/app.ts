import express from 'express';
import router from './routes/index.js';
import path from 'node:path';

export const app = express();

app.use(express.json());

app.use('/api', router);

// Serve static files from uploads directory
app.use(
  '/uploads',
  express.static(
    path.join(process.cwd(), 'uploads'),
  ),
);