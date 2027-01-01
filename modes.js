// Три режима игры: Wi‑Fi, по сети и с ведущим без телефонов
let mode = '', stopLan = null;
const stopAnnounce = () => { stopLan?.(); stopLan = null; };
const dropLocal = () => { for (const [c] of players) if (c.local) { players.delete(c); seen.delete(c); } };
const netStart = startQuiz, netClose = closeQuiz, netProgress = progress, netLobby = lobby, netBegin = begin;

startQuiz = function () {
  $('#quiz').classList.add('open'); phase = 'off';
  box().innerHTML = `<h2>Как играем?</h2><button class="big" id="m1">📶 По Wi‑Fi<small>Телефоны в том же Wi‑Fi сами видят комнату</small></button>
    <button class="big" id="m2">🌍 По сети<small>Подключение по коду комнаты</small></button>
    <button class="big" id="m3">🎤 С ведущим<small>Без телефонов: ведущий отмечает, кто ответил</small></button><button class="act" onclick="closeQuiz()">Назад</button>`;
  $('#m1').onclick = () => { mode = 'wifi'; dropLocal(); netStart(); };
  $('#m2').onclick = () => { mode = 'net'; dropLocal(); netStart(); };
  $('#m3').onclick = () => { mode = 'local'; for (const [c] of [...players]) remove(c, 'Игра идёт без телефонов'); setup(); };
};
$('#secret').onclick = () => startQuiz();
lobby = function () {
  if (mode === 'local') return setup();
  netLobby();
  const p = box().querySelector('p');
  p.textContent = mode === 'wifi' ? 'В приложении игрока нажмите «По Wi‑Fi» и выберите комнату.' : 'В приложении игрока нажмите «По сети» и введите код.';
  if (mode === 'wifi' && !stopLan) {
    const mine = stopLan = () => {};
    lan(code).then(stop => { if (stopLan === mine) stopLan = stop; else stop(); })
      .catch(() => { stopLan = null; p.textContent = 'Поиск по Wi‑Fi не запустился. Введите этот код в разделе «По сети».'; });
  }
};
begin = function () { stopAnnounce(); netBegin(); };
closeQuiz = function () { stopAnnounce(); netClose(); };

// Режим ведущего: имена и аватарки задаются заранее
const local = [];
function setup(pickIcon = ICONS[local.length % 6], photo = '') {
  phase = 'lobby'; const typed = $('#pname')?.value || '';
  box().innerHTML = `<h2>Игроки: ${local.length}/8</h2><div>${local.map((p, k) => `<span class="chip">${ava(p.i)}${NAMES[p.i]}<button class="kick" data-k="${k}">✕</button></span>`).join('')}</div>
    <input id="pname" maxlength="12" placeholder="Имя игрока"><div>${ICONS.map(a => `<button class="icon${!photo && a === pickIcon ? ' sel' : ''}">${a}</button>`).join('')}
    <label class="icon${photo ? ' sel' : ''}">📷<input type="file" accept="image/*" id="photo" hidden></label></div>
    <button class="act" id="add">Добавить</button> <button class="act" id="go" ${local.length ? '' : 'disabled'}>Начать</button> <button class="act" onclick="closeQuiz()">Закрыть</button>`;
  $('#pname').value = typed;
  box().querySelectorAll('button.icon').forEach(b => b.onclick = () => setup(b.textContent));
  box().querySelectorAll('.kick').forEach(b => b.onclick = () => { local.splice(+b.dataset.k, 1); setup(pickIcon, photo); });
  $('#photo').onchange = e => {
    const img = new Image();
    img.onload = () => { const c = document.createElement('canvas'), m = Math.min(img.width, img.height); c.width = c.height = 96;
      c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 96, 96); setup(pickIcon, c.toDataURL('image/jpeg', .7)); };
    img.src = URL.createObjectURL(e.target.files[0]);
  };
  $('#add').onclick = () => {
    const name = $('#pname').value.replace(/[<>&"'`]/g, '').trim();
    let i = NAMES.findIndex(n => n.toLowerCase() === name.toLowerCase());
    if (!name || local.length >= 8 || local.some(p => p.i === i)) return;
    if (i < 0) i = NAMES.push(name) - 1;
    avatars[i] = safeAvatar(photo || pickIcon); local.push({i}); $('#pname').value = ''; setup();
  };
  $('#go').onclick = () => {
    dropLocal(); scores = NAMES.map(() => 0); num = 0;
    local.forEach(p => { const c = {local: true, send() {}}; players.set(c, p.i); seen.set(c, Infinity); });
    begin();
  };
}
progress = function () {
  if (mode !== 'local') return netProgress();
  const right = options.indexOf(QUESTIONS[num][1]);
  $('#skip').hidden = true; $('#state').textContent = 'Нажмите на вариант, который назвали';
  box().querySelectorAll('.cell').forEach((cell, i) => {
    cell.disabled = false;
    cell.onclick = () => {
      if (i !== right) { cell.classList.add('no'); cell.disabled = true; return; }
      cell.classList.add('yes');
      $('#state').innerHTML = 'Кто ответил?<br>' + local.map(p => `<button class="act who" data-i="${p.i}">${NAMES[p.i]}</button>`).join(' ') + ' <button class="act who">Никто</button>';
      box().querySelectorAll('.who').forEach(b => b.onclick = () => {
        if (b.dataset.i !== undefined) { answers[+b.dataset.i] = right; order = [+b.dataset.i]; }
        reveal();
      });
    };
  });
};
