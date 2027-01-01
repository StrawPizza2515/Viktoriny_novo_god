// Главный экран викторины: комната, загрузка вопросов, озвучка, очки
const NAMES = []; // имена игроки вводят сами на телефоне
// Новые вопросы: вопрос | правильный ответ | три неправильных
const BANK = `Где живёт российский Дед Мороз?|Великий Устюг|Суздаль|Кострома|Мурманск
Как зовут внучку Деда Мороза?|Снегурочка|Алёнушка|Настенька|Василиса
Что Дед Мороз держит в руке?|Посох|Весло|Зонт|Сачок
Где Дед Мороз носит подарки?|В мешке|В чемодане|В рюкзаке|В корзине
На чём летает Санта-Клаус?|На санях с оленями|На ковре|В ступе|На драконе
В какой стране живёт Йоулупукки?|Финляндия|Норвегия|Эстония|Швеция
Как называют Деда Мороза во Франции?|Пер-Ноэль|Баббо Натале|Синтерклаас|Санта
Как зовут новогоднюю волшебницу в Италии?|Бефана|Гретель|Мальвина|Фрида
Кто ввёл в России праздник Нового года 1 января?|Пётр I|Иван Грозный|Екатерина II|Николай II
С какого года в России празднуют Новый год 1 января?|1700|1492|1812|1917
Какого числа отмечают Старый Новый год?|13–14 января|1–2 января|6–7 января|31 декабря
Сколько раз бьют куранты в полночь?|12|10|24|6
На какой башне Кремля главные куранты?|Спасская|Никольская|Троицкая|Боровицкая
Сколько зубцов у снежинки обычно?|6|5|8|4
Что обычно надевают на макушку ёлки?|Звезду|Шишку|Бант|Колокольчик
Из какой страны пошла традиция наряжать ёлку?|Германия|Испания|Египет|Индия
Животное 2027 года по восточному календарю?|Коза|Лошадь|Обезьяна|Тигр
Чей год был в 2026?|Лошади|Змеи|Дракона|Собаки
Кто наступит после года Козы?|Обезьяна|Петух|Собака|Лошадь
Сколько животных в восточном гороскопе?|12|10|7|9
Что в Испании едят под бой часов?|Виноград|Мандарины|Орехи|Оливки
Что в Японии едят на Новый год на долголетие?|Лапшу|Пиццу|Блины|Суп харчо
Сколько раз звонит колокол в Японии под Новый год?|108|12|50|100
Где на Новый год спускают светящийся шар на Таймс-сквер?|Нью-Йорк|Лондон|Париж|Токио
Какой фрукт пахнет Новым годом в России?|Мандарин|Банан|Арбуз|Персик
Какой салат с горошком и колбасой готовят на праздник?|Оливье|Цезарь|Греческий|Винегрет
Какой салат называют «под шубой»?|С селёдкой|С курицей|С крабом|С грибами
Кто сочинил музыку балета «Щелкунчик»?|Чайковский|Глинка|Прокофьев|Моцарт
Кто написал сказку «Щелкунчик и Мышиный король»?|Гофман|Андерсен|Перро|Гримм
Как зовут девочку из «Щелкунчика» в балете?|Мари|Элли|Алиса|Герда
Кто написал сказку «Снежная королева»?|Андерсен|Пушкин|Чуковский|Бажов
Кого спасала Герда?|Кая|Емелю|Нильса|Ивана
Кто написал пьесу «Двенадцать месяцев»?|Маршак|Барто|Носов|Михалков
Какие цветы искала падчерица в «Двенадцати месяцах»?|Подснежники|Ландыши|Розы|Ромашки
В каком фильме Женя летит в Ленинград под Новый год?|Ирония судьбы|Чародеи|Карнавальная ночь|Джентльмены удачи
Кто снял фильм «Карнавальная ночь»?|Рязанов|Гайдай|Данелия|Роу
Кто из героев «Простоквашино» поёт на Новый год по телевизору?|Мама|Матроскин|Шарик|Печкин
Кого зайцу в мультфильме надо было поймать: «Ну,…»?|Погоди|Постой|Держись|Смотри
Где родилась ёлочка из песни?|В лесу|В саду|В поле|На горе
Кто в песне про ёлочку срубил её под самый корешок?|Мужичок|Лесник|Медведь|Охотник
Кто скакал под ёлочкой в песне?|Зайка серенький|Ёжик|Мышка|Лисёнок
Из чего делают снеговика?|Из снежных комьев|Из льдинок|Из глины|Из ваты
Что обычно служит носом снеговику?|Морковка|Огурец|Шишка|Ветка
Кто на Новый год водит хоровод с детьми у ёлки в паре с внучкой?|Дед Мороз|Кощей|Водяной|Леший
Что загадывают под бой курантов?|Желание|Загадку|Число|Имя
Как называется праздничная ночь 31 декабря?|Новогодняя|Купальская|Масленичная|Пасхальная
Как называют танец вокруг ёлки за руки?|Хоровод|Вальс|Танго|Полька
Чем стреляют на празднике, чтобы летело конфетти?|Хлопушкой|Рогаткой|Луком|Насосом
Что пишут детям Деду Морозу?|Письмо|Диктант|Рапорт|Рецепт
Когда у Деда Мороза день рождения по традиции Устюга?|18 ноября|1 декабря|31 декабря|7 января
Где обычно оставляют подарки в России?|Под ёлкой|Под кроватью|На балконе|В шкафу
Куда кладут подарки для Санты в западной традиции?|В носки у камина|В карманы|В шляпу|В ботинки у окна
Что такое адвент-календарь?|Отсчёт дней до Рождества|Список покупок|Лунный календарь|Расписание салютов
Какой олень Санты известен красным носом?|Рудольф|Бемби|Комет|Купидон
Какого цвета традиционно борода Деда Мороза?|Белая|Рыжая|Чёрная|Русая
Какой месяц заканчивает год?|Декабрь|Ноябрь|Январь|Февраль
Какой день недели 1 января 2027 года?|Пятница|Понедельник|Среда|Воскресенье
Какой напиток с пузырьками открывают под куранты?|Шампанское|Квас|Морс|Компот
В какой стране Новый год встречают летом?|Австралия|Канада|Япония|Норвегия
Какое островное государство одним из первых встречает Новый год?|Кирибати|Исландия|Куба|Кипр
Из чего делают традиционный имбирный домик?|Из пряничного теста|Из картона|Из сыра|Из глины
Кто в сказке «Морозко» раздаёт подарки?|Морозко|Кощей|Леший|Водяной
Что Снегурочка сделала в сказке, прыгнув через костёр?|Растаяла|Улетела|Уснула|Окаменела
Кто написал пьесу «Снегурочка»?|Островский|Чехов|Гоголь|Тургенев
Как звали почтальона из Простоквашино?|Печкин|Пуговкин|Ложкин|Свечкин
Какая игрушка-гирлянда из бумаги клеится колечками?|Цепь|Фонарь|Веер|Маска
Что украшают разноцветными шарами?|Ёлку|Колодец|Забор|Лодку
Как называется новогодний бал в масках?|Маскарад|Парад|Турнир|Ярмарка
Какой зимний подарок природы лепят в снежки?|Снег|Град|Иней|Туман
Что вырезают из салфеток, чтобы украсить окна?|Снежинки|Кораблики|Самолётики|Лягушек
В каком году люди впервые полетели в космос?|1961|1957|1969|1975
Кто первым полетел в космос?|Юрий Гагарин|Герман Титов|Алексей Леонов|Нил Армстронг
Кто первым ступил на Луну?|Нил Армстронг|Юрий Гагарин|Базз Олдрин|Алексей Леонов
В каком году закончилась Великая Отечественная война?|1945|1941|1944|1950
В каком году была Куликовская битва?|1380|1242|1480|1612
Кто основал Санкт-Петербург?|Пётр I|Иван III|Екатерина II|Александр I
В каком году было Бородинское сражение?|1812|1709|1825|1853
Кто командовал русским войском в Ледовом побоище?|Александр Невский|Дмитрий Донской|Иван Калита|Юрий Долгорукий
Кого называют основателем Москвы?|Юрий Долгорукий|Владимир Мономах|Иван Грозный|Рюрик
В каком году отменили крепостное право в России?|1861|1825|1905|1917
Кто был первым царём всея Руси?|Иван IV|Иван III|Борис Годунов|Михаил Романов
В какой стране построили пирамиды Гизы?|Египет|Мексика|Индия|Греция
Кто открыл Америку в 1492 году?|Колумб|Магеллан|Кук|Васко да Гама
Где зародились Олимпийские игры?|Греция|Италия|Египет|Китай
Какая самая большая страна по площади?|Россия|Канада|Китай|США
Какое самое глубокое озеро в мире?|Байкал|Танганьика|Ладожское|Верхнее
Какая самая высокая гора над уровнем моря?|Эверест|Эльбрус|Килиманджаро|Монблан
Столица Австралии?|Канберра|Сидней|Мельбурн|Перт
Столица Японии?|Токио|Киото|Осака|Нагоя
Какой океан самый большой?|Тихий|Атлантический|Индийский|Северный Ледовитый
Какая планета самая большая в Солнечной системе?|Юпитер|Сатурн|Нептун|Земля
Какую планету называют красной?|Марс|Венера|Меркурий|Уран
Какой газ растения поглощают при фотосинтезе?|Углекислый газ|Кислород|Азот|Водород
Какая химическая формула у воды?|H2O|CO2|O2|NaCl
Сколько костей примерно у взрослого человека?|206|106|306|406
Какое самое крупное животное на Земле?|Синий кит|Африканский слон|Жираф|Белая акула
Кто написал «Сказку о царе Салтане»?|Пушкин|Лермонтов|Толстой|Крылов
Кто написал «Войну и мир»?|Лев Толстой|Достоевский|Тургенев|Чехов
Кто создал периодическую таблицу элементов?|Менделеев|Ломоносов|Павлов|Попов
Кто написал картину «Мона Лиза»?|Леонардо да Винчи|Микеланджело|Рафаэль|Ван Гог
Кто сочинил балет «Щелкунчик»?|Чайковский|Глинка|Прокофьев|Моцарт
Сколько игроков одной команды на поле в футболе?|11|9|10|12`.split('\n').map(s => s.split('|'));

const mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const load = () => { try { return JSON.parse(localStorage.getItem('used')) || []; } catch { return []; } };

// Новый год, история и другие темы; разрешение на повтор спрашиваем один раз
async function findQuestions(repeat) {
  let used = load();
  const picked = mix(BANK.filter(q => !used.includes(q[0]))).slice(0, 15);
  if (picked.length < 15) {
    if (!repeat && !localStorage.getItem('repeatOk')) return {list: null};
    picked.push(...mix(BANK.filter(q => !picked.includes(q))).slice(0, 15 - picked.length)); used = [];
  }
  try { localStorage.setItem('used', JSON.stringify([...used, ...picked.map(q => q[0])])); } catch {}
  return {list: mix(picked), online: true};
}

// Озвучка
let turn = 0;
function say(text) {
  return new Promise(done => {
    if (!window.speechSynthesis) return void setTimeout(done, 1200);
    let timer; const end = () => { clearTimeout(timer); done(); };
    const u = new SpeechSynthesisUtterance(text); u.lang = 'ru-RU'; u.pitch = 1.15; u.rate = 1.05;
    const voice = speechSynthesis.getVoices().filter(v => v.lang.startsWith('ru')).sort((a, b) => /Svetlana|Irina|Milena|Alena/.test(b.name) - /Svetlana|Irina|Milena|Alena/.test(a.name))[0]; if (voice) u.voice = voice;
    u.onend = u.onerror = end; timer = setTimeout(end, 2500 + text.length * 130);
    say.current = u; speechSynthesis.speak(u);
  });
}
const volume = quiet => { if (out) out.gain.value = quiet ? .03 : .15; song.volume = quiet ? .15 : 1; };

