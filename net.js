// Связь сразу через три общих MQTT-сервера: если один оборвался, сообщения идут через другие
(function () {
  if (!window.mqtt) return;
  const SERVERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081'];
  const emitter = () => { const h = {}; return {on: (e, f) => { h[e] = f; }, emit: (e, x) => h[e]?.(x)}; };
  window.Peer = function (id) {
    const host = typeof id === 'string', peer = emitter(), conns = new Map(), got = new Set();
    const me = Math.random().toString(36).slice(2, 10);
    let clients = [], room = host ? id : null, seq = 0, opened = false;
    const alive = () => clients.filter(c => c.connected).length;
    const post = (topic, msg) => {
      const text = JSON.stringify({...msg, id: me + ':' + ++seq, n: seq});
      clients.forEach(c => c.connected && c.publish(topic, text));
    };
    // каждое сообщение приходит с нескольких серверов: берём только первую копию
    function start(topic, ready, message) {
      let failed = 0;
      clients = (window.PEER_OPTS?.urls || SERVERS).map((url, k) => {
        const c = mqtt.connect(url, {clientId: 'ny' + me + k, connectTimeout: 8000, keepalive: 20, reconnectPeriod: 2000});
        c.on('connect', () => c.subscribe(topic, err => {
          if (err) return;
          if (!opened) { opened = true; ready(); } else peer.emit('again');
        }));
        c.on('error', () => {});
        c.once('close', () => { if (!opened && ++failed === clients.length) peer.emit('error', {type: 'network'}); });
        c.on('message', (t, raw) => {
          let m; try { m = JSON.parse(raw); } catch { return; }
          if (got.has(m.id)) return;
          got.add(m.id); if (got.size > 3000) got.delete(got.values().next().value);
          message(m);
        });
        return c;
      });
    }
    peer.alive = alive;
    peer.destroy = () => { peer.destroyed = true; clients.forEach(c => c.end(true)); };
    peer.reconnect = () => {};
    if (host) {
      setTimeout(() => start(room + '/host', () => peer.emit('open'), m => {
        let c = conns.get(m.from);
        if (!c) {
          if (!m.hi && !m.ping) return;
          c = emitter(); c.send = d => post(room + '/p/' + m.from, {d}); conns.set(m.from, c);
          peer.emit('connection', c); c.emit('open');
        } else if (m.hi) c.emit('open'); else if (m.ping) c.emit('ping'); else c.emit('data', m.d);
      }));
    } else {
      setTimeout(() => peer.emit('open'));
      peer.connect = target => {
        room = target;
        const c = emitter();
        let hello, answered = false, last = 0;
        const hi = () => post(room + '/host', {from: me, hi: true});
        c.ping = () => post(room + '/host', {from: me, ping: true});
        c.send = d => post(room + '/host', {from: me, d});
        peer.on('again', () => (answered ? c.ping() : hi()));
        start(room + '/p/' + me, () => { hi(); hello = setInterval(hi, 2000); }, m => {
          if (m.n < last) return; // запоздавшая копия старого состояния
          last = m.n; answered = true; clearInterval(hello); c.emit('data', m.d);
        });
        const destroy = peer.destroy;
        peer.destroy = () => { clearInterval(hello); destroy(); };
        return c;
      };
    }
    return peer;
  };
})();

// «По Wi‑Fi»: комнаты видят те, у кого общий выход в интернет (один и тот же Wi‑Fi)
window.lan = async function (code, found) {
  const urls = window.PEER_OPTS?.urls || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081'];
  const ip = (await (await fetch('https://api.ipify.org?format=json', {signal: AbortSignal.timeout(8000)})).json()).ip;
  const topic = 'ny2027lan/' + [...ip].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36);
  const clients = urls.map(u => mqtt.connect(u));
  let timer;
  clients.forEach(c => {
    if (found) {
      c.on('connect', () => c.subscribe(topic));
      c.on('message', (t, raw) => { const room = String(raw); if (/^\d{4}$/.test(room)) found(room); });
    }
  });
  if (code) timer = setInterval(() => clients.forEach(c => c.connected && c.publish(topic, code)), 2000);
  return () => { clearInterval(timer); clients.forEach(c => c.end(true)); };
};

// Приложения находят друг друга прямо в локальной сети (UDP), старый способ остаётся запасным
const internetLan = window.lan;
window.lan = async function (code, found) {
  const pc = code && window.desktop, phone = found && window.Android;
  if (!pc && !phone) return internetLan(code, found);
  if (pc) window.desktop.announce(code);
  const timer = phone && setInterval(() => window.Android.rooms().split(',').filter(Boolean).forEach(found), 1000);
  let stopped = false, stopNet = null;
  internetLan(code, found).then(stop => { if (stopped) stop(); else stopNet = stop; }).catch(() => {});
  return () => { stopped = true; clearInterval(timer); if (pc) window.desktop.announce(''); stopNet?.(); };
};
