import { DurableObject } from 'cloudflare:workers';
import { photo } from './photo.js';

export { Quota } from './photo.js';

const MAX_PLAYERS = 6, MAX_MESSAGE = 8192, STALE = 40000;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const room = url.pathname.match(/^\/room\/(sox-\d{4}|grp-[0-9a-f]{20}-[1-9])$/);
    if (room) {
      if (request.headers.get('Upgrade') !== 'websocket') return new Response('WebSocket only', { status: 426 });
      if (request.headers.get('Origin') !== url.origin) return new Response('Forbidden', { status: 403 });
      return env.ROOMS.getByName(room[1]).fetch(request);
    }
    const group = url.pathname.match(/^\/group\/([0-9a-f]{20})$/);
    if (group) return Response.json({ room: await groupRoom(env, group[1]) }, { headers: { 'cache-control': 'no-store' } });
    if (url.pathname.startsWith('/music/')) return music(request, env);
    if (url.pathname === '/tg' && request.method === 'POST') return webhook(request, env, url.origin);
    if (url.pathname === '/photo') return photo(request, env, token(env));
    if (url.pathname === '/setup') return setup(env, url.origin);
    return new Response('Not found', { status: 404 });
  },
};

// Safari на iPhone грає музику лише з сервера, що вміє віддавати файл частинами, а статика Cloudflare цього не вміє.
async function music(request, env) {
  const full = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers: request.headers }));
  const m = request.headers.get('Range')?.match(/^bytes=(\d*)-(\d*)$/);
  const headers = new Headers(full.headers);
  headers.set('Accept-Ranges', 'bytes');
  if (full.status !== 200 || request.method !== 'GET' || !m || (!m[1] && !m[2])) return new Response(full.body, { status: full.status, headers });
  const data = await full.arrayBuffer(), size = data.byteLength;
  const from = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const to = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  headers.delete('Content-Length');
  if (from > to) {
    headers.set('Content-Range', `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set('Content-Range', `bytes ${from}-${to}/${size}`);
  return new Response(data.slice(from, to + 1), { status: 206, headers });
}

// ---------- коло групи ----------
// У групи одне спільне коло. Коли воно повне, відкривається наступне, до 9.
// Новий гравець потрапляє туди, де вже грають і є місце.
async function groupRoom(env, key) {
  const name = i => `grp-${key}-${i}`, count = i => env.ROOMS.getByName(name(i)).count();
  const first = await count(1);
  if (first > 0 && first < MAX_PLAYERS) return name(1);
  const all = [first, ...await Promise.all([2, 3, 4, 5, 6, 7, 8, 9].map(count))];
  const open = all.map((n, i) => ({ n, i: i + 1 })).filter(r => r.n < MAX_PLAYERS).sort((a, b) => b.n - a.n || a.i - b.i);
  return name(open[0]?.i ?? 1);
}

// ---------- коло друзів ----------
// Сервер лише пересилає повідомлення. Стан кожного гравця живе в нього на телефоні:
// коли хтось заходить, решта надсилає йому свій стан. Тому кімната може засинати й нічого не губить.
export class Room extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    this.swept = 0;
  }

  players() {
    return this.ctx.getWebSockets().filter(ws => ws.readyState === WebSocket.OPEN && !ws.deserializeAttachment().gone);
  }

  count() {
    this.sweep();
    return this.players().length;
  }

  fetch(request) {
    this.sweep();
    const { 0: client, 1: server } = new WebSocketPair();
    const asked = new URL(request.url).searchParams.get('id');
    const back = /^[a-z0-9]{9}-[a-z0-9]{6}$/.test(asked ?? '') ? asked : null;
    // повернувся після обриву: старе з'єднання закриваємо тихо
    for (const ws of this.players()) if (back && ws.deserializeAttachment().id === back) this.drop(ws);
    const others = this.players();
    if (others.length >= MAX_PLAYERS) {
      server.accept();
      server.close(4001, 'full');
      return new Response(null, { status: 101, webSocket: client });
    }
    // id росте з часом: перший у колі лишається першим, і мапу з соксом задає він
    const id = back ?? `${Date.now().toString(36).padStart(9, '0')}-${crypto.randomUUID().slice(0, 6)}`;
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id, at: Date.now() });
    server.send(JSON.stringify({ t: 'hello', id, ids: others.map(ws => ws.deserializeAttachment().id) }));
    this.tell(others, { t: 'join', id });
    return new Response(null, { status: 101, webSocket: client });
  }

  webSocketMessage(ws, text) {
    const { id, gone } = ws.deserializeAttachment();
    if (gone) return;
    if (typeof text !== 'string' || text.length > MAX_MESSAGE) return ws.close(1009, 'too big');
    let m;
    try { m = JSON.parse(text); } catch { return; }
    if ((m?.t !== 'full' && m?.t !== 'patch') || typeof m.d !== 'object' || !m.d) return;
    this.tell(this.players().filter(o => o !== ws), { t: m.t, id, d: m.d });
    if (Date.now() - this.swept > 5000) this.sweep();
  }

  webSocketClose(ws) { this.gone(ws); }
  webSocketError(ws) { this.gone(ws); }

  gone(ws) {
    const { id, gone } = ws.deserializeAttachment();
    if (gone) return;
    this.drop(ws);
    this.tell(this.players(), { t: 'leave', id });
  }

  drop(ws) {
    ws.serializeAttachment({ ...ws.deserializeAttachment(), gone: true });
    try { ws.close(1000); } catch { /* уже закрите */ }
  }

  // телефон, що мовчить, вибуває: інакше в колі лишався б привид
  sweep() {
    this.swept = Date.now();
    for (const ws of this.players()) {
      const seen = this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? ws.deserializeAttachment().at;
      if (Date.now() - seen > STALE) this.gone(ws);
    }
  }

  tell(list, message) {
    const text = JSON.stringify(message);
    for (const ws of list) try { ws.send(text); } catch { /* закриється саме */ }
  }
}

// ---------- бот ----------
// Токен дістаємо з того, що вставили в секрет: зайві пробіли, лапки чи «BOT_TOKEN=» не заважають
const TOKEN = /\d{6,}:[A-Za-z0-9_-]{20,}/;
const clean = env => (env.BOT_TOKEN ?? '').normalize('NFKC').replace(/[\s\p{Cf}]/gu, '');
const token = env => clean(env).match(TOKEN)?.[0] ?? '';

// Що не так зі значенням секрету. Самого значення не показуємо: сторінка відкрита для всіх
function faults(env) {
  const v = clean(env), out = [], i = v.indexOf(':');
  if (/[^\x21-\x7e]/.test(v)) out.push('є літери не з англійської розкладки');
  if (i < 0) out.push('немає двокрапки, тобто це не весь токен');
  else {
    const digits = v.slice(0, i).match(/\d*$/)[0].length, tail = v.slice(i + 1).match(/^[A-Za-z0-9_-]*/)[0].length;
    if (digits < 6) out.push(`перед двокрапкою цифр: ${digits}, а має бути 8–10`);
    if (tail !== 35) out.push(`після двокрапки знаків: ${tail}, а має бути 35`);
  }
  return out;
}

const api = async (env, method, body = {}) => {
  const r = await fetch(`${env.TELEGRAM_API ?? 'https://api.telegram.org'}/bot${token(env)}/${method}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  });
  return r.json();
};

