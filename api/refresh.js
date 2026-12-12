// Refresh button endpoint. Needs AA_API_KEY set as a Vercel environment variable.
// The response is cached at Vercel's edge for 2 hours, so clicks cannot burn the free API quota
// (free tier: 100 requests/day; one pull is about 4 requests).
import { fetchPages, buildData } from '../lib/aa.mjs';

export default async function handler(req, res) {
  const key = process.env.AA_API_KEY;
  if (!key) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ error: 'AA_API_KEY is not set on Vercel' });
  }
  try {
    const data = buildData(await fetchPages(key));
    res.setHeader('Cache-Control', 'public, s-maxage=7200, stale-while-revalidate=3600');
    return res.status(200).json(data);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).json({ error: String(e.message || e) });
  }
}
