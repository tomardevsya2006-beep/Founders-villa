import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
export default function Admin() {
  const [stats,setStats] = useState<Record<string,number>|null>(null);
  useEffect(() => { supabase?.rpc('admin_stats').then(r => setStats(r.data)); },[]);
  if (!stats) return null;
  return <section className="card mb-4"><h3 className="mb-3 font-bold">App usage (only you see this)</h3>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-5">{Object.entries(stats).map(([k,v]) => <div key={k}><p className="mono text-3xl text-deep">{v}</p><p className="text-xs text-zinc-400">{k}</p></div>)}</div></section>;
}
