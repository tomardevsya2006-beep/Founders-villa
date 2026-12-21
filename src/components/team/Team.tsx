import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useStore } from '../../store';
export default function Team() {
  const { team, tasks, set } = useStore();
  const [name,setName] = useState(''), [role,setRole] = useState(''), [err,setErr] = useState('');
  const add = () => { const n = name.trim();
    if (!n) return; if (['me','unassigned'].includes(n.toLowerCase()) || team.some(m => m.name.toLowerCase()===n.toLowerCase())) return setErr('That name is already used.');
    set({ team:[...team,{ id:Date.now(), name:n, role:role.trim() }] }); setName(''); setRole(''); setErr(''); };
  const remove = (n: string) => set({ team:team.filter(m => m.name!==n), tasks:tasks.map(t => t.who===n ? { ...t, who:'Unassigned' } : t) });
  return <section className="card space-y-3">
    <div className="flex flex-wrap gap-2"><input className="field flex-1" placeholder="Employee name" value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key==='Enter' && add()}/>
      <input className="field flex-1" placeholder="Role (optional)" value={role} onChange={e => setRole(e.target.value)}/><button className="btn bg-deep" onClick={add}>Add member</button></div>
    {err && <p role="alert" className="text-sm text-family">{err}</p>}
    {!team.length && <p className="text-sm text-zinc-400">No team members yet. Add your employees to assign tasks to them.</p>}
    {team.map(m => <div key={m.id} className="flex items-center gap-3 rounded-xl bg-white/5 p-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-deep font-bold text-black">{m.name[0].toUpperCase()}</span>
      <div className="flex-1"><p>{m.name}</p><p className="text-xs text-zinc-400">{m.role || 'Team member'}, {tasks.filter(t => t.who===m.name && t.status!=='Done').length} open tasks</p></div>
      <button aria-label={`Remove ${m.name}`} onClick={() => remove(m.name)}><Trash2 size={16}/></button></div>)}
  </section>;
}
