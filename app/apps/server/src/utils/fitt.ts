export interface FindingsItem { url: string; summary: string; tags: string[]; confidence: number }

export function generateFittVp(assessment: any, findings: FindingsItem[]) {
  const hasKnee = findings.some((f) => f.summary.includes('关节'));
  const age = Number(assessment?.basic?.age ?? 40);
  const hrCeiling = 160;
  const weeklyMinutes = Math.min(150, Math.max(90, 180 - Math.max(0, age - 40)));
  return {
    version: 'v1',
    date: new Date().toISOString().slice(0, 10),
    indications: ['体能提升'],
    contraindications: [],
    goals: ['完成每周中等强度有氧', '力量与柔韧性均衡提升'],
    components: [
      {
        name: '有氧-快走',
        F: '每周 3-5 次',
        I: { hr_zone: '50-65%HRR', rpe: '11-13/20' },
        T: '30-40 分钟',
        T_type: '快走',
        V: { weekly_minutes: weeklyMinutes },
        P: '每2周增加总量10%',
        notes: ['β阻滞剂者用RPE监控']
      },
      {
        name: '抗阻训练',
        F: '每周 2 次',
        I: { load: '40-60%1RM', reps: '8-12', sets: 2 },
        T: '8-10 个动作',
        T_type: '弹力带/器械',
        V: { per_session_moves: 8 },
        P: '先加次数后加重量',
        notes: hasKnee ? ['膝痛<3/10再进阶，闭链优先'] : []
      }
    ],
    warmup: ['关节活动 5-8 分钟'],
    cooldown: ['静态拉伸 5 分钟'],
    safety: ['胸痛/眩晕/呼吸困难立即停止并就医'],
    equipment: ['弹力带', '计步设备'],
    monitoring: { rpe_target: '11-13', pain_threshold_vas: 3, hr_ceiling_bpm: hrCeiling },
    education_refs: ['低血糖15-15规则']
  };
}