import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';
import { Prefs, useStore } from '../../store';
const toMin = (t: string) => +t.slice(0,2)*60 + +t.slice(3);
const inside = (m: number, [a,b]: [string,string]) => toMin(a) <= toMin(b) ? m >= toMin(a) && m < toMin(b) : m >= toMin(a) || m < toMin(b);
export const MODES = { deep:['Deep work','#f6d400'], workout:['Workout','#9ff27a'], family:['Family time','#ff9a3c'], sleep:['Sleep','#334155'], open:['Open work','#52525b'] } as const;
export const modeAt = (m: number, p: Prefs): keyof typeof MODES =>
  inside(m,p.family) ? 'family' : inside(m,p.workout) ? 'workout' : inside(m,p.deep) ? 'deep' : inside(m,['23:00','07:00']) ? 'sleep' : 'open';
export function current(now: Date, p: Prefs) {
  const m = now.getHours()*60 + now.getMinutes(), mode = modeAt(m,p);
  let left = 1; while (left < 1440 && modeAt((m+left)%1440,p) === mode) left++;
  return { m, mode, left, next: modeAt((m+left)%1440,p) };
}
export default function Timeline({ now }: { now: Date }) {
  const p = useStore(s => s.prefs);
  const { m, mode, left, next } = current(now,p);
  const [name,color] = MODES[mode];
  const secs = left*60 - now.getSeconds();
  const clock = [secs/3600, (secs%3600)/60, secs%60].map(n => String(Math.floor(n)).padStart(2,'0')).join(':');
  const segs: { k: keyof typeof MODES; n: number; from: number }[] = [];
  for (let i=0;i<1440;i++) { const k = modeAt(i,p), l = segs[segs.length-1]; l?.k === k ? l.n++ : segs.push({k,n:1,from:i}); }
  const hm = (x: number) => `${String(Math.floor(x/60)).padStart(2,'0')}:${String(x%60).padStart(2,'0')}`;
  return <section className="card" style={{ borderColor: color }}>
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h2 className="text-3xl font-bold" style={{color}}>{name}</h2>
        <p className="text-zinc-400">Next: {MODES[next][0]}. Today’s goal: {p.goal}</p></div>
      <div className="mono text-4xl md:text-6xl">{clock}</div>
    </div>
    <div className="relative mt-5 flex h-10 overflow-hidden rounded-lg">
      {segs.map(s => <div key={s.from} title={`${MODES[s.k][0]} from ${hm(s.from)}`} style={{ width:`${s.n/14.4}%`, background:MODES[s.k][1], opacity: m>=s.from && m<s.from+s.n ? 1 : .45 }}/>)}
      <motion.div className="absolute inset-y-0 w-0.5 bg-white" style={{left:`${m/14.4}%`}} animate={{opacity:[1,.3,1]}} transition={{repeat:Infinity,duration:2}}/>
    </div>
    <div className="mt-3 flex flex-wrap gap-4 text-sm text-zinc-400">
      {(['deep','workout','family'] as const).map(k => <span key={k} className="flex items-center gap-1.5"><Lock size={13} color={MODES[k][1]}/>{MODES[k][0]} {p[k][0]}–{p[k][1]}</span>)}
    </div>
  </section>;
}
