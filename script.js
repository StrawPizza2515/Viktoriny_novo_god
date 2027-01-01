const $ = s => document.querySelector(s), rnd = n => Math.random() * n;

// Гирлянда
for (let i = 0; i < 18; i++) {
  const b = document.createElement('i');
  b.style.cssText = `--c:${['#ff5964','#ffd23f','#3ddc97','#4cc9f0'][i % 4]};animation-delay:${i % 3 * .4}s`;
  $('#lights').append(b);
}

// Снег
const c = $('#snow'), x = c.getContext('2d');
const resize = () => { c.width = innerWidth; c.height = innerHeight; };
resize(); addEventListener('resize', resize);
// Пять узоров снежинок: рисуем один раз, потом только копируем
const shapes = [0, 1, 2, 3, 4].map(kind => {
  const s = document.createElement('canvas'), p = s.getContext('2d'); s.width = s.height = 64;
  p.translate(32, 32); p.strokeStyle = p.fillStyle = '#fff'; p.lineCap = 'round'; p.shadowColor = '#9fd4ff'; p.shadowBlur = 3;
  const line = (x1, y1, x2, y2, w = 2.2) => { p.lineWidth = w; p.beginPath(); p.moveTo(x1, y1); p.lineTo(x2, y2); p.stroke(); };
  const branch = (y, len) => { line(0, -y, len, -y - len * .65, 1.7); line(0, -y, -len, -y - len * .65, 1.7); };
  for (let i = 0; i < 6; i++) {
    line(0, 0, 0, -28);
    if (kind === 0) { branch(11, 7); branch(19, 5); }
    if (kind === 1) { branch(17, 10); p.beginPath(); p.arc(0, -28, 2.5, 0, 7); p.fill(); }
    if (kind === 2) { branch(9, 5); branch(16, 8); branch(23, 4); }
    if (kind === 3) { line(0, -12, 10.4, -18); line(0, -12, -10.4, -18); branch(22, 5); }
    if (kind === 4) { p.beginPath(); p.moveTo(0, -30); p.lineTo(4, -23); p.lineTo(0, -17); p.lineTo(-4, -23); p.closePath(); p.fill(); branch(10, 6); }
    p.rotate(Math.PI / 3);
  }
  p.beginPath(); for (let i = 0; i < 6; i++) p.lineTo(Math.cos(i * Math.PI / 3) * 6, Math.sin(i * Math.PI / 3) * 6); p.closePath(); p.lineWidth = 1.8; p.stroke();
  return s;
});
const flakes = Array.from({length: 110}, (_, i) => {
  const size = i < 12 ? 22 + rnd(12) : 7 + rnd(13); // несколько крупных, остальные поменьше
  return {x: rnd(innerWidth), y: rnd(innerHeight), size, v: .3 + size / 25 + rnd(.4), a: rnd(7), spin: rnd(.03) - .015, shape: shapes[i % 5]};
});
// Снежный покров: снежинки ложатся внизу, и сугробы медленно растут
const STEP = 8, drift = Array.from({length: 1000}, (_, i) => 16 + Math.sin(i * .11) * 7 + Math.sin(i * .037) * 9);
const surface = px => c.height - drift[Math.max(0, Math.min(999, Math.round(px / STEP)))];
function settle(px, size) {
  const at = Math.round(px / STEP), top = Math.min(85, c.height * .11);
  for (let k = -5; k <= 5; k++) if (drift[at + k] !== undefined) drift[at + k] = Math.min(top, drift[at + k] + size * .025 * (1 - Math.abs(k) / 6));
}
function cover() {
  const n = Math.ceil(c.width / STEP) + 1, shade = x.createLinearGradient(0, c.height - 90, 0, c.height);
  shade.addColorStop(0, '#ffffff'); shade.addColorStop(1, '#b9d3ee');
  x.globalAlpha = 1; x.fillStyle = shade; x.beginPath(); x.moveTo(0, c.height);
  for (let i = 0; i < n; i++) x.lineTo(i * STEP, c.height - drift[i]);
  x.lineTo(c.width, c.height); x.fill();
  const t = performance.now() / 500; // искорки на снегу
  x.fillStyle = '#fff';
  for (let i = 3; i < n; i += 7) { x.globalAlpha = Math.max(0, Math.sin(t + i)) ** 6; x.fillRect(i * STEP, c.height - drift[i] * (.3 + (i % 5) * .12), 3, 3); }
  x.globalAlpha = 1;
}
(function fall() {
  x.clearRect(0, 0, c.width, c.height);
  for (const f of flakes) {
    f.y += f.v; f.x += Math.sin(f.y / 40 + f.size) * .5; f.a += f.spin;
    const flat = !document.body.classList.contains('d3'); // в 3D своя снежная земля
    if (f.y > (flat ? surface(f.x) : c.height + f.size)) { if (flat) settle(f.x, f.size); f.y = -f.size; f.x = rnd(c.width); }
    x.save(); x.translate(f.x, f.y); x.rotate(f.a); x.globalAlpha = .55 + Math.min(.45, f.size / 40);
    x.drawImage(f.shape, -f.size / 2, -f.size / 2, f.size, f.size); x.restore();
  }
  if (!document.body.classList.contains('d3')) cover();
  requestAnimationFrame(fall);
})();

