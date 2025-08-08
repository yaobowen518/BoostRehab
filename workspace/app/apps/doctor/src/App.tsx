import { useEffect, useMemo, useState } from 'react'
import './App.css'

const api = {
  async login(phone: string, role: 'doctor'|'patient') {
    const res = await fetch('/v1/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone, role }) });
    if (!res.ok) throw new Error('login failed');
    return res.json();
  },
  async analyze(token: string, fileUrls: string[]) {
    const res = await fetch('/v1/medgemma/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ fileUrls }) });
    if (!res.ok) throw new Error('analyze failed');
    return res.json();
  },
  async upload(token: string, files: File[]) {
    const fd = new FormData();
    files.forEach(f => fd.append('files', f));
    const res = await fetch('/v1/upload', { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
    if (!res.ok) throw new Error('upload failed');
    return res.json();
  },
  async saveAssessment(token: string, data: any) {
    const res = await fetch('/v1/assessment', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(data) });
    if (!res.ok) throw new Error('save failed');
    return res.json();
  },
  async llmGenerate(token: string, payload: any) {
    const res = await fetch('/v1/llm/generate', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
    if (!res.ok) throw new Error('llm failed');
    return res.json();
  },
  async writeFhir(token: string, resource: any) {
    const res = await fetch('/v1/fhir', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(resource) });
    if (!res.ok) throw new Error('fhir failed');
    return res.json();
  }
}

function App() {
  const [token, setToken] = useState<string>('')
  const [phone, setPhone] = useState('+8613800000000')
  const [assessmentText, setAssessmentText] = useState<string>('{}')
  const [findings, setFindings] = useState<any[]>([])
  const [disableSubmit, setDisableSubmit] = useState<boolean>(false)
  const [result, setResult] = useState<any>(null)

  const assessment = useMemo(() => { try { return JSON.parse(assessmentText) } catch { return {} } }, [assessmentText])

  useEffect(() => { setDisableSubmit(false) }, [assessmentText])

  return (
    <div style={{ padding: 16, maxWidth: 960, margin: '0 auto' }}>
      <h2>医生端 · 快速原型</h2>
      {!token && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="E.164 Phone" />
          <button onClick={async ()=>{ const r = await api.login(phone, 'doctor'); setToken(r.token); }}>登录(医生)</button>
        </div>
      )}

      {!!token && (
        <>
          <div style={{ marginBottom: 12 }}>
            <label>Assessment JSON（可直接粘贴表单JSON）</label>
            <textarea rows={12} style={{ width: '100%' }} value={assessmentText} onChange={e=>setAssessmentText(e.target.value)} />
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
            <input id="upload" type="file" multiple onChange={async (e)=>{
              if (!e.target.files?.length) return;
              const { urls } = await api.upload(token, Array.from(e.target.files))
              const { findings } = await api.analyze(token, urls)
              setFindings(findings)
              const merged = { ...(assessment||{}), medgemma: { medgemma_findings: findings } }
              setAssessmentText(JSON.stringify(merged, null, 2))
            }} />
            <span>MedGemma 解析后将写入 medgemma_findings</span>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <button onClick={async ()=>{
              const saved = await api.saveAssessment(token, assessment)
              setDisableSubmit(saved.disableSubmit)
              alert(`草稿已保存，disableSubmit=${saved.disableSubmit}`)
            }}>保存草稿</button>

            <button disabled={disableSubmit} onClick={async ()=>{
              const gen = await api.llmGenerate(token, { assessment, medgemma_findings: findings })
              setResult(gen)
              // Write FHIR
              const qr = {
                resourceType: 'QuestionnaireResponse',
                status: 'completed',
                authored: new Date().toISOString(),
                subject: { reference: 'Patient/dummy' },
                item: []
              }
              await api.writeFhir(token, qr)
              const sr = {
                resourceType: 'ServiceRequest',
                status: 'active', intent: 'plan',
                category: [{ coding: [{ code: 'exercise-prescription', display: 'FITT-VP' }] }],
                code: { text: 'Individualized Exercise Prescription (FITT-VP)' },
                subject: { reference: 'Patient/dummy' },
                authoredOn: gen.exercisePrescription.date,
                note: [{ text: gen.explanation }],
                orderDetail: [{ text: JSON.stringify(gen.exercisePrescription) }]
              }
              await api.writeFhir(token, sr)
              alert('处方已生成并写入FHIR')
            }}>生成处方(FITT-VP)</button>
          </div>

          {findings?.length>0 && (
            <pre style={{ background: '#111', color: '#0f0', padding: 12 }}>
{JSON.stringify(findings, null, 2)}
            </pre>
          )}

          {result && (
            <div>
              <h3>处方 JSON</h3>
              <pre style={{ background: '#f5f5f5', padding: 12 }}>{JSON.stringify(result.exercisePrescription, null, 2)}</pre>
              <h3>解释 (Markdown)</h3>
              <pre style={{ whiteSpace: 'pre-wrap' }}>{result.explanation}</pre>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default App
