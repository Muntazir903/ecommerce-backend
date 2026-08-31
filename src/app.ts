import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import router from './routes/index.js';
import path from 'node:path';
import { errorHandler } from './middleware/error-handler.js';

export const app = express();

// CORS configuration
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://localhost:5174'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(cookieParser());
app.use(express.json());

app.use('/api', router);

// Serve static files from uploads directory
app.use(
  '/uploads',
  express.static(
    path.join(process.cwd(), 'uploads'),
  ),
);

// Global error handler middleware (must be last)
app.use(errorHandler);