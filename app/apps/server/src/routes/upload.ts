import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { authenticate } from '../middleware/auth';

export const uploadRouter = Router();

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const userId = (req as any).user.userId as string;
    const dir = path.join(__dirname, '..', '..', 'uploads', userId);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ts = Date.now();
    const safe = file.originalname.replace(/[^a-zA-Z0-9_.-]/g, '_');
    cb(null, `${ts}_${safe}`);
  }
});

const upload = multer({ storage });

uploadRouter.use(authenticate);

uploadRouter.post('/', upload.array('files', 10), (req, res) => {
  const userId = (req as any).user.userId as string;
  const files = (req.files as Express.Multer.File[]) || [];
  const urls = files.map((f) => `/uploads/${userId}/${path.basename(f.path)}`);
  res.json({ urls });
});