import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import multer from 'multer';

/** Turns known errors into clear 4xx answers; everything else is logged and hidden. */
export default function errorHandler(error: any, req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) return next(error);

  if (error instanceof mongoose.Error.CastError && error.path === '_id') {
    return res.status(404).json({ message: 'Not found' });
  }
  if (error instanceof mongoose.Error.ValidationError || error instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: error.message });
  }
  if (error instanceof multer.MulterError) {
    const message = error.code === 'LIMIT_FILE_SIZE' ? 'Image is too large (maximum 4 MB).' : error.message;
    return res.status(400).json({ message });
  }
  if (typeof error?.status === 'number' && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }

  console.error(error);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
}
