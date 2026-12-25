import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db';
import productRoutes from './routes/productRoutes';
import authRoutes from './routes/authRoutes';
import offerRoutes from './routes/offerRoutes';
import hamperRoutes from './routes/hamperRoutes';
import errorHandler from './middleware/errorHandler';

dotenv.config();

const app = express();

app.disable('x-powered-by');
// One proxy (Vercel) sits in front, so req.ip is the visitor's address.
app.set('trust proxy', 1);

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('API is running...');
});

app.use('/api', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await connectDB();
  } catch (error) {
    console.error('Database connection failed:', error);
    return res.status(503).json({ message: 'Service is temporarily unavailable. Please try again.' });
  }
  next();
});

app.use('/api/products', productRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/hampers', hamperRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});
app.use(errorHandler);

// Vercel imports the app and calls it directly; everywhere else we listen.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;
