import { Router } from 'express';
import { authenticate } from '../middleware/auth';

export const patientRouter = Router();

const inMemoryProfiles = new Map<string, any>();

patientRouter.use(authenticate);

patientRouter.get('/profile', (req, res) => {
  const userId = (req as any).user.userId as string;
  const profile = inMemoryProfiles.get(userId) || {};
  res.json(profile);
});

patientRouter.put('/profile', (req, res) => {
  const userId = (req as any).user.userId as string;
  const profile = { ...req.body, userId };
  inMemoryProfiles.set(userId, profile);
  res.json(profile);
});