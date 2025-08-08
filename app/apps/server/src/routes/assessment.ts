import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requireRole } from '../middleware/auth';

export const assessmentRouter = Router();

const assessmentStore = new Map<string, any>();

const assessmentSchema = z.object({
  basic: z.record(z.any()).optional(),
  parq: z.record(z.any()).optional(),
  history: z.record(z.any()).optional(),
  meds: z.record(z.any()).optional(),
  vitals: z.record(z.any()).optional(),
  labs_imaging: z.record(z.any()).optional(),
  fitness: z.record(z.any()).optional(),
  lifestyle: z.record(z.any()).optional(),
  psychosocial: z.record(z.any()).optional(),
  special: z.record(z.any()).optional(),
  medgemma: z.record(z.any()).optional(),
});

assessmentRouter.use(authenticate, requireRole('doctor'));

assessmentRouter.patch('/', (req, res) => {
  const userId = (req as any).user.userId as string;
  const parsed = assessmentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const prev = assessmentStore.get(userId) || {};
  const merged = { ...prev, ...parsed.data, updatedAt: new Date().toISOString() };
  assessmentStore.set(userId, merged);

  const redFlags = [
    merged?.parq?.flag_chestPain,
    merged?.parq?.flag_dyspneaRest,
    merged?.parq?.flag_orthopnea,
    merged?.parq?.flag_syncope,
    merged?.parq?.flag_palpitations,
    merged?.parq?.flag_ankleEdema,
    merged?.parq?.flag_claudication,
    merged?.parq?.flag_murmur,
    merged?.parq?.flag_fatigue,
  ].some(Boolean);

  const vit = merged?.vitals || {};
  const crisis = (Number(vit.bp_sys) >= 180) || (Number(vit.bp_dia) >= 110) || (Number(vit.spo2) < 92) || (Number(vit.temperature) > 38.5);

  const disableSubmit = redFlags || crisis;

  res.json({ ok: true, assessment: merged, disableSubmit });
});

assessmentRouter.get('/', (req, res) => {
  const userId = (req as any).user.userId as string;
  res.json(assessmentStore.get(userId) || {});
});