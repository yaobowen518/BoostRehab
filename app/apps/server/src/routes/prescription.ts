import { Router } from 'express';
import dayjs from 'dayjs';
import { authenticate } from '../middleware/auth';

export const prescriptionRouter = Router();

const todayPrescriptions = new Map<string, any>();

prescriptionRouter.use(authenticate);

prescriptionRouter.get('/today', (req, res) => {
  const userId = (req as any).user.userId as string;
  let pres = todayPrescriptions.get(userId);
  if (!pres) {
    pres = {
      version: 'v1',
      date: dayjs().format('YYYY-MM-DD'),
      indications: ['心肺耐力下降'],
      contraindications: [],
      goals: ['每周完成≥120分钟中等强度有氧'],
      components: [
        {
          name: '有氧-快走',
          F: '每周 4 次',
          I: { hr_zone: '50-65%HRR', rpe: '11-13/20' },
          T: '30 分钟',
          T_type: '快走',
          V: { weekly_minutes: 120, steps_target: 8000 },
          P: '每2周增加总时长10-15%',
          notes: ['β阻滞剂使用者优先用RPE监控']
        }
      ],
      warmup: ['关节活动 5-8 分钟'],
      cooldown: ['静态拉伸 5 分钟'],
      safety: ['出现胸痛/眩晕/呼吸困难立即停止并就医'],
      equipment: ['弹力带', '计步设备'],
      monitoring: { rpe_target: '11-13', pain_threshold_vas: 3, hr_ceiling_bpm: 160 },
      education_refs: ['低血糖15-15规则']
    };
    todayPrescriptions.set(userId, pres);
  }
  res.json(pres);
});