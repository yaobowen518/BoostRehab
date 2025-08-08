import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/auth';

export const fhirRouter = Router();

const qrSchema = z.object({ resourceType: z.literal('QuestionnaireResponse') }).passthrough();
const srSchema = z.object({ resourceType: z.literal('ServiceRequest') }).passthrough();

const store = {
  QR: new Map<string, any[]>(),
  SR: new Map<string, any[]>(),
};

fhirRouter.use(authenticate);

fhirRouter.post('/', (req, res) => {
  const userId = (req as any).user.userId as string;
  const body = req.body;
  if (body?.resourceType === 'QuestionnaireResponse') {
    const parsed = qrSchema.safeParse(body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const arr = store.QR.get(userId) || [];
    arr.push({ ...parsed.data, storedAt: new Date().toISOString() });
    store.QR.set(userId, arr);
    return res.json({ ok: true });
  }
  if (body?.resourceType === 'ServiceRequest') {
    const parsed = srSchema.safeParse(body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    const arr = store.SR.get(userId) || [];
    const version = `v${arr.length + 1}`;
    arr.push({ ...parsed.data, version, storedAt: new Date().toISOString() });
    store.SR.set(userId, arr);
    return res.json({ ok: true, version });
  }
  return res.status(400).json({ error: 'Unsupported resourceType' });
});

fhirRouter.get('/sr', (req, res) => {
  const userId = (req as any).user.userId as string;
  res.json(store.SR.get(userId) || []);
});

fhirRouter.get('/qr', (req, res) => {
  const userId = (req as any).user.userId as string;
  res.json(store.QR.get(userId) || []);
});