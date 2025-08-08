import { Router } from 'express';
import { authenticate, requireRole } from '../middleware/auth';
import { generateFittVp } from '../utils/fitt';

export const llmRouter = Router();

llmRouter.use(authenticate, requireRole('doctor'));

llmRouter.post('/generate', (req, res) => {
  const { assessment, medgemma_findings } = req.body || {};
  const findings = Array.isArray(medgemma_findings) ? medgemma_findings : [];
  const fit = generateFittVp(assessment, findings);
  const explanation = [
    '# 处方摘要',
    '- 有氧：每周3-5次，RPE 11-13，每次30-40分钟',
    '- 力量：每周2次，40-60%1RM，8-12次×2组',
    '- 安全：胸痛/眩晕/呼吸困难立即停止',
    '- 监测：疼痛阈值 <3/10，HR 上限 160bpm'
  ].join('\n');
  res.json({ exercisePrescription: fit, explanation });
});