import { Router } from 'express';
import { z } from 'zod';
import dayjs from 'dayjs';
import { authenticate } from '../middleware/auth';

export const exerciseRouter = Router();

const logs = new Map<string, any[]>();

const logSchema = z.object({
  sessionDate: z.string().default(() => dayjs().format('YYYY-MM-DD')),
  componentName: z.string(),
  durationMin: z.number().min(1).max(300),
  rpe: z.number().min(0).max(20),
  pain: z.number().min(0).max(10),
  notes: z.string().optional(),
});

exerciseRouter.use(authenticate);

exerciseRouter.post('/log', (req, res) => {
  const userId = (req as any).user.userId as string;
  const parsed = logSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const entry = { id: `${userId}-${Date.now()}`, ...parsed.data, createdAt: new Date().toISOString() };
  const arr = logs.get(userId) || [];
  arr.push(entry);
  logs.set(userId, arr);
  res.json({ ok: true, entry });
});

exerciseRouter.get('/log', (req, res) => {
  const userId = (req as any).user.userId as string;
  res.json(logs.get(userId) || []);
});