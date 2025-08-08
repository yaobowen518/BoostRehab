import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { authRouter, patientRouter, medgemmaRouter, prescriptionRouter, exerciseRouter, vitalsRouter, redflagRouter, educationRouter, fhirRouter, uploadRouter, assessmentRouter } from './routes';

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

app.get('/v1/health', (_req, res) => res.json({ ok: true }));

app.use('/v1/auth', authRouter);
app.use('/v1/patient', patientRouter);
app.use('/v1/medgemma', medgemmaRouter);
app.use('/v1/prescription', prescriptionRouter);
app.use('/v1/exercise', exerciseRouter);
app.use('/v1/vitals', vitalsRouter);
app.use('/v1/alert', redflagRouter);
app.use('/v1/education', educationRouter);
app.use('/v1/fhir', fhirRouter);
app.use('/v1/upload', uploadRouter);
app.use('/v1/assessment', assessmentRouter);
app.use('/v1/llm', require('./routes/llm').llmRouter);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error', requestId: Date.now().toString() });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`);
});