// Ёлка, баллы и вход по нику. Всё хранится в браузере этого устройства.
(function () {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const hash = s => [...s].reduce((h, c) => Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0, 2166136261);
  let user = get('user', ''), data;
  const load = () => { data = get('tree:' + user, {points: {}, toys: 0, star: false}); };
  const save = () => put('tree:' + user, data);
  const SPOTS = [[100,62],[82,92],[118,92],[66,124],[100,120],[134,124],[74,152],[126,152],[50,188],[92,182],[128,186],[152,190],[62,218],[102,214],[142,220],[38,248],[80,250],[122,252],[164,248],[100,160],[108,238],[60,258],[144,258],[100,268]];
  const draw = () => {
    $('#tree').innerHTML = `<rect x="88" y="270" width="24" height="28" fill="#6b4226"/><path d="M100 30L150 110H128L170 180H145L188 275H12L55 180H30L72 110H50Z" fill="#146b48" stroke="#0b3d2e" stroke-width="3"/>` +
      SPOTS.slice(0, data.toys).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="8" fill="${['#e63950','#ffd23f','#4cc9f0','#b56ee8','#ff8c2b'][i % 5]}" stroke="#fff" stroke-width="1.5"/>`).join('') +
      (data.star ? '<path d="M100 2l8 19 21 2-16 14 5 20-18-11-18 11 5-20-16-14 21-2z" fill="#ffe066" stroke="#fff"/>' : '');
  };
  const panel = html => { $('#panel div').innerHTML = html + '<button class="act" id="close">Закрыть</button>'; $('#panel').classList.add('open'); $('#close').onclick = () => $('#panel').classList.remove('open'); };
  function shop() {
    const names = Object.keys(data.points);
    panel(`<h2>Нарядить ёлку</h2><p>Игрушка: 3 балла. Звезда: 10 баллов от одного игрока.</p>` + (names.length ? names.map((n, i) =>
      `<div class="row"><b>${n}</b><em>${data.points[n]}</em><button class="act" data-i="${i}" data-c="3" ${data.points[n] < 3 || data.toys >= SPOTS.length ? 'disabled' : ''}>🔴 −3</button><button class="act" data-i="${i}" data-c="10" ${data.points[n] < 10 || data.star ? 'disabled' : ''}>⭐ −10</button></div>`).join('')
      : '<p>Баллов пока нет. Сыграйте в «Игру»!</p>'));
    $('#panel').querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
      data.points[names[b.dataset.i]] -= +b.dataset.c;
      if (b.dataset.c === '3') data.toys++; else data.star = true;
      save(); draw(); shop();
    });
  }
  const label = () => { $('#login').textContent = user ? '👤 ' + user : '👤 Войти'; };
  function login(error = '') {
    if (user) { panel(`<h2>${user}</h2><button class="act" id="out">Выйти из аккаунта</button><br>`); $('#out').onclick = () => { user = ''; put('user', ''); load(); draw(); label(); $('#panel').classList.remove('open'); }; return; }
    panel(`<h2>Вход</h2><p>${error || 'Придумайте ник и пароль. Не берите пароль от других сайтов.'}</p><input id="u" placeholder="Ник" maxlength="12"><input id="p" type="password" placeholder="Пароль"><br><button class="act" id="in">Войти</button>`);
    $('#in').onclick = () => {
      const u = $('#u').value.replace(/[<>&"'`]/g, '').trim(), p = $('#p').value;
      if (!u || !p) return login('Заполните оба поля');
      const users = get('users', {});
      if (users[u] && users[u] !== hash(p)) return login('Неверный пароль');
      if (!users[u]) { put('users', {...users, [u]: hash(p)}); put('tree:' + u, data); put('tree:', null); } // гостевая ёлка переходит новому нику
      user = u; put('user', u); load(); draw(); label(); $('#panel').classList.remove('open');
    };
  }
  window.addPoints = (name, n) => { data.points[name] = (data.points[name] || 0) + n; save(); };
  window.addToy = () => { if (data.toys >= SPOTS.length) return false; data.toys++; save(); draw(); return true; };
  load(); draw(); label();
  $('#decorate').onclick = shop; $('#login').onclick = () => login();
})();
