// Копирует файлы игры из корня проекта в app/windows перед запуском и сборкой
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');

for (const f of fs.readdirSync(root))
  if (/\.(html|js|css|png|webmanifest)$/.test(f)) fs.copyFileSync(path.join(root, f), path.join(__dirname, f));

if (!fs.existsSync(path.join(__dirname, 'index.html'))) {
  console.error('Не найден index.html в ' + root);
  process.exit(1);
}

// mqtt кладём внутрь приложения; без интернета остаётся ссылка на сайт
(async () => {
  const url = 'https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js';
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.status);
    fs.writeFileSync(path.join(__dirname, 'mqtt.min.js'), await res.text());
    const page = path.join(__dirname, 'index.html');
    fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace(url, 'mqtt.min.js'));
  } catch (e) { console.warn('mqtt не скачан: ' + e.message); }
})();
