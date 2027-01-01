// Зимний фон: дома, ёлки, каток с фигуристами и Санта в небе
(function () {
  const many = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
  const house = (x, c) => `<g transform="translate(${x} 390)"><path d="M0 30h70v55H0z" fill="${c}"/><path d="M-8 34L35 0l43 34z" fill="#f4faff"/><path d="M12 45h16v16H12zM44 45h16v16H44z" fill="#ffd86b"/><path d="M29 63h13v22H29z" fill="#3a2418"/></g>`;
  const fir = (x, y) => `<path transform="translate(${x} ${y})" d="M0 0l18 30H8l18 28H10l18 28h-56l18-28h-16l18-28h-10z" fill="#0f4d3a"/>`;
  const skater = (i) => `<g><animateMotion dur="${11 + i * 2}s" begin="-${i * 3}s" repeatCount="indefinite" path="M${400 - 250 + i * 25} ${525 + i * 4}a${250 - i * 25} ${42 - i * 4} 0 1 ${i % 2} ${500 - i * 50} 0a${250 - i * 25} ${42 - i * 4} 0 1 ${i % 2} ${i * 50 - 500} 0"/><g><animateTransform attributeName="transform" type="rotate" values="-9;9;-9" dur="1.4s" repeatCount="indefinite"/><ellipse cy="19" rx="20" ry="4" fill="#0003"/>
    <circle cy="-34" r="8" fill="#ffd9b8"/><path d="M-9-38q9-16 18 0z" fill="${['#e63950', '#ffd23f', '#3ddc97', '#4cc9f0', '#b56ee8'][i]}"/><path d="M-10-26h20l4 22h-28z" fill="${['#e63950', '#f29a2e', '#23b07a', '#2f6fe0', '#9b55dc'][i]}"/>
    <path d="M-5-4l-7 18M5-4l10 15M-9-22l-14 8M9-22l14-8" stroke="#222b45" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M-18 16h12M10 13h12" stroke="#dfe9f5" stroke-width="3"/></g></g>`;
  const santa = `<g class="santa"><path d="M0 22q30 16 62 0l-8-22q-24 12-40 0z" fill="#c1272d"/><circle cx="36" cy="-8" r="9" fill="#ffd9b8"/><path d="M26-4q10 18 20 0z" fill="#fff"/><path d="M26-13q8-18 26-8l-8 8z" fill="#c1272d"/><circle cx="53" cy="-21" r="4" fill="#fff"/><circle cx="12" cy="2" r="12" fill="#7a5a2f"/><path d="M0 30h66q10 0 10-10" stroke="#ffd23f" stroke-width="3" fill="none"/>
    <path d="M60 8L150-2" stroke="#ffd23f"/>${many(2, k => `<g transform="translate(${95 + k * 48} ${-4 - k * 4})" fill="#9a6b3f"><ellipse rx="17" ry="9"/><circle cx="18" cy="-10" r="7"/><path d="M-10 6l-6 14M10 6l8 13M18-17l-4-10M21-17l7-8" stroke="#9a6b3f" stroke-width="3"/>${k ? '<circle cx="25" cy="-9" r="3" fill="#ff3b3b"/>' : ''}</g>`)}</g>`;
  document.body.insertAdjacentHTML('afterbegin', `<svg id="scene" viewBox="0 0 800 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <rect width="800" height="600" fill="url(#sky)"/><defs><linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#050c24"/><stop offset="1" stop-color="#3f62a8"/></linearGradient></defs>
    ${many(60, i => `<circle cx="${(i * 137) % 800}" cy="${(i * 61) % 330}" r="${i % 3 ? 1 : 1.8}" fill="#fff" opacity=".8"/>`)}<circle cx="480" cy="70" r="28" fill="#fff4c2"/>${santa}
    <path d="M0 430q200-70 400-20t400-10v200H0z" fill="#cfe0f5"/>${[60, 150, 250, 480, 570, 690].map((x, i) => house(x, ['#8c3b3b', '#3b5c8c', '#7a5230'][i % 3])).join('')}${[30, 225, 340, 450, 660, 765].map(x => fir(x, 400)).join('')}
    <ellipse cx="400" cy="540" rx="330" ry="70" fill="#a8d8f0" stroke="#fff" stroke-width="8"/>${many(5, skater)}</svg>`);
  document.head.insertAdjacentHTML('beforeend', `<style>#scene{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
    .skater{animation:skate ease-in-out infinite alternate}@keyframes skate{from{transform:translateX(-90px)}to{transform:translateX(90px)}}
    .santa{animation:fly 16s linear infinite}@keyframes fly{from{transform:translate(120px,150px)}to{transform:translate(830px,90px)}}</style>`);
})();
