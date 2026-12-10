// Runs once a day (Vercel Cron, see vercel.json) so Supabase's free plan never pauses
// the database for inactivity (it pauses after about 7 quiet days).
export default async function handler(req, res) {
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) return res.status(500).json({ ok: false, error: 'Supabase env vars missing' });
  try {
    // A real database query (row-level security returns nothing to this key, but the query still runs).
    const r = await fetch(`${url}/rest/v1/restaurants?select=id&limit=1`, {
      headers: { apikey: key, authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15000),
    });
    return res.status(r.ok ? 200 : 502).json({ ok: r.ok, status: r.status, at: new Date().toISOString() });
  } catch (e) {
    return res.status(502).json({ ok: false, error: String(e?.message || e) });
  }
}
