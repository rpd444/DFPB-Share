import { readFeed, supportsFeed } from '../../lib/thermostat/providers.mjs';

export const config = {
  maxDuration: 60,
};

function reply(res, body, status = 200) {
  res.setHeader('Cache-Control', 'private, no-store');
  return res.status(status).json(body);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return reply(res, { error: 'Method not allowed.' }, 405);
  }

  const rawSource = req.query?.source;
  const source = Array.isArray(rawSource) ? rawSource[0] : rawSource;
  if (!source || !supportsFeed(source)) {
    return reply(res, { error: 'Unknown provider.' }, 404);
  }

  const host = req.headers.host || '';
  const scheme = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ? 'http' : 'https';
  const contentType = String(req.headers['content-type'] || '').split(';')[0].trim();
  if (
    req.headers.origin !== `${scheme}://${host}` ||
    req.headers['x-thermostat'] !== '1' ||
    contentType !== 'application/json'
  ) {
    return reply(res, { error: 'Use the Thermostat on DFPB Share.' }, 403);
  }

  let input = req.body;
  if (typeof input === 'string') {
    try {
      input = JSON.parse(input);
    } catch {
      input = null;
    }
  }

  if (
    !input ||
    typeof input !== 'object' ||
    !['check', 'refresh'].includes(input.action) ||
    Object.keys(input).length !== 1
  ) {
    return reply(res, { error: 'Invalid request.' }, 400);
  }

  const result = await readFeed(source, input.action === 'refresh');
  return reply(res, result, 200);
}
