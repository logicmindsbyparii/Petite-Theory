import { Request } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Vercel rejects requests above 4.5 MB, so stay below that.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(Object.assign(new Error('Please upload a JPG, PNG, WebP or GIF image.'), { status: 400 }));
  },
});

/** Stores the uploaded file on Cloudinary, or falls back to an imageUrl sent as text. */
export async function resolveImageUrl(req: Request): Promise<string | undefined> {
  const file = req.file;
  if (!file) return req.body?.imageUrl;

  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: 'petite_theory', allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'gif'] },
        (error, result) => {
          if (result) return resolve(result.secure_url);
          console.error('Cloudinary upload failed:', error?.message);
          reject(new Error('Image upload failed'));
        }
      )
      .end(file.buffer);
  });
}

export default upload;
