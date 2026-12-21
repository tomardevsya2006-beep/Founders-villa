import { useState } from 'react';
import { supabase } from '../../lib/supabase';
export default function Auth() {
  const [email,setEmail] = useState(''), [password,setPassword] = useState('');
  const [isNew,setNew] = useState(true), [msg,setMsg] = useState(''), [busy,setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setMsg('');
    const { data, error } = isNew ? await supabase!.auth.signUp({email,password,options:{emailRedirectTo:location.origin}}) : await supabase!.auth.signInWithPassword({email,password});
    setBusy(false);
    if (error) setMsg(error.message); else if (!data.session) setMsg('Check your email to confirm your account.');
  };
  return <main className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 p-6 md:grid-cols-2">
    <h1 className="min-w-0 break-words text-5xl font-extrabold leading-none tracking-tighter text-ink sm:text-6xl lg:text-7xl xl:text-8xl">Founders<span className="script block">villa</span></h1>
    <form onSubmit={submit} className="card min-w-0 space-y-3">
      <h2 className="text-xl font-bold">{isNew?'Create your account':'Welcome back'}</h2>
      <input className="field w-full" type="email" required placeholder="Email" value={email} onChange={e => setEmail(e.target.value)}/>
      <input className="field w-full" type="password" required minLength={8} placeholder="Password (8+ characters)" value={password} onChange={e => setPassword(e.target.value)}/>
      <button className="btn w-full bg-deep font-bold" disabled={busy}>{busy?'Please wait':isNew?'Sign up':'Sign in'}</button>
      {msg && <p role="alert" className="text-sm text-family">{msg}</p>}
      <button type="button" className="text-sm underline" onClick={() => setNew(!isNew)}>{isNew?'I already have an account':'Create a new account'}</button>
      <p className="text-xs text-zinc-400">We record your email, app opens and AI plan use.</p>
    </form>
  </main>;
}