// Снеговики
const snowman = color => `<svg viewBox="0 0 200 300">
<path d="M55 170L10 130M145 170l45-40" stroke="#6b4226" stroke-width="7" stroke-linecap="round"/>
<g fill="#fff" stroke="#b9d3ee" stroke-width="3"><circle cx="100" cy="235" r="62"/><circle cx="100" cy="155" r="47"/><circle cx="100" cy="90" r="37"/></g>
<path d="M68 116q32 18 64 0v16q-32 18-64 0zM118 128l18 48-18 5-12-48z" fill="${color}"/>
<g fill="#1c2233"><circle cx="87" cy="80" r="5"/><circle cx="113" cy="80" r="5"/><circle cx="100" cy="155" r="5"/><circle cx="100" cy="178" r="5"/></g>
<path d="M100 89l36 9-36 7z" fill="#ff8c2b"/><path d="M83 108q17 12 34 0" fill="none" stroke="#1c2233" stroke-width="4"/>
<g class="hat" fill="#1c2233"><rect x="65" y="52" width="70" height="10" rx="4"/><rect x="77" y="14" width="46" height="42"/><rect x="77" y="43" width="46" height="9" fill="${color}"/></g></svg>`;
const words = ['С Новым годом!', 'Загадай желание!', 'Ой, щекотно!', 'Где мои мандарины?', 'Нарядим ёлку?'];
document.querySelectorAll('.man').forEach((man, side) => {
  man.innerHTML = snowman(side ? '#2a9d8f' : '#d62839');
  let n = side * 2, timer;
  man.onclick = () => {
    clearTimeout(timer);
    man.classList.remove('jump', 'spin', 'dance', 'hatoff');
    man.querySelector('.say')?.remove();
    void man.offsetWidth;
    const act = ['jump', 'hatoff', 'spin', 'throw', 'dance'][n++ % 5];
    if (act === 'throw') throwBalls(man, side ? -1 : 1); else man.classList.add(act);
    man.insertAdjacentHTML('beforeend', `<span class="say">${words[Math.floor(rnd(words.length))]}</span>`);
    timer = setTimeout(() => { man.classList.remove('hatoff'); man.querySelector('.say')?.remove(); }, 1800);
  };
});
function throwBalls(man, dir) {
  const r = man.getBoundingClientRect();
  for (let i = 0; i < 6; i++) {
    const b = document.createElement('div'); b.className = 'ball';
    b.style.left = r.left + r.width / 2 + 'px'; b.style.top = r.top + r.height / 3 + 'px';
    document.body.append(b);
    b.animate([{transform: 'none'}, {transform: `translate(${dir * (80 + rnd(220))}px,${-80 - rnd(200)}px)`, opacity: 0}],
      {duration: 900, delay: i * 80, fill: 'forwards', easing: 'ease-out'}).onfinish = () => b.remove();
  }
}

// Пещера: кольца скал приближаются, будто мы идём внутрь
for (let i = 0; i < 6; i++) {
  let d = '';
  for (let a = 0; a < 24; a++) {
    const r = 17 + rnd(9), t = a / 24 * Math.PI * 2;
    d += `${a ? 'L' : 'M'}${50 + Math.cos(t) * r} ${50 + Math.sin(t) * r}`;
  }
  $('#rocks').insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 100 100" style="animation-delay:${i * .28}s"><path fill="hsl(25 14% ${20 - i * 3}%)" fill-rule="evenodd" d="M0 0H100V100H0Z${d}Z"/></svg>`);
}
const cave = $('#cave'), video = $('#video');
let timers = [];
$('#secret').onclick = () => {
  // Запускаем сразу по нажатию, чтобы телефон разрешил звук
  video.muted = true;
  video.play().then(() => { if (!cave.classList.contains('show')) video.pause(); }).catch(() => {});
  cave.classList.add('open', 'walk'); cave.setAttribute('aria-hidden', 'false');
  timers = [setTimeout(() => {
    cave.classList.add('show');
    video.currentTime = 0; video.muted = false;
    video.play().catch(() => {});
  }, 3600)];
};
$('#back').onclick = () => {
  timers.forEach(clearTimeout); video.pause();
  cave.classList.remove('open', 'show', 'walk'); cave.setAttribute('aria-hidden', 'true');
};
