// Замінює можливості Claude, на яких написана гра, і під'єднує її до Telegram.
// Гра викликає window.claude.use('room') для онлайну; тут та сама поведінка через WebSocket до нашого Worker.
(() => {
  const PING = 10000, SILENT = 25000, RETRY = [300, 1000, 2000, 4000];

  // ---- Telegram ----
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
    s.onload = () => {
      const app = window.Telegram.WebApp;
      app.ready();
      app.expand();
      // інакше рух пальцем униз згортає гру
      if (app.isVersionAtLeast('7.7')) app.disableVerticalSwipes();
      if (app.isVersionAtLeast('6.1')) app.setHeaderColor('#e9a06a');
    };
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

  const room = {
    async join(name) {
      const r = new Room(name);
      await r.open();
      r.timer = setInterval(() => r.beat(), PING);
      return r;
    },
  };
  window.claude = { use: async name => name === 'room' ? room : null };
})();
