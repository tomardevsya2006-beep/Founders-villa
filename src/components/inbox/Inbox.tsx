import { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { Msg, useStore } from '../../store';
import { current } from '../timeline/Timeline';
const rate = (t: string): Msg['p'] => /urgent|asap|payment|investor|blocked|deadline|approve|outage|down|today/i.test(t) ? 'P0' : /review|update|meeting|reply|sync|feedback|\bpr\b/i.test(t) ? 'P1' : 'Noise';
const LIVE = [['Investor','Can we get the metrics deck today?'],['Arjun','PR ready for review'],['Newsletter','Top 10 growth hacks'],['Client','Payment page is blocked, urgent'],['Team','Weekly update posted'],['Cold email','Quick call about SEO?']];
const ORDER = { P0:0, P1:1, Noise:2 };
const notify = (m: Msg) => { if (m.p==='P0' && typeof Notification!=='undefined' && Notification.permission==='granted') try { new Notification(`Critical: ${m.from}`, { body:m.text }); } catch { /* ignore */ } };
export default function Inbox({ now }: { now: Date }) {
  const { shield, inbox, prefs, set } = useStore();
  const [perm,setPerm] = useState<string>(typeof Notification==='undefined' ? 'unsupported' : Notification.permission);
  const [f,setF] = useState({ from:'', text:'' }), i = useRef(0);
  const push = (from: string, text: string) => { const m: Msg = { id:Date.now()+Math.random(), p:rate(text), from, text, at:Date.now() }; set({ inbox:[m,...useStore.getState().inbox].slice(0,60) }); notify(m); };
  useEffect(() => { const t = setInterval(() => { const [a,b] = LIVE[i.current++ % LIVE.length]; push(a,b); },30000); return () => clearInterval(t); },[]);
  const muting = shield && ['deep','family'].includes(current(now,prefs).mode);
  const sorted = [...inbox].sort((a,b) => ORDER[a.p]-ORDER[b.p] || b.at-a.at);
  const shown = sorted.filter(m => !muting || m.p==='P0');
  return <section className="card space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-lg font-bold">Signal inbox</h3>
      <div className="flex gap-2">{perm==='default' && <button className="btn bg-deep" onClick={() => Notification.requestPermission().then(setPerm)}><Bell size={14} className="mr-1 inline"/>Allow alerts</button>}
        <button role="switch" aria-checked={shield} className={`btn ${shield?'bg-deep':''}`} onClick={() => set({ shield:!shield })}>Focus shield {shield?'on':'off'}</button></div></div>
    <p className="text-xs text-zinc-400">{perm==='granted' ? 'Alerts on: critical (P0) messages pop up as notifications.' : perm==='denied' ? 'Alerts are blocked. Allow notifications for this site in your browser settings.' : perm==='unsupported' ? 'This browser does not support notifications.' : 'Allow alerts to get a pop-up for critical messages.'} Websites cannot read other apps’ notifications, so paste messages below. Gmail and Slack connections can come later. New demo messages arrive every 30 seconds.</p>
    {muting && <p className="text-xs text-deep">{sorted.length-shown.length} pings blocked right now</p>}
    <div className="flex flex-wrap gap-2"><input className="field w-32" placeholder="From" value={f.from} onChange={e => setF({ ...f, from:e.target.value })}/>
      <input className="field flex-1" placeholder="Paste a message to sort it" value={f.text} onChange={e => setF({ ...f, text:e.target.value })} onKeyDown={e => { if (e.key==='Enter' && f.text.trim()) { push(f.from.trim()||'Unknown',f.text.trim()); setF({ from:'', text:'' }); } }}/>
      <button className="btn" onClick={() => { if (f.text.trim()) { push(f.from.trim()||'Unknown',f.text.trim()); setF({ from:'', text:'' }); } }}>Sort it</button></div>
    {!shown.length && <p className="text-sm text-zinc-400">Nothing to show.</p>}
    {shown.map(m => <div key={m.id} className={`border-l-2 pl-3 ${m.p==='P0'?'border-urgent':m.p==='P1'?'border-deep':'border-zinc-600'}`}>
      <p className="text-xs text-zinc-400">{m.p==='P0'?'P0 Critical':m.p==='P1'?'P1 Batched':'Noise'}, {m.from}, {new Date(m.at).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}</p><p className="text-sm">{m.text}</p></div>)}
    <button className="btn w-full" onClick={() => set({ inbox:inbox.filter(m => m.p!=='Noise') })}>Archive all noise</button>
  </section>;
}