import { supabase } from './supabase';
import { useStore } from '../store';
const snapshot = () => { const { set, ...data } = useStore.getState(); void set; return data; };
// Loads this user's saved data from Supabase, then saves every change back (debounced). Returns a stop function.
export async function startSync(uid: string): Promise<() => void> {
  const { data, error } = await supabase!.from('user_data').select('data').eq('user_id', uid).maybeSingle();
  if (error) { console.error('Cloud load failed, running without cloud save', error.message); return () => {}; }
  if (data?.data) useStore.setState(data.data);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const save = () => { timer = undefined; return supabase!.from('user_data').upsert({ user_id: uid, data: snapshot(), updated_at: new Date().toISOString() }); };
  if (!data) await save();
  const unsub = useStore.subscribe(() => { clearTimeout(timer); timer = setTimeout(save, 1500); });
  const onHide = () => { if (document.visibilityState === 'hidden' && timer) { clearTimeout(timer); save(); } };
  document.addEventListener('visibilitychange', onHide);
  return () => { unsub(); document.removeEventListener('visibilitychange', onHide); if (timer) { clearTimeout(timer); save(); } };
}