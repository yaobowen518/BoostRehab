import { Router } from 'express';
import { authenticate } from '../middleware/auth';

export const educationRouter = Router();

const KB = [
  { id: 'hypo-15-15', q: '低血糖', a: '15-15 规则：摄入 15 g 快速碳水，15 分钟后复测血糖；仍低则重复。运动中随身携带糖。' },
  { id: 'knee-protect', q: '膝关节保护', a: '避免深蹲超 90°，疼痛 <3/10 方可进阶，优先闭链训练，冰敷 10-15 分钟。' },
];

educationRouter.use(authenticate);

educationRouter.get('/search', (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json([]);
  const hits = KB.filter((item) => item.q.includes(q) || item.a.includes(q)).slice(0, 5);
  res.json(hits);
});