// Telegram додає цей рядок до кожного запиту, тож чужі запити на /tg відкидаємо
const hookSecret = async env => {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`socks-webhook:${token(env)}`));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
};

async function webhook(request, env, origin) {
  if (!token(env) || request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== await hookSecret(env)) {
    return new Response('Forbidden', { status: 403 });
  }
  const { message } = await request.json();
  // Код друзів із прев'ю: нічого не зберігаємо, лише повертаємо його кнопкою тому, хто надіслав
  const type = message?.chat?.type;
  const codes = type === 'private' ? message.text?.match(/\bsox1[\w-]{20,}/g) : null;
  if (codes) {
    const r = await api(env, 'sendMessage', {
      chat_id: message.chat.id,
      text: 'Твої друзі готові. Натисни кнопку, і вони з’являться в грі лише в тебе.',
      reply_markup: { inline_keyboard: codes.slice(0, 8).map((c, i) => [{ text: codes.length > 1 ? `Забрати друзів, частина ${i + 1}` : 'Забрати друзів у гру', web_app: { url: `${origin}/?f=${c}` } }]) },
    });
    if (!r.ok) await api(env, 'sendMessage', { chat_id: message.chat.id, text: 'Не вийшло перенести друзів. Перевір, чи код вставлено повністю, і надішли ще раз.' });
  } else if (type === 'private') await privateChat(env, origin, message);
  else if (type === 'group' || type === 'supergroup') await groupChat(env, message);
  return new Response('ok');
}

async function privateChat(env, origin, message) {
  // «/start g…» приходить із кнопки в групі, якщо в BotFather не ввімкнено Main Mini App
  const key = message.text?.match(/^\/start g([0-9a-f]{20})$/)?.[1];
  const rows = [[{ text: key ? 'Грати з групою' : 'Грати', web_app: { url: `${origin}/${key ? `?g=${key}` : ''}` } }]];
  if (!key) {
    const me = await api(env, 'getMe');
    if (me.ok) rows.push([{ text: 'Додати в групу', url: `https://t.me/${me.result.username}?startgroup=g` }]);
  }
  await api(env, 'sendMessage', {
    chat_id: message.chat.id,
    text: key ? 'Твоя група чекає в колі.' : 'Сокс у колі: набивай сокс сам, з ботами або з друзями онлайн. Додай мене в групу, і всі з неї гратимуть в одному колі.',
    reply_markup: { inline_keyboard: rows },
  });
}

