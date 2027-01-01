// Объёмный новогодний город (three.js). Без него остаётся прежний плоский фон.
(function () {
  if (!window.THREE) return;
  const T = THREE, G = -22, R = (a, b) => a + Math.random() * (b - a);
  let renderer;
  try { renderer = new T.WebGLRenderer({antialias: true}); } catch { return; }
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(45, 1, .1, 300);
  scene.background = new T.Color(0x0a1438); scene.fog = new T.Fog(0x0a1438, 50, 140);
  renderer.shadowMap.enabled = true; renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const canvas = renderer.domElement; canvas.id = 'd3'; document.body.prepend(canvas);
  scene.add(new T.HemisphereLight(0xbcd4ff, 0x33406a, .75));
  const sun = new T.DirectionalLight(0xfff0d0, .65); sun.position.set(-14, 24, 16); sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left: -30, right: 30, top: 30, bottom: -30}); sun.shadow.mapSize.set(2048, 2048); scene.add(sun);

  const mat = (color, extra) => new T.MeshStandardMaterial({color, roughness: .7, ...extra});
  const add = (geo, color, x = 0, y = 0, z = 0, parent = scene, extra) => {
    const m = new T.Mesh(geo, mat(color, extra)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const ball = (r, c, x, y, z, p, e) => add(new T.SphereGeometry(r, 24, 18), c, x, y, z, p, e);
  const box = (w, h, d, c, x, y, z, p, e) => add(new T.BoxGeometry(w, h, d), c, x, y, z, p, e);
  const cone = (r, h, c, x, y, z, p, n = 20) => add(new T.ConeGeometry(r, h, n), c, x, y, z, p);
  const cyl = (a, b, h, c, x, y, z, p) => add(new T.CylinderGeometry(a, b, h, 12), c, x, y, z, p);
  const group = (x = 0, y = 0, z = 0, parent = scene) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };

  // земля, каток, луна
  add(new T.CircleGeometry(90, 48), 0xe4eefc).rotation.x = -Math.PI / 2;
  add(new T.RingGeometry(3.6, 9.4, 64), 0x9fd4f2, 0, .03, 0, scene, {roughness: .12, metalness: .35}).rotation.x = -Math.PI / 2;
  ball(2.2, 0xfff4c2, 18, 26, -45, scene, {emissive: 0xfff0b0});

  // домики и маленькие ёлки
  const fir = (x, z, s) => { const g = group(x, 0, z); cyl(.2, .25, .8, 0x6b4226, 0, .4, 0, g); [0, 1, 2].forEach(i => { cone(1.3 - i * .3, 1.5, 0x156b48, 0, 1.4 + i * .8, 0, g); cone(.55 - i * .1, .45, 0xf4faff, 0, 2 + i * .8, 0, g); }); g.scale.setScalar(s); };
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * (.62 + i / 15 * 1.76), r = i % 2 ? 22 : 16, g = group(Math.cos(a) * r, 0, Math.sin(a) * r);
    g.lookAt(0, 0, 0);
    box(3.4, 2.6, 3, [0xa8434a, 0x3f6aa8, 0x8a6238, 0x4d8a63][i % 4], 0, 1.3, 0, g);
    cone(2.9, 2, 0xf7fbff, 0, 3.6, 0, g, 4).rotation.y = Math.PI / 4;
    box(.5, 1.3, .5, 0x7a3b30, 1, 3.8, 0, g);
    [-1, 1].forEach(s => box(.75, .75, .1, 0xffd86b, s, 1.6, 1.52, g, {emissive: 0xffb830}));
    box(.7, 1.3, .1, 0x3a2418, 0, .65, 1.52, g);
    fir(Math.cos(a + .11) * (r + 3), Math.sin(a + .11) * (r + 3), R(.9, 1.6));
  }

  // главная ёлка
  const tree = group(); tree.userData.tree = true;
  cyl(.55, .7, 1.6, 0x6b4226, 0, .8, 0, tree);
  [[3.2, 3, 2.6], [2.6, 2.8, 4.2], [2, 2.6, 5.8], [1.35, 2.4, 7.3]].forEach(([r, h, y]) => {
    cone(r, h, 0x14744a, 0, y, 0, tree, 32);
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; cone(.38, .9, 0x17855a, Math.cos(a) * r * .88, y - h / 2 + .15, Math.sin(a) * r * .88, tree, 7).rotation.set(Math.sin(a) * 2.2, 0, -Math.cos(a) * 2.2); }
  });
  const radiusAt = y => 3.2 * (1 - (y - 1.4) / 7.6) + .25;
  const toys = [], lamps = [], colors = [0xe63950, 0xffd23f, 0x4cc9f0, 0xb56ee8, 0xff8c2b];
  const toy = (i, size) => {
    const y = 2 + (i * .618 % 1) * 5.6, a = i * 2.4, r = radiusAt(y), pivot = group(Math.cos(a) * r, y, Math.sin(a) * r, tree);
    cyl(.015, .015, .3, 0xffe29a, 0, -.15, 0, pivot);
    ball(size, colors[i % 5], 0, -.3 - size, 0, pivot, {metalness: .6, roughness: .2});
    toys.push({pivot, x: 0, z: 0, vx: 0, vz: 0});
  };
  for (let i = 0; i < 70; i++) { const y = 1.7 + i / 70 * 6.6, a = i * .75, r = radiusAt(y) + .05; lamps.push(ball(.07, 0xffffff, Math.cos(a) * r, y, Math.sin(a) * r, tree, {emissive: colors[i % 5]})); }
  const star = add(new T.OctahedronGeometry(.6), 0xffe066, 0, 9, 0, tree, {emissive: 0xffc021});
  let shown = 0;
  for (; shown < 14; shown++) toy(shown, .22);
  function decorations() { // игрушки и звезда, купленные за баллы
    let d = {};
    try { d = JSON.parse(localStorage.getItem('tree:' + (JSON.parse(localStorage.getItem('user')) || ''))) || {}; } catch {}
    for (; shown < 14 + (d.toys || 0); shown++) toy(shown, .34);
    star.visible = !!d.star;
  }
  decorations(); setInterval(decorations, 1000);

  // фигуристы с гибкими руками и ногами
  const skaters = [0, 1, 2, 3, 4, 5].map(i => {
    const g = group(), body = group(0, 1.05, 0, g), c = colors[i % 5];
    cyl(.22, .38, .8, c, 0, .4, 0, body); ball(.27, 0xffd9b8, 0, 1.07, 0, body); cone(.27, .4, c, 0, 1.43, 0, body); ball(.09, 0xffffff, 0, 1.66, 0, body);
    const limb = (parent, x, y, color) => {
      const top = group(x, y, 0, parent); cyl(.1, .09, .5, color, 0, -.25, 0, top);
      const low = group(0, -.5, 0, top); cyl(.09, .07, .5, color, 0, -.25, 0, low); return {top, low};
    };
    const legs = [-.18, .18].map(x => limb(body, x, 0, 0x26304f)), arms = [-.34, .34].map(x => limb(body, x, .7, c));
    legs.forEach(l => box(.16, .1, .45, 0xdfe9f5, 0, -.52, .08, l.low));
    return {g, body, legs, arms, a: i * 1.05, r: 4.8 + i % 3 * 1.6, v: R(.32, .55)};
  });

  // снеговики и гравитация
  const things = [];
  function snowman(x, z, scale, y = 0) {
    const g = group(x, y, z), inner = group(0, 0, 0, g), white = 0xffffff;
    ball(1, white, 0, .95, 0, inner); ball(.72, white, 0, 2.35, 0, inner); ball(.52, white, 0, 3.4, 0, inner);
    [-.18, .18].forEach(e => ball(.07, 0x1c2233, e, 3.55, .47, inner));
    cone(.1, .6, 0xff8c2b, 0, 3.4, .75, inner).rotation.x = Math.PI / 2;
    cyl(.62, .62, .1, 0x1c2233, 0, 3.82, 0, inner); cyl(.4, .4, .6, 0x1c2233, 0, 4.15, 0, inner);
    add(new T.TorusGeometry(.5, .14, 10, 24), scale > 1 ? 0xd62839 : 0x2a9d8f, 0, 2.95, 0, inner).rotation.x = Math.PI / 2;
    [-1, 1].forEach(s => cyl(.05, .07, 1.3, 0x6b4226, s * 1.15, 2.6, 0, inner).rotation.z = -s * 1.1);
    g.scale.setScalar(scale);
    const o = {g, inner, vy: 0, squash: 0, phase: R(0, 6)}; g.userData.man = o; things.push(o); return o;
  }
  snowman(-11, 3, 1.3); snowman(11, 3, 1.3);
  const small = [], flying = [], gifts = [];

  // третье лицо и Санта
  let town = false, taps = 0, santa = null;
  const ui = document.createElement('div'); ui.id = 'town'; ui.hidden = true;
  ui.innerHTML = '<button class="act">✕ Выйти</button><p></p>'; document.body.append(ui);
  const hint = () => { ui.querySelector('p').textContent = santa ? '🎅 Санта летит!' : `Нажми на ёлку 5 раз: ${taps}/5`; };
  function view(on) { town = on; taps = 0; ui.hidden = !on; document.body.classList.toggle('town', on); hint(); }
  ui.querySelector('button').onclick = () => view(false);
  function callSanta() {
    const g = group(-40, 14, 0);
    box(2.4, .9, 1.4, 0xc1272d, 0, 0, 0, g); ball(.55, 0xc1272d, -.2, .9, 0, g); ball(.33, 0xffd9b8, -.2, 1.6, 0, g);
    ball(.3, 0xffffff, 0, 1.4, 0, g); cone(.33, .6, 0xc1272d, -.2, 2.1, 0, g); ball(.65, 0x8a5a2f, -1.3, .9, 0, g);
    [2.8, 4.8].forEach(x => { box(1.2, .6, .5, 0x9a6b3f, x, .1, 0, g); ball(.32, 0x9a6b3f, x + .7, .7, 0, g); [-.4, .4].forEach(l => cyl(.07, .07, .7, 0x7a5230, x + l, -.5, 0, g)); });
    ball(.13, 0xff2a2a, 5.85, .7, 0, g, {emissive: 0xff0000});
    santa = {g, dropped: 0}; hint();
  }
  function gift(x, z) {
    const g = group(x, 13, z), c = colors[gifts.length % 5], s = R(.7, 1.2);
    box(s, s, s, c, 0, s / 2, 0, g); box(s * 1.04, s * 1.04, s * .2, 0xffe29a, 0, s / 2, 0, g); box(s * .2, s * 1.04, s * 1.04, 0xffe29a, 0, s / 2, 0, g);
    gifts.push({g, vy: 0}); if (gifts.length > 16) scene.remove(gifts.shift().g);
  }

  // нажатия
  const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0), point = new T.Vector3();
  let held = null, making = null;
  const aim = e => ray.setFromCamera({x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2}, camera);
  canvas.onpointerdown = e => {
    aim(e); canvas.setPointerCapture(e.pointerId);
    let o = ray.intersectObjects(scene.children, true)[0]?.object;
    while (o && !o.userData.man && !o.userData.tree) o = o.parent;
    if (o?.userData.tree) {
      toys.forEach(t => { t.vx += R(-3, 3); t.vz += R(-3, 3); });
      if (!town) view(true); else if (!santa) { taps++; if (taps >= 5) { taps = 0; callSanta(); } else hint(); }
    } else if (o) held = {o: o.userData.man, x: e.clientX, y: e.clientY, moved: false, plane: new T.Plane(new T.Vector3(0, 0, 1), -o.position.z)};
    else if (ray.ray.intersectPlane(ground, point) && point.length() < 40) making = {at: performance.now(), man: snowman(point.x, point.z, .15)};
  };
  canvas.onpointermove = e => {
    if (!held || (!held.moved && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 8)) return;
    held.moved = true; aim(e);
    if (ray.ray.intersectPlane(held.plane, point)) { held.o.g.position.x = point.x; held.o.g.position.y = Math.max(0, point.y - 2); held.o.vy = 0; }
  };
  canvas.onpointerup = canvas.onpointercancel = () => {
    if (held && !held.moved) held.o.vy = 9; // подпрыгнуть
    if (making) {
      const {man, at} = making;
      if (performance.now() - at < 280) { // короткое нажатие: снежок
        things.splice(things.indexOf(man), 1); scene.remove(man.g);
        const from = camera.position.clone().add(new T.Vector3(0, -2, -3)), to = man.g.position, t = .9;
        const b = ball(.3, 0xffffff, from.x, from.y, from.z);
        flying.push({b, v: new T.Vector3((to.x - from.x) / t, (to.y - from.y) / t - G * t / 2, (to.z - from.z) / t)});
      } else {
        man.g.position.y = 3; small.push(man);
        if (small.length > 12) { const old = small.shift(); things.splice(things.indexOf(old), 1); scene.remove(old.g); }
      }
    }
    held = making = null;
  };

  const resize = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  resize(); addEventListener('resize', resize);
  const eye = new T.Vector3(0, 7, 25), look = new T.Vector3(0, 8, 0);
  camera.position.copy(eye);
  let last = performance.now(), time = 0;
  (function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    if (document.querySelector('#quiz.open, #cave.open')) return;
    time += dt;
    const k = 1 - Math.exp(-3 * dt), far = Math.max(1, 1.3 / camera.aspect);
    camera.position.lerp(town ? point.set(Math.sin(time * .12) * 12, 27, 40).multiplyScalar(far) : point.copy(eye).multiplyScalar(far), k);
    look.lerp(point.set(0, town ? 1 : 8, town ? -3 : 0), k); camera.lookAt(look);

    toys.forEach(t => { // маятник
      if (Math.random() < dt * .15) t.vx += R(-2, 2);
      t.vx += (-18 * t.x - .9 * t.vx) * dt; t.vz += (-18 * t.z - .9 * t.vz) * dt;
      t.x += t.vx * dt; t.z += t.vz * dt; t.pivot.rotation.set(t.x, 0, t.z);
    });
    lamps.forEach((l, i) => { l.material.emissiveIntensity = .6 + Math.sin(time * 3 + i) * .6; });
    star.rotation.y = time;

    skaters.forEach(s => {
      s.a += s.v * dt;
      const step = Math.sin(time * 4 + s.r * 3);
      s.g.position.set(Math.cos(s.a) * s.r, Math.abs(step) * .07, Math.sin(s.a) * s.r);
      s.g.rotation.y = -s.a;
      s.body.rotation.set(.18 + step * .05, step * .15, step * .13);
      s.legs.forEach((l, i) => { const p = i ? -step : step; l.top.rotation.set(p * .6, 0, (i ? .12 : -.12) * (1 + p)); l.low.rotation.x = Math.max(0, -p) * .9; });
      s.arms.forEach((m, i) => { const p = i ? step : -step; m.top.rotation.set(p * .7, 0, (i ? 1 : -1) * (.65 + p * .2)); m.low.rotation.x = -.45 - p * .3; });
    });

    things.forEach(o => {
      const p = o.g.position;
      if (held?.o !== o || !held.moved) {
        o.vy += G * dt; p.y += o.vy * dt;
        if (p.y < 0) { p.y = 0; if (o.vy < -3) { o.squash = Math.min(.3, -o.vy * .02); o.vy *= -.35; } else o.vy = 0; }
      }
      o.squash *= Math.exp(-6 * dt);
      const q = o.squash * Math.cos(time * 22);
      o.inner.scale.set(1 + q, 1 - q, 1 + q); o.inner.rotation.z = Math.sin(time * 1.5 + o.phase) * .04;
    });
    if (making) making.man.g.scale.setScalar(Math.min(1.5, .15 + (performance.now() - making.at) / 1500));

    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i]; f.v.y += G * dt; f.b.position.addScaledVector(f.v, dt);
      if (f.b.position.y < .15) { scene.remove(f.b); flying.splice(i, 1); }
    }
    gifts.forEach(f => { f.vy += G * dt; f.g.position.y += f.vy * dt; if (f.g.position.y < 0) { f.g.position.y = 0; f.vy = f.vy < -3 ? -f.vy * .3 : 0; } });
    if (santa) {
      const p = santa.g.position; p.x += 11 * dt; p.y = 13 + Math.sin(time * 2);
      if (santa.dropped < 8 && p.x > -5 + santa.dropped * 1.2) { const a = .35 + santa.dropped * .34; gift(Math.cos(a) * 3.9, Math.sin(a) * 3.9); santa.dropped++; }
      if (p.x > 42) { scene.remove(santa.g); santa = null; hint(); }
    }
    renderer.render(scene, camera);
  })(last);

  document.body.classList.add('d3');
  document.head.insertAdjacentHTML('beforeend', `<style>#d3{position:fixed;inset:0;z-index:0;touch-action:none}
    body.d3 #scene,body.d3 #tree,body.d3 .man{display:none!important}body.d3 #snow{pointer-events:none}
    body.d3 main{pointer-events:none}body.d3 main button{pointer-events:auto}
    body.town main,body.town #login{display:none}#town{position:fixed;inset:12px 12px auto;z-index:8;text-align:right;color:#fff;pointer-events:none}
    #town[hidden]{display:none}#town button{pointer-events:auto}#town p{text-align:center;font-size:22px;text-shadow:0 2px 6px #000}</style>`);
})();
