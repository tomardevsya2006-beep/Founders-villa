import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { Member, Prefs, useStore } from '../../store';
const SIZES = ['Just me','2–10','11–50','51–200','200+'];
const TITLES = ['Tell us about your company','Who works with you?','When do you do your best deep work?','When do you want to work out?','Which hours belong to family, no exceptions?','What is your one goal for today?'];
export default function Onboarding({ close }: { close: () => void }) {
  const s = useStore();
  const [c,setC] = useState(s.company), [t,setT] = useState<Member[]>(s.team), [p,setP] = useState<Prefs>(s.prefs);
  const [i,setI] = useState(0), [n,setN] = useState(''), [r,setR] = useState('');
  const addMember = () => { const x = n.trim(); if (!x || ['me','unassigned'].includes(x.toLowerCase()) || t.some(m => m.name.toLowerCase()===x.toLowerCase())) return; setT([...t,{ id:Date.now(), name:x, role:r.trim() }]); setN(''); setR(''); };
  const finish = (save: boolean) => { if (save) {
      const gone = s.team.filter(m => !t.some(y => y.name===m.name)).map(m => m.name);
      s.set({ company:c, team:t, prefs:p, onboarded:true, tasks:s.tasks.map(k => gone.includes(k.who) ? { ...k, who:'Unassigned' } : k) });
    } else s.set({ onboarded:true }); close(); };
  const key = (['deep','workout','family'] as const)[i-2];
  return <div className="fixed inset-0 z-10 grid place-items-center overflow-auto bg-black/80 p-4">
    <motion.div key={i} initial={{ x:30, opacity:0 }} animate={{ x:0, opacity:1 }} className="card w-full max-w-md space-y-4">
      <p className="mono text-xs text-zinc-400">Step {i+1} of 6</p><h2 className="text-xl font-bold">{TITLES[i]}</h2>
      {i===0 && <><input className="field w-full" placeholder="Company name" value={c.name} onChange={e => setC({ ...c, name:e.target.value })}/>
        <input className="field w-full" placeholder="What work does your company do?" value={c.industry} onChange={e => setC({ ...c, industry:e.target.value })}/>
        <div className="flex flex-wrap gap-2">{SIZES.map(x => <button key={x} className={`btn ${c.size===x?'bg-deep':''}`} onClick={() => setC({ ...c, size:x })}>{x}</button>)}</div></>}
      {i===1 && <><div className="flex gap-2"><input className="field flex-1" placeholder="Employee name" value={n} onChange={e => setN(e.target.value)} onKeyDown={e => e.key==='Enter' && addMember()}/>
        <input className="field flex-1" placeholder="Role" value={r} onChange={e => setR(e.target.value)}/><button className="btn" onClick={addMember}>Add</button></div>
        {t.map(m => <div key={m.id} className="flex justify-between rounded-lg bg-white/5 px-3 py-1.5 text-sm"><span>{m.name} {m.role && `(${m.role})`}</span>
          <button aria-label={`Remove ${m.name}`} onClick={() => setT(t.filter(y => y.id!==m.id))}><Trash2 size={15}/></button></div>)}
        <p className="text-xs text-zinc-400">You can add or remove people later on the Team page.</p></>}
      {key && <div className="flex gap-3">{[0,1].map(k => <input key={k} type="time" aria-label={k?'End':'Start'} className="field flex-1" value={p[key][k]}
        onChange={e => { if (!e.target.value) return; const v: [string,string] = [...p[key]]; v[k] = e.target.value; setP({ ...p, [key]:v }); }}/>)}</div>}
      {i===5 && <input className="field w-full" value={p.goal} onChange={e => setP({ ...p, goal:e.target.value })}/>}
      <div className="flex justify-between"><button className="btn" onClick={() => i ? setI(i-1) : finish(false)}>{i?'Back':'Skip setup'}</button>
        <button className="btn bg-deep" onClick={() => i<5 ? setI(i+1) : finish(true)}>{i<5?'Next':'Build my workspace'}</button></div>
    </motion.div></div>;
}
