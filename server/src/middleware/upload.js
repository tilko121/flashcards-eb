import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { mkdirSync } from 'fs';
import { AppError } from '../utils/errors.js';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.resolve(__dirname, '../../..', env.uploadsDir);

// Ensure the uploads directory exists
mkdirSync(UPLOADS_DIR, { recursive: true });

// --- Import upload (memory, JSON/CSV only) ---
function importFileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (['.json', '.csv'].includes(ext)) {
    cb(null, true);
  } else {
    cb(new AppError('Only .json and .csv files are allowed', 400));
  }
}

export const importUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter: importFileFilter,
}).single('file');

// --- Image upload (disk storage, images only) ---
function imageFileFilter(_req, file, cb) {
  const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new AppError('Only image files are allowed (.jpg, .png, .gif, .webp, .svg)', 400));
  }
}

const imageStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname).toLowerCase()}`);
  },
});

export const imageUpload = multer({
  storage: imageStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: imageFileFilter,
}).single('image');

export { UPLOADS_DIR };
