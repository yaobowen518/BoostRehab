# Unified Rehab System API

Base URL: `http://localhost:3000/v1`

Quickstart:

```bash
cd /workspace/app/apps/server
npm i
npm run dev
```

Endpoints (per prompt):
- POST `/auth/login` — 登录/注册，返回 JWT
- GET/PUT `/patient/profile` — 患者档案
- PATCH `/assessment` — 医生端量表草稿（需 doctor 角色）
- POST `/medgemma/analyze` — 影像/报告解析（Body: `{fileUrls:[...]}`）
- GET `/prescription/today` — 今日处方（患者端）
- POST `/exercise/log` — 打卡（RPE/疼痛）
- POST `/vitals/hr` — 实时心率上传
- POST `/alert/redflag` — 红旗上报
- GET `/education/search?q=` — 本地科普检索
- POST `/fhir` — 写入 FHIR QuestionnaireResponse / ServiceRequest

Auth: Bearer JWT. Use `/auth/login` with phone + role.

Uploads: `POST /v1/upload` with `files` form field, returns `/uploads/{userId}/{filename}`.