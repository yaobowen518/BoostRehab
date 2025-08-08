import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth';

export const vitalsRouter = Router();

const hrSchema = z.object({ bpm: z.number().min(20).max(240), measuredAt: z.string().optional() });

const lastHr = new Map<string, { bpm: number; measuredAt: string }>();

vitalsRouter.use(authenticate);

vitalsRouter.post('/hr', (req, res) => {
  const userId = (req as any).user.userId as string;
  const parsed = hrSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const data = { bpm: parsed.data.bpm, measuredAt: parsed.data.measuredAt || new Date().toISOString() };
  lastHr.set(userId, data);
  const redflag = data.bpm > 160; // per prompt
  res.json({ ok: true, ...data, redflag });
});

vitalsRouter.get('/hr', (req, res) => {
  const userId = (req as any).user.userId as string;
  res.json(lastHr.get(userId) || null);
});