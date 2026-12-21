import { useEffect, useState, ReactNode } from 'react';
import { Flame, Trash2 } from 'lucide-react';
import { day, useStore } from '../../store';
const SPLITS = ['Push','Pull','Legs','Upper','Full body','Cardio','Mobility'];
const Ring = ({ v, max, color, children }: { v: number; max: number; color: string; children: ReactNode }) => <div className="flex items-center gap-4">
  <svg viewBox="0 0 40 40" className="h-24 w-24 shrink-0 -rotate-90"><circle cx="20" cy="20" r="17" fill="none" stroke="#27272a" strokeWidth="4"/>
    <circle cx="20" cy="20" r="17" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" pathLength={100} strokeDasharray={`${Math.min(100,v/max*100)} 100`} style={{transition:'stroke-dasharray .8s cubic-bezier(.22,1,.36,1)'}}/></svg>
  <div className="space-y-1">{children}</div></div>;
export default function Fitness() {
  const { steps, target, workouts, energy, water, waterTarget, gym, split, set } = useStore();
  // Everything below is stored per date, so a new day starts at zero by itself. This checks for midnight.
  const [today,setToday] = useState(day());
  useEffect(() => { const t = setInterval(() => setToday(day()),20000); return () => clearInterval(t); },[]);
  const n = steps[today] ?? 0, w = water[today] ?? 0, done = workouts.includes(today), log = gym[today] ?? [];
  const [f,setF] = useState({ name:'', sets:3, reps:10, kg:20 });
  let streak = 0; for (let i = done?0:1; workouts.includes(day(i)); i++) streak++;
  const addEx = () => { if (!f.name.trim()) return; set({ gym:{ ...gym, [today]:[...log,{ ...f, id:Date.now() }] } }); setF({ ...f, name:'' }); };
  const num = (k: 'sets'|'reps'|'kg') => <input type="number" min={0} aria-label={k} className="field w-16" value={f[k]} onChange={e => setF({ ...f, [k]:+e.target.value })}/>;
  const addSteps = (x: number) => set({ steps:{ ...steps, [today]:Math.max(0,n+x) } });
  const addWater = (x: number) => set({ water:{ ...water, [today]:Math.max(0,w+x) } });
  return <div className="grid gap-4 md:grid-cols-2">
    <section className="card space-y-3"><h3 className="text-lg font-bold">Steps</h3><Ring v={n} max={target} color="#9ff27a"><p className="mono text-2xl">{n} steps</p>
      <label className="text-xs text-zinc-400">Daily target <input type="number" step={500} min={1000} className="field w-24" value={target} onChange={e => set({ target:+e.target.value||8000 })}/></label>
      <div className="flex gap-2"><button className="btn" onClick={() => addSteps(-1000)}>−1,000</button><button className="btn" onClick={() => addSteps(1000)}>+1,000</button></div></Ring></section>
    <section className="card space-y-3"><h3 className="text-lg font-bold">Water intake</h3><Ring v={w} max={waterTarget} color="#38bdf8"><p className="mono text-2xl">{w} ml</p>
      <label className="text-xs text-zinc-400">Daily target <input type="number" step={250} min={500} className="field w-24" value={waterTarget} onChange={e => set({ waterTarget:+e.target.value||3000 })}/> ml</label>
      <div className="flex gap-2"><button className="btn" onClick={() => addWater(-250)}>−250</button><button className="btn" onClick={() => addWater(250)}>+250</button><button className="btn" onClick={() => addWater(500)}>+500</button></div></Ring></section>
    <section className="card space-y-3 md:col-span-2"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-bold">Gym session</h3>
      <p className="flex items-center gap-1 text-family"><Flame size={16}/>{streak}-day streak</p></div>
      <div className="flex flex-wrap gap-2">{SPLITS.map(s => <button key={s} className={`btn ${split===s?'bg-deep':''}`} onClick={() => set({ split:s })}>{s}</button>)}</div>
      <div className="flex flex-wrap items-center gap-2"><input className="field flex-1" placeholder="Exercise (e.g. Bench press)" value={f.name} onChange={e => setF({ ...f, name:e.target.value })} onKeyDown={e => e.key==='Enter' && addEx()}/>
        {num('sets')}<span className="text-xs">sets</span>{num('reps')}<span className="text-xs">reps</span>{num('kg')}<span className="text-xs">kg</span><button className="btn" onClick={addEx}>Add</button></div>
      {log.map(x => <div key={x.id} className="flex items-center justify-between rounded-xl bg-white/5 p-2 text-sm"><span>{x.name}: {x.sets} × {x.reps} at {x.kg} kg</span>
        <button aria-label="Remove exercise" onClick={() => set({ gym:{ ...gym, [today]:log.filter(e => e.id!==x.id) } })}><Trash2 size={15}/></button></div>)}
      <p className="mono text-sm text-zinc-400">Total volume: {log.reduce((a,x) => a+x.sets*x.reps*x.kg,0)} kg</p>
      <button className={`btn ${done?'bg-fit text-black':''}`} onClick={() => set({ workouts: done ? workouts.filter(d => d!==today) : [...workouts,today] })}>{done?'Workout completed':'Mark workout complete'}</button></section>
    <section className="card space-y-2 md:col-span-2"><h3 className="font-bold">How’s your energy?</h3>
      <div className="flex flex-wrap gap-2">{['High focus','Steady','Low battery'].map(x => <button key={x} className={`btn ${energy===x?'bg-deep':''}`} onClick={() => set({ energy:x })}>{x}</button>)}</div>
      {energy==='Low battery' && <p className="text-sm text-family">Drink water and stretch for 5 minutes.</p>}</section>
  </div>;
}