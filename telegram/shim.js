// Замінює можливості Claude, на яких написана гра, і під'єднує її до Telegram.
// Гра викликає window.claude.use('room') для онлайну; тут та сама поведінка через WebSocket до нашого Worker.
(() => {
  const PING = 10000, SILENT = 25000, RETRY = [300, 1000, 2000, 4000];

  // ---- Telegram ----
  let ready = null; // Telegram.WebApp, коли завантажиться
  const launch = new URLSearchParams(location.hash.slice(1));
  if (launch.has('tgWebAppData')) {
    try {
      const user = JSON.parse(new URLSearchParams(launch.get('tgWebAppData')).get('user'));
      if (user?.first_name && !localStorage.getItem('sox-name')) {
        localStorage.setItem('sox-name', JSON.stringify([...user.first_name].slice(0, 14).join('').slice(0, 14)));
      }
    } catch { /* без імені гра теж працює */ }
    const s = document.createElement('script');
    s.src = 'https://telegram.org/js/telegram-web-app.js';
    ready = new Promise(resolve => { s.onerror = () => resolve(null); s.onload = () => resolve(window.Telegram.WebApp); });
    ready.then(app => {
      if (!app) return;
      app.ready();
      app.expand();
      // інакше рух пальцем униз згортає гру
      if (app.isVersionAtLeast('7.7')) app.disableVerticalSwipes();
      if (app.isVersionAtLeast('6.1')) app.setHeaderColor('#e9a06a');
    });
    document.head.append(s);
  }

  // ---- онлайн-кімната ----
  class Room {
    constructor(name) {
      this.name = name;
      this.mine = {};
      this.others = new Map();
      this.listeners = new Set();
      this.tries = 0;
    }

    open() {
      return new Promise((resolve, reject) => {
        const url = new URL(`room/${encodeURIComponent(this.name)}`, location.href);
        url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
        url.hash = '';
        url.search = this.id ? `?id=${this.id}` : '';
        const ws = this.ws = new WebSocket(url);
        let timer, waiting = null, ready = false;
        const settle = () => { if (!ready) { ready = true; clearTimeout(timer); resolve(); } };
        timer = setTimeout(() => ws.close(), 8000);
        this.heard = Date.now();

        ws.onmessage = e => {
          this.heard = Date.now();
          if (e.data === 'pong') return;
          const m = JSON.parse(e.data);
          if (m.t === 'hello') {
            this.id = m.id;
            waiting = new Set(m.ids);
            for (const id of this.others.keys()) if (!waiting.has(id)) this.others.delete(id);
            this.sendAll();
            // чекаємо стан усіх, хто вже в колі, але не довше за секунду
            clearTimeout(timer);
            timer = setTimeout(settle, 1000);
          } else if (m.t === 'join') {
            this.sendAll();
          } else if (m.t === 'full') {
            this.others.set(m.id, m.d);
            waiting?.delete(m.id);
          } else if (m.t === 'patch') {
            const p = this.others.get(m.id);
            if (p) Object.assign(p, m.d);
          } else if (m.t === 'leave') {
            this.others.delete(m.id);
            waiting?.delete(m.id);
          }
          if (waiting && !waiting.size) settle();
          if (ready) this.changed();
        };
        ws.onclose = e => {
          clearTimeout(timer);
          if (this.ws !== ws) return;
          if (!ready) reject(Object.assign(new Error('room'), { code: e.code === 4001 ? 'full' : 'unavailable' }));
          else this.reconnect();
        };
      });
    }

    async reconnect() {
      while (!this.left) {
        if (this.tries >= RETRY.length) return this.fail();
        await new Promise(r => setTimeout(r, RETRY[this.tries++]));
        if (this.left) return;
        try { await this.open(); this.tries = 0; this.changed(); return; } catch { /* ще спроба */ }
      }
    }

    fail() {
      this.stop();
      for (const l of [...this.listeners]) l.err?.(new Error('disconnected'));
    }

    beat() {
      if (this.ws.readyState !== WebSocket.OPEN) return;
      if (Date.now() - this.heard > SILENT) {
        // зв'язок завис без події close: не чекаємо на неї, а під'єднуємось знову
        const old = this.ws;
        old.onclose = null;
        old.close();
        this.reconnect();
      } else this.ws.send('ping');
    }

    send(t, d) { if (this.ws.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify({ t, d })); }
    sendAll() { this.send('full', this.mine); }
    changed() { for (const l of [...this.listeners]) l.fn(this.peers()); }
    stop() { this.left = true; clearInterval(this.timer); this.ws.onclose = null; this.ws.close(); }

    // ---- те, що бачить гра ----
    async presence(patch) { Object.assign(this.mine, patch); this.send('patch', patch); this.changed(); }
    peers() {
      return [{ peer: this.id, kind: 'viewer', sameTab: true, presence: this.mine },
        ...[...this.others].map(([peer, presence]) => ({ peer, kind: 'viewer', sameTab: false, presence }))];
    }
    onPeers(fn, err) { const l = { fn, err }; this.listeners.add(l); return () => this.listeners.delete(l); }
    async leave() { this.stop(); }
  }

  // Гра з групи: ключ групи приходить у посиланні, а в яке саме коло зайти, каже сервер
  const query = new URLSearchParams(location.search);
  const start = query.get('tgWebAppStartParam') ?? new URLSearchParams(launch.get('tgWebAppData') ?? '').get('start_param') ?? '';
  const group = (query.get('g') ?? start.replace(/^g/, '')).match(/^[0-9a-f]{20}$/)?.[0];
  let toGroup = false;

  async function joinGroup() {
    for (let i = 0; ; i++) {
      const r = await fetch(`group/${group}`);
      if (!r.ok) throw Object.assign(new Error('group'), { code: 'unavailable' });
      const { room: name } = await r.json();
      // поки йшла відповідь, коло могло заповнитись: питаємо ще раз
      try { return await enter(name); } catch (e) { if (e.code !== 'full' || i >= 2) throw e; }
    }
  }

  if (group) addEventListener('DOMContentLoaded', async () => {
    const $ = id => document.getElementById(id), wait = $('wait'), code = $('code'), usual = wait.textContent;
    const go = document.createElement('button');
    go.className = 'go1';
    go.textContent = 'Грати з групою';
    go.onclick = async () => {
      const { ON } = window.sox;
      await ON.lobby();
      toGroup = true;
      wait.textContent = 'Ти тут перший з групи. Хто зайде, одразу буде з тобою, а поки набивай сам';
      // чотири цифри вимагає гра, у колі групи їх не видно
      code.style.display = 'none';
      try { await ON.join('0000'); } finally { toGroup = false; }
    };
    $('mk').before(go);
    // кола за кодом працюють, як і раніше
    room.usual = () => { wait.textContent = usual; code.style.display = ''; };
    while (!window.sox) await new Promise(r => setTimeout(r, 50));
    go.click();
  });

  async function enter(name) {
    const r = new Room(name);
    await r.open();
    r.timer = setInterval(() => r.beat(), PING);
    return r;
  }

  const room = {
    usual() {},
    async join(name) {
      if (toGroup) return joinGroup();
      this.usual();
      return enter(name);
    },
  };

  // ---- зачіска й одяг із фото ----
  // Гра питає limits() перед тим, як надіслати фото, тож саме тут просимо згоду. null означає «без Claude»:
  // тоді гра лишає обличчя, зняте на телефоні, а решту гравець обирає сам.
  function sheet(title, text, yes, no) {
    return new Promise(resolve => {
      const back = document.createElement('div'), box = document.createElement('div');
      back.className = 'ov';
      back.style.zIndex = 50;
      back.setAttribute('role', 'dialog');
      back.setAttribute('aria-modal', 'true');
      back.setAttribute('aria-label', title);
      box.className = 'board';
      const add = (tag, words, cls) => {
        const e = document.createElement(tag);
        e.textContent = words;
        if (cls) e.className = cls;
        if (tag === 'p') e.style.margin = 0;
        box.append(e);
        return e;
      };
      add('h2', title);
      for (const t of text) add('p', t);
      const done = v => { back.remove(); resolve(v); };
      if (yes) add('button', yes, 'go1').onclick = () => done(true);
      add('button', no).onclick = () => done(false);
      back.append(box);
      document.body.append(back);
      box.querySelector('button').focus();
    });
  }

  const signed = { 'X-Init-Data': launch.get('tgWebAppData') ?? '' };
  const sample = {
    async limits() {
      const r = await fetch('photo', { headers: signed });
      const { on, mine, today } = await r.json();
      if (!on) return null;
      if (!mine || !today) {
        await sheet(...mine
          ? ['На сьогодні досить', ['Сьогодні гравці вже використали всі спроби підбору з фото. Завтра можна ще, а поки обери зачіску й одяг у вкладках.']]
          : ['Спроби скінчилися', ['Твої спроби підібрати зачіску й одяг із фото вже використано. Обери їх у вкладках.']], null, 'Зрозуміло');
        return null;
      }
      const ok = await sheet('Надіслати фото Claude?', [
        'Щоб підібрати зачіску й одяг, фото піде до компанії Anthropic, яка робить Claude. Сервер гри його не зберігає, а Anthropic зазвичай видаляє такі дані за 30 днів.',
        'Надсилай своє фото або фото людини, яка не проти.',
        `Лишилось спроб: ${mine}.`,
      ], 'Надіслати', 'Ні, оберу сам');
      return ok ? { images: true } : null;
    },
    // запит, який дає гра, сервер не бере: у нього свій такий самий
    async json(_prompt, { images: [blob] }) {
      const r = await fetch('photo', { method: 'POST', headers: { ...signed, 'content-type': 'image/jpeg' }, body: blob });
      if (!r.ok) throw Object.assign(new Error('photo'), { code: r.status === 429 ? 'rate_limited' : 'unavailable' });
      return r.json();
    },
  };

  // ---- збережені друзі ----
  // Живуть у хмарі самого Telegram: окремо для кожного гравця, інші їх не бачать, на наш сервер вони не йдуть.
  async function friendsDb() {
    const app = await ready;
    if (!app?.isVersionAtLeast('6.9')) return null;
    const call = (method, ...args) => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), 8000);
      app.CloudStorage[method](...args, (err, value) => { clearTimeout(timer); err ? reject(new Error(err)) : resolve(value); });
    });
    const key = path => path.replace('friends/', 'f_');
    return {
      collection: () => ({
        async get() {
          const keys = (await call('getKeys')).filter(k => k.startsWith('f_'));
          const values = keys.length ? await call('getItems', keys) : {};
          const docs = [];
          for (const k of keys) {
            try { const v = JSON.parse(values[k]); docs.push({ id: k.slice(2), data: () => v }); } catch { /* зіпсований запис пропускаємо */ }
          }
          return { metadata: { fromCache: false }, docs };
        },
      }),
      doc: path => ({
        set: v => call('setItem', key(path), JSON.stringify(v)),
        delete: () => call('removeItem', key(path)),
      }),
    };
  }

  // ---- рівень і досвід ----
  // Теж у хмарі Telegram, окремо для кожного гравця: наш сервер цього не бачить.
  async function account() {
    const app = await ready, id = app?.initDataUnsafe?.user?.id;
    if (!id || !app.isVersionAtLeast('6.9')) return null;
    const call = (method, ...args) => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), 8000);
      app.CloudStorage[method](...args, (err, value) => { clearTimeout(timer); err ? reject(new Error(err)) : resolve(value); });
    });
    return {
      id: `tg${id}`,
      get: async () => { const v = await call('getItem', 'progress'); return v ? JSON.parse(v) : null; },
      set: v => call('setItem', 'progress', JSON.stringify(v)),
    };
  }

  const tools = { room: async () => room, sample: async () => (launch.has('tgWebAppData') ? sample : null), db: friendsDb, acc: account };
  window.claude = { telegram: true, use: async name => (await tools[name]?.()) ?? null };
})();