// Комната
let peer, code, phase = 'off', QUESTIONS = [], num = 0, options = [], answers = {}, scores = NAMES.map(() => 0);
const avatars = [];
let order = [];
const ICONS = ['⛄', '🎅', '🎄', '🦊', '🐧', '🦌'];
const ava = i => `<span class="fr f-${looks[i]?.frame || 'no'}">${face(i)}</span>`;
const face = i => avatars[i]?.startsWith('data:') ? `<img class="ava" src="${avatars[i]}" alt="">` : `<span class="ava">${avatars[i] || ICONS[i % 6]}</span>`;
const players = new Map(); // соединение -> номер имени
const looks = []; let manual = false;
const nm = i => { const c = looks[i]?.color || ''; return `<span class="${c === 'rainbow' ? 'nm-rainbow' : ''}" style="${c[0] === '#' ? 'color:' + c : ''}">${NAMES[i]}</span>`; };
const safeLook = d => ({color: /^(#[0-9a-f]{6}|rainbow)$/.test(d.color) ? d.color : '', frame: ['ny', 'red', 'ice', 'dark'].includes(d.frame) ? d.frame : ''});
const joined = () => [...players.values()];
const box = () => $('#box');
function send(only) {
  for (const [conn, me] of players) if (!only || conn === only) conn.send({phase, num, me, paused: manual ? 'ведущего' : pausedNames, table: phase === 'end' ? [...new Set([...joined(), ...order])].sort((a, b) => scores[b] - scores[a]).map(i => [NAMES[i], scores[i]]) : null, score: scores[me], count: players.size,
    taken: joined(), question: QUESTIONS[num]?.[0], options: phase === 'answer' || phase === 'result' ? options : [],
    mine: answers[me], name: NAMES[me], right: phase === 'result' ? options.indexOf(QUESTIONS[num][1]) : null});
}
const taken = new Set();
function greet(conn, error = '') { conn.send({phase: 'pick', error}); }
const devices = new Map(), offline = new Set(); // offline: связь пропала, но место за игроком
const awake = () => navigator.wakeLock?.request('screen').catch(() => {}); // не даём экрану гаснуть
const safeAvatar = v => { const a = String(v || ''); return (a.length < 30000 && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(a)) || ICONS.includes(a) ? a : ''; };
function remove(conn, text) { const gone = offline.delete(conn); players.delete(conn); devices.delete(conn); seen.delete(conn); if (!gone) conn.send({phase: 'kicked', text}); }

// Пауза: если у игрока пропала связь, все его ждут
const seen = new Map(), skipped = new Set();
const lost = () => [...offline].filter(c => players.has(c) && !skipped.has(c));
const waitAll = () => new Promise(done => { const check = () => manual || lost().length ? setTimeout(check, 500) : done(); check(); });
const later = (ms, mine, action) => setTimeout(async () => { await waitAll(); if (mine === turn) action(); }, ms);
let pausedNames = '';
function watch() {
  const playing = ['listen', 'answer', 'result'].includes(phase);
  for (const [c] of players) if (Date.now() - (seen.get(c) || 0) > 60000) offline.add(c);
  const names = playing ? lost().map(c => NAMES[players.get(c)]).join(', ') : '';
  if (names === pausedNames) return;
  pausedNames = names;
  $('#pause')?.remove();
  if (names) {
    $('#quiz').insertAdjacentHTML('beforeend', `<div id="pause"><div class="crown">⏸</div><h2>Пауза. Ждём: ${names}</h2><p>Код комнаты: <b>${code}</b></p><button class="act">Продолжить без него</button></div>`);
    $('#pause button').onclick = () => { lost().forEach(c => skipped.add(c)); watch(); };
  }
  send();
  if (!names && phase === 'answer') progress();
}
const back = conn => { seen.set(conn, Date.now()); offline.delete(conn); skipped.delete(conn); };
setInterval(watch, 1000);
function openRoom() {
  code = String(1000 + Math.floor(rnd(9000)));
  peer = new Peer('ny2027-' + code, window.PEER_OPTS);
  peer.on('open', () => { if (phase === 'lobby') lobby(); });
  peer.on('disconnected', () => setTimeout(() => peer.destroyed || peer.reconnect(), 1500));
  peer.on('error', () => { peer.destroy(); if (phase === 'lobby') box().innerHTML = '<h2>Нет связи. Закройте и попробуйте ещё раз.</h2><button class="act" onclick="closeQuiz()">Закрыть</button>'; });
  peer.on('connection', conn => {
    conn.on('open', () => greet(conn));
    conn.on('data', d => {
      if (d.type === 'join') {
        if (players.has(conn)) return send();
        const name = String(d.name || '').replace(/[<>&"'`]/g, '').trim().slice(0, 12);
        const device = String(d.device || '');
        // один телефон — один игрок: прежний вход с этого телефона отключаем
        for (const [old] of players) if (device && devices.get(old) === device) remove(old, 'Ты зашёл ещё раз в другой вкладке');
        let i = NAMES.findIndex(n => n.toLowerCase() === name.toLowerCase());
        if (!name) return greet(conn, 'Напиши своё имя');
        if (joined().includes(i)) return greet(conn, 'Это имя уже занято');
        if (players.size >= 8) return greet(conn, 'В игре уже 8 игроков');
        if (i < 0) { i = NAMES.push(name) - 1; scores[i] = 0; }
        players.set(conn, i); devices.set(conn, device); back(conn); avatars[i] = safeAvatar(d.avatar); looks[i] = safeLook(d); send(); if (phase === 'lobby') lobby();
      } else if (d.type === 'leave' && players.has(conn)) {
        offline.add(conn); remove(conn); if (phase === 'lobby') lobby(); if (phase === 'answer') progress(); send();
      } else if (d.type === 'avatar' && phase === 'lobby' && players.has(conn)) {
        avatars[players.get(conn)] = safeAvatar(d.avatar); looks[players.get(conn)] = safeLook(d); lobby(); send();
      } else if (d.type === 'answer' && phase === 'answer' && !manual && !pausedNames && d.num === num && players.has(conn)) {
        const me = players.get(conn);
        if (answers[me] === undefined) { answers[me] = d.i; order.push(me); send(); progress(); }
      }
    });
    taken.add(conn);
    conn.on('ping', () => { if (players.has(conn)) { back(conn); send(conn); } });
    conn.on('close', () => { if (players.has(conn)) offline.add(conn); taken.delete(conn); if (phase === 'lobby') lobby(); if (phase === 'answer') progress(); });
  });
}
function startQuiz() {
  awake();
  $('#quiz').classList.add('open'); phase = 'lobby'; scores = NAMES.map(() => 0); num = 0;
  box().innerHTML = '<h2>Открываем комнату…</h2><button class="act" onclick="closeQuiz()">Закрыть</button>';
  if (!window.Peer) return void (box().querySelector('h2').textContent = 'Нет интернета: комната не открылась');
  peer && !peer.destroyed ? lobby() : openRoom();
}
function lobby() {
  phase = 'lobby';
  const url = new URL('phone.html', location.href).href;
  box().innerHTML = `<div>Код комнаты</div><div id="code">${code}</div>
    <h2>Игроков: ${players.size}/8</h2><div>${joined().map(i => `<span class="chip">${ava(i)}${nm(i)}<button class="kick" data-i="${i}" aria-label="Удалить игрока">✕</button></span>`).join('') || 'Ждём игроков…'}</div>
    <p>На телефоне откройте этот сайт, нажмите «🎮 Я игрок» и введите код.<br><small>${url}</small></p>
    <button class="act" id="go">Начать</button> <button class="act" onclick="closeQuiz()">Закрыть</button>`;
  box().querySelectorAll('.kick').forEach(k => k.onclick = () => {
    for (const [conn, i] of players) if (i === +k.dataset.i) remove(conn, 'Тебя удалили из комнаты');
    lobby(); send();
  });
  $('#go').disabled = !players.size; $('#go').onclick = begin;
}
async function begin(repeat) {
  manual = false;
  awake();
  phase = 'loading'; send(); const mine = ++turn;
  window.speechSynthesis?.speak(new SpeechSynthesisUtterance(' ')); // разрешаем голос по нажатию
  startMusic();
  box().innerHTML = '<div class="crown">🔎</div><h2>Ищем вопросы в интернете…</h2>';
  const [{list, online}] = await Promise.all([findQuestions(repeat === true), new Promise(r => setTimeout(r, 2000))]);
  if (mine !== turn) return;
  if (!list) { box().innerHTML = '<h2>Новые вопросы закончились. Можно задать прежние?</h2><button class="act" id="yes">Разрешаю повтор</button> <button class="act" onclick="closeQuiz()">Отмена</button>'; $('#yes').onclick = () => { try { localStorage.setItem('repeatOk', '1'); } catch {} begin(true); }; return; }
  box().innerHTML = `<h2>${online ? 'Вопросы найдены! Начинаем!' : 'Интернет-база не ответила, берём запасные'}</h2>`;
  QUESTIONS = list; setTimeout(() => mine === turn && ask(), 1800);
}
async function ask() {
  const mine = ++turn, [q, right, ...wrong] = QUESTIONS[num];
  options = mix([right, ...wrong]); answers = {}; order = []; phase = 'listen'; send(); volume(true);
  box().innerHTML = `<div>Вопрос ${num + 1} из 15</div><h2>${q}</h2><table>${options.map((t, i) => (i % 2 ? '' : '<tr>') + `<td><button class="cell" disabled style="visibility:hidden">${t}</button></td>`).join('')}</table>
    <div id="state">Слушаем…</div><button class="act" id="skip" hidden>Дальше</button> <button class="act" onclick="closeQuiz()">Закрыть</button>`;
  await waitAll(); if (mine !== turn) return;
  await say(q);
  for (const [i, b] of [...box().querySelectorAll('.cell')].entries()) {
    if (mine !== turn) return;
    await waitAll(); if (mine !== turn) return;
    b.style.visibility = ''; await say(`Вариант ${i + 1}. ${options[i]}`);
  }
  if (mine !== turn) return;
  phase = 'answer'; volume(false); $('#skip').hidden = false; $('#skip').onclick = reveal; send(); progress();
}
function progress() {
  const waiting = [...players].filter(([c, i]) => !skipped.has(c) && answers[i] === undefined).map(p => p[1]);
  $('#state').textContent = waiting.length ? 'Ждём: ' + waiting.map(i => NAMES[i]).join(', ') : '';
  if (players.size > offline.size && !waiting.length && !lost().length) reveal();
}
function reveal() {
  if (phase !== 'answer') return;
  phase = 'result'; const mine = ++turn, right = options.indexOf(QUESTIONS[num][1]);
  const first = order.find(i => answers[i] === right);
  order.filter(i => answers[i] === right).forEach(i => { scores[i]++; addPoints(NAMES[i], 1); });
  box().querySelectorAll('.cell')[right].classList.add('yes');
  $('#skip').hidden = true; send();
  later(1500, mine, () => board(first, right));
  later(7500, mine, () => ++num < 15 ? ask() : finish());
}
// Табло: кто нажал первым и у кого сколько баллов
function board(first, right) {
  const list = [...new Set([...joined(), ...order])].sort((a, b) => scores[b] - scores[a]);
  box().innerHTML = `<h2>${first === undefined ? 'Никто не угадал' : '✅ Всем, кто ответил верно, +1 балл'}</h2>
    <div>Правильный ответ: <b>${QUESTIONS[num][1]}</b></div>` + list.map((i, k) => {
    const place = order.indexOf(i);
    return `<div class="row${i === first ? ' first' : ''}" style="animation-delay:${k * .12}s">${ava(i)}<b>${nm(i)}</b>
      <small>${place < 0 ? 'не ответил' : 'нажал ' + (place + 1) + '-м ' + (answers[i] === right ? '✅' : '❌')}</small><em>${scores[i]}</em></div>`;
  }).join('') + '<button class="act" onclick="closeQuiz()">Закрыть</button>';
}
// Салют
function fireworks() {
  for (let k = 0; k < 9; k++) setTimeout(() => {
    if (phase !== 'end') return;
    const X = 10 + rnd(80), Y = 8 + rnd(45), color = `hsl(${rnd(360)} 100% 65%)`;
    for (let i = 0; i < 28; i++) {
      const d = document.createElement('i'), angle = i / 28 * 6.283, r = 60 + rnd(70);
      d.style.cssText = `position:fixed;z-index:9;left:${X}vw;top:${Y}vh;width:7px;height:7px;border-radius:50%;pointer-events:none;background:${color};box-shadow:0 0 10px ${color}`;
      document.body.append(d);
      d.animate([{transform: 'none', opacity: 1}, {transform: `translate(${Math.cos(angle) * r}px,${Math.sin(angle) * r + 50}px)`, opacity: 0}],
        {duration: 1400, easing: 'cubic-bezier(.1,.7,.4,1)'}).onfinish = () => d.remove();
    }
  }, k * 600);
}
function finish() {
  phase = 'end'; stopMusic(); send();
  const played = NAMES.map((n, i) => i).filter(i => scores[i] > 0 || joined().includes(i));
  const top = [...played].sort((a, b) => scores[b] - scores[a]);
  const who = top.filter(i => scores[i] === scores[top[0]]).map(i => NAMES[i]).join(' и ');
  const step = k => top[k] === undefined ? '<div class="step"></div>' :
    `<div class="step s${k + 1}">${k ? '' : '<div class="crown">👑</div>'}${ava(top[k])}<b>${nm(top[k])}</b><div class="block">${['🥇', '🥈', '🥉'][k]}<br>${scores[top[k]]}</div></div>`;
  box().innerHTML = `<h2>🏆 Победа: ${who}!</h2><div class="podium">${step(1)}${step(0)}${step(2)}</div>
    <div>${top.map((i, k) => `<div class="row">${k + 1}. ${ava(i)}<b>${nm(i)}</b><em>${scores[i]}</em></div>`).join('')}</div><h2>🎆 С прошедшим Новым годом!</h2><button class="act" onclick="closeQuiz()">На главную</button>`;
  fireworks();
  say(`Победа! ${who}. С прошедшим Новым годом!`);
}
function closeQuiz() {
  $('#pause')?.remove(); pausedNames = '';
  manual = false; turn++; phase = 'off'; window.speechSynthesis?.cancel(); stopMusic(); send(); $('#quiz').classList.remove('open');
  document.querySelectorAll('.man').forEach(m => m.classList.remove('gone'));
}
// Пауза и досрочное завершение
document.body.insertAdjacentHTML('beforeend', '<div id="bar" hidden><button class="act" id="hold"></button> <button class="act" id="end">🏁 Закончить</button></div>');
setInterval(() => { $('#bar').hidden = !['listen', 'answer', 'result'].includes(phase); $('#hold').textContent = manual ? '▶ Продолжить' : '⏸ Пауза'; }, 300);
$('#hold').onclick = () => { manual = !manual; manual ? speechSynthesis.pause() : speechSynthesis.resume(); send(); };
$('#end').onclick = () => { manual = false; turn++; speechSynthesis.cancel(); speechSynthesis.resume(); $('#pause')?.remove(); pausedNames = ''; finish(); };
const openCave = $('#secret').onclick;
$('#secret').onclick = startQuiz;

// Видео хранится в памяти браузера на этом устройстве
let videoUrl = '';
const useVideo = blob => { if (videoUrl) URL.revokeObjectURL(videoUrl); videoUrl = URL.createObjectURL(blob); $('#video').src = videoUrl; };
const store = (mode, action) => new Promise((done, fail) => {
  const open = indexedDB.open('newyear', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('files');
  open.onerror = () => fail(open.error);
  open.onsuccess = () => {
    const tx = open.result.transaction('files', mode), req = action(tx.objectStore('files'));
    tx.oncomplete = () => done(req.result); tx.onerror = tx.onabort = () => fail(tx.error);
  };
});
store('readonly', s => s.get('video')).then(blob => blob && useVideo(blob)).catch(() => {});
const openRoom2 = () => { $('#note').textContent = 'Загрузи своё видео, и оно появится по кнопке «Видео»'; $('#room').classList.add('open'); };
$('#movie').onclick = () => videoUrl ? openCave() : openRoom2();
$('#leave').onclick = () => $('#room').classList.remove('open');
$('#replace').onclick = () => { $('#back').click(); openRoom2(); };
$('#file').onchange = async e => {
  const file = e.target.files[0]; e.target.value = '';
  if (!file) return;
  $('#note').textContent = 'Сохраняем…';
  useVideo(file);
  let saved = true;
  try { await store('readwrite', s => s.put(file, 'video')); } catch { saved = false; }
  $('#note').textContent = saved ? '✅ Видео сохранено!' : 'Видео будет доступно, пока открыта эта страница';
  setTimeout(() => $('#room').classList.remove('open'), 1800);
};
