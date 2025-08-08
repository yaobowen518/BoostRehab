import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth';

export const redflagRouter = Router();

const redFlagSchema = z.object({
  type: z.string(),
  message: z.string(),
  severity: z.enum(['low', 'medium', 'high']).default('high'),
  context: z.record(z.any()).optional(),
});

const events = new Map<string, any[]>();

redflagRouter.use(authenticate);

redflagRouter.post('/redflag', (req, res) => {
  const userId = (req as any).user.userId as string;
  const parsed = redFlagSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const entry = { id: `${userId}-${Date.now()}`, userId, ...parsed.data, createdAt: new Date().toISOString() };
  const arr = events.get(userId) || [];
  arr.push(entry);
  events.set(userId, arr);
  res.json({ ok: true, entry });
});

redflagRouter.get('/redflag', (req, res) => {
  const userId = (req as any).user.userId as string;
  res.json(events.get(userId) || []);
});