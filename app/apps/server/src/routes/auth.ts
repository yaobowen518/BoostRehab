import { Router } from 'express';
import { z } from 'zod';
import { signJwt } from '../middleware/auth';
import { v4 as uuidv4 } from 'uuid';

export const authRouter = Router();

const loginSchema = z.object({
  phone: z.string().regex(/^\+?[1-9]\d{1,14}$/),
  role: z.enum(['doctor', 'patient']).default('patient'),
});

// In-memory user store for demo
const phoneToUserId = new Map<string, string>();

authRouter.post('/login', (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { phone, role } = parsed.data;
  let userId = phoneToUserId.get(phone);
  if (!userId) {
    userId = uuidv4();
    phoneToUserId.set(phone, userId);
  }
  const token = signJwt({ userId, role });
  res.json({ token, userId, role });
});