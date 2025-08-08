import { Router } from 'express';
import { z } from 'zod';

export const medgemmaRouter = Router();

const analyzeSchema = z.object({ fileUrls: z.array(z.string().url()).min(1) });

medgemmaRouter.post('/analyze', async (req, res) => {
  const parsed = analyzeSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  const { fileUrls } = parsed.data;
  // Mocked fast response (< 5s)
  const findings = fileUrls.map((url, idx) => ({
    url,
    id: `img_${idx + 1}`,
    summary: '未见急性骨折；轻度关节间隙变窄；建议结合临床。',
    tags: ['msk', 'degenerative'],
    confidence: 0.86,
  }));
  res.json({ findings, model: 'MedGemma-mock', latencyMs: 120 });
});