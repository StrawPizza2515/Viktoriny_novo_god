// Снежки: лежат на снегу, их можно взять и бросить. Нажатие по снегу лепит новый.
function makeBall(px, py) {
  if (document.querySelectorAll('.floor').length > 14) return;
  const b = document.createElement('div'); b.className = 'ball floor';
  const put = (X, Y) => { b.style.left = X - 17 + 'px'; b.style.top = Y - 17 + 'px'; };
  put(px, py); document.body.append(b);
  let last, vx, vy, frame;
  b.onpointerdown = e => { cancelAnimationFrame(frame); b.setPointerCapture(e.pointerId); last = e; vx = vy = 0; };
  b.onpointermove = e => { if (!last) return; vx = e.clientX - last.clientX; vy = e.clientY - last.clientY; last = e; put(e.clientX, e.clientY); };
  b.onpointerup = b.onpointercancel = () => {
    if (!last) return;
    let X = last.clientX, Y = last.clientY; last = null;
    (function fly() {
      vy += .8; X += vx; Y += vy; put(X, Y);
      const hit = [...document.querySelectorAll('.man:not(.gone)')].find(m => {
        const r = m.getBoundingClientRect(); return X > r.left && X < r.right && Y > r.top && Y < r.bottom; });
      if (hit && Math.hypot(vx, vy) > 9) { b.remove(); hit.dispatchEvent(new Event('click')); return; }
      if (X < 17 || X > innerWidth - 17) { vx *= -.6; X = Math.max(17, Math.min(innerWidth - 17, X)); }
      if (Y > innerHeight - 25) { put(X, innerHeight - 25); merge(b); return; }
      frame = requestAnimationFrame(fly);
    })();
  };
}
for (let i = 0; i < 6; i++) makeBall(innerWidth * (.34 + i * .065), innerHeight - 22 - rnd(20));
addEventListener('pointerdown', e => {
  if (e.clientY > innerHeight * .88 && !e.target.closest('button,.ball,#cave,#quiz')) makeBall(e.clientX, e.clientY);
});

// Снеговиков можно просто перетаскивать
function draggable(el) {
  let start, x = 0, y = 0, moved = false;
  el.addEventListener('pointerdown', e => { start = {x: e.clientX - x, y: e.clientY - y, px: e.clientX, py: e.clientY}; moved = false; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => {
    if (!start || Math.hypot(e.clientX - start.px, e.clientY - start.py) < 8 && !moved) return;
    moved = true; x = e.clientX - start.x; y = e.clientY - start.y; el.style.translate = `${x}px ${y}px`;
  });
  el.onpointerup = el.onpointercancel = () => { start = null; };
  el.addEventListener('click', e => { if (moved) { e.stopImmediatePropagation(); moved = false; } }, true);
}
document.querySelectorAll('.man').forEach(draggable);

// Снежки, положенные друг на друга, слипаются. Три снежка = новый снеговик
function merge(b) {
  const other = [...document.querySelectorAll('.floor')].find(o => o !== b &&
    Math.hypot(parseFloat(o.style.left) - parseFloat(b.style.left), parseFloat(o.style.top) - parseFloat(b.style.top)) < o.offsetWidth * .8);
  if (!other) return;
  const n = +(b.dataset.n || 1) + +(other.dataset.n || 1), px = parseFloat(other.style.left), py = parseFloat(other.style.top);
  b.remove();
  if (n < 3) { other.dataset.n = n; other.style.width = other.style.height = '52px'; return; }
  other.remove();
  if (document.querySelectorAll('.mini').length >= 6) return;
  const man = document.createElement('button'); man.className = 'man mini'; man.innerHTML = snowman('#ffd23f');
  man.style.left = Math.max(0, Math.min(innerWidth - 90, px - 30)) + 'px'; man.style.top = Math.min(innerHeight - 140, py - 90) + 'px';
  man.onclick = () => { man.classList.remove('jump'); void man.offsetWidth; man.classList.add('jump'); };
  document.body.append(man); draggable(man);
}

// Музыка: «Jingle Bells» и «В лесу родилась ёлочка» (старые мелодии).
// Чтобы играла своя песня, положите рядом файл music.mp3.
const song = new Audio('music.mp3'); song.loop = true;
let ac, musicTimer, out, muted = false, own = true;
song.onerror = () => { own = false; };
const parse = s => s.split(' ').map(n => n.split(':').map(Number));
const TUNE = parse('64:1 64:1 64:2 64:1 64:1 64:2 64:1 67:1 60:1.5 62:.5 64:4 65:1 65:1 65:1.5 65:.5 65:1 64:1 64:1 64:.5 64:.5 64:1 62:1 62:1 64:1 62:2 67:2 ' +
  '60:1 69:1 69:1 67:1 69:1 65:1 60:1 60:1 60:1 69:1 69:1 70:1 67:1 72:3 72:1 62:1 62:1 70:1 70:1 69:1 67:1 65:1 67:1 69:1 67:1 69:1 65:4');
function startMusic() {
  stopMusic();
  if (muted) return;
  if (own) return song.play().catch(() => { own = false; startMusic(); });
  ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
  const level = out?.gain.value || .15; out = ac.createGain(); out.gain.value = level; out.connect(ac.destination);
  let t = ac.currentTime + .1;
  for (const [note, beats] of TUNE) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.value = 440 * 2 ** ((note + 12 - 69) / 12);
    g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(.01, t + beats * .3);
    o.connect(g).connect(out); o.start(t); o.stop(t + beats * .3);
    t += beats * .3;
  }
  musicTimer = setTimeout(startMusic, (t - ac.currentTime) * 1000);
}
function stopMusic() { clearTimeout(musicTimer); song.pause(); out?.disconnect(); }
