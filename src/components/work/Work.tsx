import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { Task, useStore } from '../../store';
import { supabase } from '../../lib/supabase';
import { current } from '../timeline/Timeline';
const hours = (t: Task) => (+new Date(t.due) - Date.now())/36e5;
const score = (t: Task) => t.impact*10 + Math.max(0, 72-hours(t));
export default function Work({ now }: { now: Date }) {
  const { tasks, prefs, team, set } = useStore();
  const owners = ['Me',...team.map(m => m.name),'Unassigned'];
  const [f,setF] = useState({title:'',who:'Me',hrs:24,impact:3,mins:30});
  const [plan,setPlan] = useState<string[]>([]);
  const sorted = [...tasks].sort((a,b) => +(a.status==='Done') - +(b.status==='Done') || score(b)-score(a));
  const update = (id: number, x: Partial<Task>) => set({tasks: tasks.map(t => t.id===id ? {...t,...x} : t)});
  const add = () => { if (!f.title.trim()) return; const {hrs,...rest} = f;
    set({tasks:[...tasks,{...rest,id:Date.now(),due:new Date(Date.now()+hrs*36e5).toISOString(),status:'Assigned'}]}); setF({...f,title:''}); };
  const [busy,setBusy] = useState(false);
  const makePlan = async () => {
    const c = current(now,prefs);
    if (c.mode!=='deep' && c.mode!=='open') return setPlan([`You’re in ${c.mode} time. Plan again in your next work block.`]);
    if (!supabase) return setPlan(['Demo mode: connect Supabase to use the AI planner.']);
    setBusy(true);
    const mine = sorted.filter(t => t.who==='Me' && t.status!=='Done').slice(0,12).map(t => ({title:t.title,hoursLeft:Math.round(hours(t)),impact:t.impact,mins:t.mins}));
    const { data, error } = await supabase!.functions.invoke('ai-planner',{body:{freeMinutes:Math.min(180,c.left),goal:prefs.goal,energy:useStore.getState().energy,tasks:mine}});
    const why = error && await error.context?.json?.().catch(() => null);
    setPlan(error ? [why?.error ?? 'Could not reach the AI planner.'] : data.plan);
    setBusy(false);
  };
  return <section className="card space-y-3">
    <div className="flex justify-between"><h3 className="text-lg font-bold">Work and delegation</h3><button className="btn bg-deep" disabled={busy} onClick={makePlan}>{busy?'Planning…':'Plan my next 3 hours'}</button></div>
    {plan.map(l => <p key={l} className="mono text-sm text-deep">{l}</p>)}
    <div className="flex flex-wrap gap-2">
      <input className="field flex-1" placeholder="New task" value={f.title} onChange={e => setF({...f,title:e.target.value})} onKeyDown={e => e.key==='Enter' && add()}/>
      <select aria-label="Owner" className="field" value={f.who} onChange={e => setF({...f,who:e.target.value})}>{owners.map(x => <option key={x}>{x}</option>)}</select>
      <select aria-label="Due" className="field" value={f.hrs} onChange={e => setF({...f,hrs:+e.target.value})}>{[4,24,72].map(h => <option key={h} value={h}>Due in {h}h</option>)}</select>
      <select aria-label="Impact" className="field" value={f.impact} onChange={e => setF({...f,impact:+e.target.value})}>{[1,2,3,4,5].map(n => <option key={n} value={n}>Impact {n}</option>)}</select>
      <button className="btn" onClick={add}>Add task</button>
    </div>
    {!tasks.length && <p className="text-sm text-zinc-400">No tasks yet. Add your first one above.</p>}
    {sorted.map(t => <motion.div layout key={t.id} className={`flex flex-wrap items-center gap-2 rounded-xl bg-white/5 p-3 ${t.status==='Done'?'opacity-50':''}`}>
      <span className="grid h-7 w-7 place-items-center rounded-full bg-deep/30 text-xs">{t.who[0]}</span>
      <div className="flex-1"><p>{t.title}</p><p className="text-xs text-zinc-400">Assigned to {t.who}, {t.mins} min, impact {t.impact}</p></div>
      {t.status!=='Done' && hours(t)<24 && <span className="rounded bg-urgent/20 px-2 text-xs text-urgent shadow-[0_0_12px_#ff4b3a]">{hours(t)<0?'Overdue':`${Math.ceil(hours(t))}h left`}</span>}
      <select aria-label="Status" className="field" value={t.status} onChange={e => update(t.id,{status:e.target.value as Task['status']})}>{[['Assigned','To do'],['In Progress','In progress'],['Done','Done']].map(([v,l]) => <option key={v} value={v}>{l}</option>)}</select>
      <button aria-label={`Delete ${t.title}`} onClick={() => set({ tasks:tasks.filter(x => x.id!==t.id) })}><Trash2 size={16}/></button>
    </motion.div>)}
  </section>;
}