import { useEffect, useMemo, useState } from 'react'
import './App.css'

const api = {
  async login(phone: string) {
    const res = await fetch('/v1/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone, role: 'patient' }) });
    if (!res.ok) throw new Error('login failed');
    return res.json();
  },
  async today(token: string) {
    const res = await fetch('/v1/prescription/today', { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error('today failed');
    return res.json();
  },
  async log(token: string, payload: any) {
    const res = await fetch('/v1/exercise/log', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
    if (!res.ok) throw new Error('log failed');
    return res.json();
  },
  async hr(token: string, bpm: number) {
    const res = await fetch('/v1/vitals/hr', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ bpm }) });
    if (!res.ok) throw new Error('hr failed');
    return res.json();
  },
  async redflag(token: string, message: string, type = 'symptom') {
    const res = await fetch('/v1/alert/redflag', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ type, message, severity: 'high' }) });
    if (!res.ok) throw new Error('rf failed');
    return res.json();
  },
  async edu(token: string, q: string) {
    const res = await fetch(`/v1/education/search?q=${encodeURIComponent(q)}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) throw new Error('edu failed');
    return res.json();
  }
}

function App() {
  const [token, setToken] = useState('')
  const [phone, setPhone] = useState('+8613800000001')
  const [pres, setPres] = useState<any>(null)
  const [rpe, setRpe] = useState(12)
  const [pain, setPain] = useState(0)
  const [bpm, setBpm] = useState(90)
  const [eduQ, setEduQ] = useState('低血糖')
  const [eduHits, setEduHits] = useState<any[]>([])
  const [assistantOut, setAssistantOut] = useState<string>('')

  useEffect(() => {
    if (!token) return
    api.today(token).then(setPres).catch(console.error)
  }, [token])

  async function handleHrUpload() {
    const res = await api.hr(token, bpm)
    if (res.redflag) {
      await api.redflag(token, `HR 高于阈值: ${res.bpm}`)
      alert('⚠️ 请立即停止运动并联系医生。')
    }
  }

  function assistantAsk(q: string) {
    if (!pres) return setAssistantOut('请先获取今日处方。')
    if (/今天|练什么/.test(q)) {
      const comp = pres.components?.map((c:any)=>`- ${c.name}：${c.F}，强度：${c.I?.rpe||c.I?.hr_zone||''}，时长：${c.T}`).join('\n')
      setAssistantOut(`今日训练：\n${comp}\n目标心率上限：${pres.monitoring?.hr_ceiling_bpm || '-'} bpm。注意：${pres.safety?.[0]||''}`)
    } else if (/低血糖/.test(q)) {
      setAssistantOut('要点：15-15 规则：摄入15 g 快速碳水，15分钟后复测，仍低则重复。运动中随身携带糖。')
    } else {
      setAssistantOut('我可以回答：今日训练、低血糖、如何打卡等。')
    }
  }

  return (
    <div style={{ padding: 16, maxWidth: 720, margin: '0 auto' }}>
      <h2>患者端 · 康复助手</h2>
      {!token && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="E.164 Phone" />
          <button onClick={async ()=>{ const r = await api.login(phone); setToken(r.token) }}>登录(患者)</button>
        </div>
      )}

      {!!token && pres && (
        <>
          <div style={{ marginBottom: 12 }}>
            <h3>今日训练</h3>
            <pre style={{ background: '#f5f5f5', padding: 12 }}>{JSON.stringify(pres, null, 2)}</pre>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
            <span>RPE</span>
            <input type="number" min={0} max={20} value={rpe} onChange={e=>setRpe(Number(e.target.value))} />
            <span>疼痛(0-10)</span>
            <input type="number" min={0} max={10} value={pain} onChange={e=>setPain(Number(e.target.value))} />
            <button onClick={async ()=>{
              if (pain >= 5) {
                await api.redflag(token, `膝痛>=5/10: ${pain}`)
                alert('⚠️ 请立即停止运动并联系医生。')
                return
              }
              await api.log(token, { componentName: pres.components?.[0]?.name || '有氧', durationMin: 30, rpe, pain })
              alert('已记录完成')
            }}>打卡</button>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
            <span>实时心率</span>
            <input type="number" min={40} max={220} value={bpm} onChange={e=>setBpm(Number(e.target.value))} />
            <button onClick={handleHrUpload}>上传HR</button>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
            <input value={eduQ} onChange={e=>setEduQ(e.target.value)} placeholder="搜索教育/FAQ" />
            <button onClick={async ()=>{ const hits = await api.edu(token, eduQ); setEduHits(hits) }}>搜索</button>
          </div>
          {eduHits.length>0 && <ul>{eduHits.map(x=> <li key={x.id}>{x.a}</li>)}</ul>}

          <div style={{ marginTop: 16 }}>
            <h3>本地助手</h3>
            <div style={{ display: 'flex', gap: 8 }}>
              <input placeholder="问：今天练什么？/低血糖注意什么？" onKeyDown={(e)=>{ if (e.key==='Enter') assistantAsk((e.target as HTMLInputElement).value) }} />
              <button onClick={()=>assistantAsk('今天练什么')}>快捷：今日训练</button>
              <button onClick={()=>assistantAsk('低血糖注意什么')}>快捷：低血糖</button>
            </div>
            {assistantOut && <pre style={{ whiteSpace: 'pre-wrap', marginTop: 8 }}>{assistantOut}</pre>}
          </div>
        </>
      )}
    </div>
  )
}

export default App
