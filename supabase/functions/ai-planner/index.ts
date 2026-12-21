import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const auth = req.headers.get('Authorization') ?? '';
  const db = createClient(Deno.env.get('SUPABASE_URL')!, req.headers.get('apikey')!, { global: { headers: { Authorization: auth } } });
  const { data: { user } } = await db.auth.getUser(auth.replace('Bearer ', ''));
  if (!user) return reply({ error: 'Please sign in again.' }, 401);
  const since = new Date(Date.now() - 864e5).toISOString();
  const { count } = await db.from('events').select('*', { count: 'exact', head: true }).eq('name', 'ai_plan').gte('created_at', since);
  if ((count ?? 0) >= 10) return reply({ error: 'Daily limit of 10 AI plans reached.' }, 429);
  const { error } = await db.from('events').insert({ name: 'ai_plan' });
  if (error) return reply({ error: 'Could not record usage.' }, 500);
  const input = JSON.stringify(await req.json()).slice(0, 4000);
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 1500,
      system: 'You plan a founder\'s next work block. From the JSON, pick at most 3 tasks that fit freeMinutes, weighing deadline, impact, goal and energy. Leave buffer. Reply with plain lines only, no markdown: "0-45 min: task (short reason)".',
      messages: [{ role: 'user', content: input }] }),
  });
  if (!res.ok) return reply({ error: 'AI service failed. Check the API key and credit.' }, 502);
  const data = await res.json();
  const text = data.content.filter((c: { type: string }) => c.type === 'text').map((c: { text: string }) => c.text).join('');
  return reply({ plan: text.split('\n').filter(Boolean) });
});
