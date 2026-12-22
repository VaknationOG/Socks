import Anthropic from '@anthropic-ai/sdk';
import { DurableObject } from 'cloudflare:workers';
import PROMPT from './prompt.gen.js';

// Підбір зачіски й одягу з фото. Вимкнено, доки в Cloudflare немає секрету ANTHROPIC_API_KEY.
// Фото лише пересилаємо до Claude: не зберігаємо і не пишемо в журнал.
const MODEL = 'claude-opus-5-6', MAX_PHOTO = 1_500_000, INIT_AGE = 24 * 3600;

// GET: чи ввімкнено і скільки спроб лишилось. POST з JPEG: підібрати образ.
export async function photo(request, env, botToken) {
  if (request.method !== 'GET' && request.method !== 'POST') return reply(405, { error: 'method' });
  const key = env.ANTHROPIC_API_KEY?.trim();
  if (!key || !botToken) return request.method === 'GET' ? reply(200, { on: false }) : reply(404, { error: 'off' });
  const player = await whoIs(request.headers.get('X-Init-Data') ?? '', botToken);
  if (!player) return request.method === 'GET' ? reply(200, { on: false }) : reply(403, { error: 'player' });

  const quota = env.QUOTA.getByName('photos'), limits = [Number(env.PHOTOS_PER_PLAYER), Number(env.PHOTOS_PER_DAY)];
  if (request.method === 'GET') return reply(200, { on: true, ...await quota.left(player, ...limits) });

  if (Number(request.headers.get('Content-Length')) > MAX_PHOTO) return reply(413, { error: 'size' });
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_PHOTO) return reply(413, { error: 'size' });
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return reply(415, { error: 'jpeg' });
  // спробу списуємо до запиту, щоб одночасні запити не обійшли ліміт
  if (!await quota.take(player, ...limits)) return reply(429, { error: 'limit' });

  try {
    const client = new Anthropic({ apiKey: key, baseURL: env.ANTHROPIC_API, timeout: 60_000, maxRetries: 1 });
    const answer = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 6000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      messages: [{ role: 'user', content: [
        { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: base64(bytes) } },
        { type: 'text', text: PROMPT },
      ] }],
    });
    const text = answer.content.filter(b => b.type === 'text').map(b => b.text).join('');
    const look = answer.stop_reason === 'end_turn' ? parse(text) : null;
    if (!look) {
      console.error('photo: немає відповіді', answer.stop_reason);
      return reply(502, { error: 'answer' });
    }
    return reply(200, look);
  } catch (e) {
    if (!(e instanceof Anthropic.APIError)) throw e;
    // запит відхилено до відповіді, він нічого не коштував: повертаємо спробу
    if (e.status) await quota.giveBack(player);
    console.error('photo: Claude API', e.status, e.type);
    return reply(502, { error: 'claude' });
  }
}

const reply = (status, body) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

function parse(text) {
  try {
    const o = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    return o && typeof o === 'object' && !Array.isArray(o) ? o : null;
  } catch { return null; }
}

function base64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

// Telegram підписує дані гравця токеном бота, тож підробити чужий чи вигаданий id не вийде
async function whoIs(initData, botToken) {
  const data = new URLSearchParams(initData), hash = data.get('hash') ?? '';
  if (!/^[0-9a-f]{64}$/.test(hash)) return null;
  data.delete('hash');
  const text = [...data].map(([k, v]) => `${k}=${v}`).sort().join('\n');
  const hmac = async (key, usage) => crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, [usage]);
  const enc = new TextEncoder();
  const secret = await crypto.subtle.sign('HMAC', await hmac(enc.encode('WebAppData'), 'sign'), enc.encode(botToken));
  const mac = Uint8Array.from(hash.match(/../g), h => parseInt(h, 16));
  if (!await crypto.subtle.verify('HMAC', await hmac(secret, 'verify'), mac, enc.encode(text))) return null;
  if (!(Date.now() / 1000 - Number(data.get('auth_date')) < INIT_AGE)) return null;
  try { return String(JSON.parse(data.get('user')).id); } catch { return null; }
}

// Лічильник спроб: на гравця за весь час, на всіх разом за добу (за UTC).
export class Quota extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS used (day TEXT, player TEXT, n INTEGER, PRIMARY KEY (day, player))');
  }

  today() { return new Date().toISOString().slice(0, 10); }

  // mine: скільки лишилось гравцеві назавжди, today: скільки лишилось усім на сьогодні
  left(player, perPlayer, perDay) {
    const r = this.sql.exec('SELECT COALESCE(SUM(CASE WHEN day = ? THEN n END), 0) AS today, COALESCE(SUM(CASE WHEN player = ? THEN n END), 0) AS mine FROM used', this.today(), player).one();
    return { mine: Math.max(0, perPlayer - r.mine), today: Math.max(0, perDay - r.today) };
  }

  take(player, perPlayer, perDay) {
    const { mine, today } = this.left(player, perPlayer, perDay);
    if (!mine || !today) return false;
    this.sql.exec('INSERT INTO used VALUES (?, ?, 1) ON CONFLICT DO UPDATE SET n = n + 1', this.today(), player);
    return true;
  }

  giveBack(player) {
    this.sql.exec('UPDATE used SET n = n - 1 WHERE day = ? AND player = ? AND n > 0', this.today(), player);
  }
}