async function groupChat(env, message) {
  // Після «Додати в групу» Telegram шле ще й «/start g»: на нього мовчимо, бо відповідаємо на саме додавання
  const command = message.text?.match(/^\/(?:play|start)(?:@(\w+))?$/);
  if (!command && !message.new_chat_members && !message.migrate_from_chat_id) return;
  const me = await api(env, 'getMe');
  if (!me.ok) return;
  const { id, username, has_main_web_app: direct } = me.result;
  const added = message.new_chat_members?.some(u => u.id === id);
  if (command ? command[1] && command[1].toLowerCase() !== username.toLowerCase() : !added && !message.migrate_from_chat_id) return;
  if (added) {
    await api(env, 'setMyCommands', { commands: [{ command: 'play', description: 'Грати з групою' }], scope: { type: 'all_group_chats' } });
  }
  // Кнопки web_app у групах заборонені, тож тут посилання. З Main Mini App воно відкриває гру одразу, без нього через чат із ботом
  await api(env, 'sendMessage', {
    chat_id: message.chat.id,
    ...(message.is_topic_message && { message_thread_id: message.message_thread_id }),
    text: 'Сокс у колі для цієї групи. Натисни «Грати»: якщо хтось уже грає, одразу потрапиш до нього в коло.',
    reply_markup: { inline_keyboard: [[{ text: 'Грати', url: `https://t.me/${username}?${direct ? 'startapp' : 'start'}=g${await groupKey(env, message.chat.id)}` }]] },
  });
}

// Ключ кола групи: з нього не дізнатися id групи, і вгадати чужий не можна
const groupKey = async (env, chat) => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(`socks-group:${token(env)}`), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const h = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(String(chat)));
  return [...new Uint8Array(h)].slice(0, 10).map(b => b.toString(16).padStart(2, '0')).join('');
};

const page = (status, lines) => new Response(
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Налаштування бота</title><body style="font:18px/1.5 system-ui;max-width:32em;margin:2em auto;padding:0 1em">${lines.map(l => `<p>${l}</p>`).join('')}`,
  { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });

// Відкрити один раз після того, як у Cloudflare доданий секрет BOT_TOKEN. Повторно відкривати безпечно.
async function setup(env, origin) {
  if (!env.BOT_TOKEN?.trim()) return page(503, ['Токена ще немає. Додай у Cloudflare секрет <b>BOT_TOKEN</b> і онови цю сторінку.']);
  const size = `Довжина збереженого значення: ${env.BOT_TOKEN.length}. У справжнього токена зазвичай 44–46 знаків.`;
  if (!token(env)) {
    return page(502, ['У секреті <b>BOT_TOKEN</b> лежить не токен.', `Що не так: ${faults(env).join('; ') || 'незвична форма'}.`, size,
      'Скопіюй у BotFather весь рядок виду <b>123456789:AA…</b> і заміни секрет.']);
  }
  const me = await api(env, 'getMe');
  if (!me.ok) {
    const code = Number(me.error_code);
    const bad = faults(env);
    return page(502, [bad.length ? `Токен скопійований неточно: ${bad.join('; ')}. Telegram відповів кодом ${code}.` : `Токен має правильну форму, але Telegram відповів кодом ${code}.`,
      code === 401 || code === 404 ? 'Такого токена немає: він старий, скасований через /revoke, або в ньому переплутаний знак. Візьми в BotFather чинний токен цього бота і заміни секрет.'
        : 'Токен тут може бути ні до чого. Онови сторінку за хвилину.', size]);
  }
  const steps = [
    ['setWebhook', { url: `${origin}/tg`, secret_token: await hookSecret(env), allowed_updates: ['message'] }],
    ['setChatMenuButton', { menu_button: { type: 'web_app', text: 'Грати', web_app: { url: `${origin}/` } } }],
    ['setMyCommands', { commands: [{ command: 'start', description: 'Відкрити гру' }] }],
  ];
  for (const [method, body] of steps) {
    const r = await api(env, method, body);
    if (!r.ok) return page(502, [`Не вийшов крок ${method}, код ${Number(r.error_code)}. Онови сторінку, щоб спробувати ще раз.`]);
  }
  return page(200, ['Бот готовий.', `<a href="https://t.me/${encodeURIComponent(me.result.username)}">Відкрити бота в Telegram</a>`]);
}
