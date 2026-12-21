import { ReactNode, useEffect, useState } from 'react';
import { HashRouter, Link, NavLink, Route, Routes } from 'react-router-dom';
import { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { startSync } from './lib/sync';
import { day, useStore } from './store';
import Team from './components/team/Team';
import Auth from './components/auth/Auth';
import Admin from './components/admin/Admin';
import Onboarding from './components/onboarding/Onboarding';
import Timeline from './components/timeline/Timeline';
import Work from './components/work/Work';
import Inbox from './components/inbox/Inbox';
import Fitness from './components/fitness/Fitness';
const PAGES = [['/','Home','Your day at a glance.'],['/work','Work','Tasks, delegation and your AI planner.'],['/inbox','Inbox','Only the messages that matter, live.'],['/fitness','Fitness','Steps, water, gym and energy.'],['/team','Team','Add or remove the people you assign work to.']] as const;
function Home({ now }: { now: Date }) {
  const { tasks, team, steps, water } = useStore(), d = day();
  const cards = [['Open tasks',tasks.filter(t => t.status!=='Done').length,'/work'],['Team members',team.length,'/team'],['Steps today',steps[d] ?? 0,'/fitness'],['Water today',`${water[d] ?? 0} ml`,'/fitness']];
  return <div className="space-y-4"><Admin/><Timeline now={now}/><div className="grid grid-cols-2 gap-4 md:grid-cols-4">
    {cards.map(([l,v,to]) => <Link key={l} to={to as string} className="card hover:border-deep"><p className="mono text-3xl text-deep">{v}</p><p className="text-sm text-zinc-400">{l}</p></Link>)}</div></div>;
}
const Page = ({ i, children }: { i: number; children: ReactNode }) => <><h2 className="text-3xl font-extrabold tracking-tight text-ink">{PAGES[i][1]}</h2><p className="mb-4 text-ink/70">{PAGES[i][2]}</p>{children}</>;
function Dashboard() {
  const { onboarded, company } = useStore();
  const [now,setNow] = useState(new Date()), [edit,setEdit] = useState(false);
  useEffect(() => { supabase?.from('events').insert({ name:'open' }).then(); const t = setInterval(() => setNow(new Date()),1000); return () => clearInterval(t); },[]);
  return <HashRouter><main className="mx-auto max-w-6xl p-4">
    <header className="mb-4 flex flex-wrap items-center justify-between gap-2 text-ink">
      <div className="flex flex-wrap items-center gap-3"><h1 className="text-4xl font-extrabold tracking-tighter">Founders <span className="script">villa</span></h1>
        {company.name.trim() && <span className="max-w-[16rem] truncate rounded-full bg-ink px-4 py-1.5 text-sm font-semibold text-deep">{company.name.trim().replace(/\s+/g,' ')}</span>}</div>
      <div className="flex gap-2 text-white"><button className="btn bg-ink hover:bg-black" onClick={() => setEdit(true)}>Company setup</button>
        {supabase ? <button className="btn bg-ink hover:bg-black" onClick={() => supabase!.auth.signOut()}>Sign out</button> : <span className="btn bg-ink">Demo mode</span>}</div></header>
    <nav className="mb-6 flex flex-wrap gap-2">{PAGES.map(([to,l]) => <NavLink key={to} to={to} end className={({ isActive }) => `rounded-full px-4 py-1.5 text-sm font-semibold ${isActive?'bg-ink text-deep':'bg-ink/10 text-ink hover:bg-ink/20'}`}>{l}</NavLink>)}</nav>
    <Routes><Route path="/" element={<Page i={0}><Home now={now}/></Page>}/><Route path="/work" element={<Page i={1}><Work now={now}/></Page>}/>
      <Route path="/inbox" element={<Page i={2}><Inbox now={now}/></Page>}/><Route path="/fitness" element={<Page i={3}><Fitness/></Page>}/><Route path="/team" element={<Page i={4}><Team/></Page>}/></Routes>
    {(!onboarded || edit) && <Onboarding close={() => setEdit(false)}/>}
  </main></HashRouter>;
}
export default function App() {
  const [session,setSession] = useState<Session|null>(null), [ready,setReady] = useState('');
  useEffect(() => { const sub = supabase?.auth.onAuthStateChange((_,s) => setSession(s)); return () => sub?.data.subscription.unsubscribe(); },[]);
  const uid = session?.user.id;
  useEffect(() => { if (!uid) { setReady(''); return; }
    let stop = () => {}, dead = false;
    const name = `founders-villa-v4-${uid}`;
    useStore.persist.setOptions({ name });
    if (localStorage.getItem(name)) useStore.persist.rehydrate(); else useStore.setState(useStore.getInitialState(), true);
    startSync(uid).then(s => { if (dead) s(); else { stop = s; setReady(uid); } });
    return () => { dead = true; stop(); }; },[uid]);
  if (!supabase) return <Dashboard/>;
  if (!uid) return <Auth/>;
  return ready === uid ? <Dashboard key={uid}/> : null;
}