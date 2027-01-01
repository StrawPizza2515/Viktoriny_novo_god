// Объёмный новогодний город (three.js). Без него остаётся прежний плоский фон.
(function () {
  if (!window.THREE) return;
  const T = THREE, G = -22, R = (a, b) => a + Math.random() * (b - a);
  let renderer;
  try { renderer = new T.WebGLRenderer({antialias: true, powerPreference: 'high-performance'}); } catch { return; }
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(45, 1, .1, 300);
  scene.background = new T.Color(0x0a1438); scene.fog = new T.Fog(0x0a1438, 50, 140);
  renderer.shadowMap.enabled = true; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25)); renderer.shadowMap.autoUpdate = false;
  const canvas = renderer.domElement; canvas.id = 'd3'; document.body.prepend(canvas);
  scene.add(new T.HemisphereLight(0xbcd4ff, 0x33406a, .75));
  const sun = new T.DirectionalLight(0xfff0d0, .65); sun.position.set(-14, 24, 16); sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left: -30, right: 30, top: 30, bottom: -30}); sun.shadow.mapSize.set(1024, 1024); scene.add(sun);

  // ===== материалы: рисунок и блеск подбираются по цвету =====
  const paint = (repeat, draw) => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const p = c.getContext('2d'); p.fillStyle = '#eee'; p.fillRect(0, 0, 128, 128); draw(p);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 4; return t;
  };
  const speck = (n, colors, w, h) => p => { for (let i = 0; i < n; i++) { p.fillStyle = colors[i % colors.length]; p.fillRect(R(0, 128), R(0, 128), w, h); } };
  const cloth = paint(3, p => { for (let i = 0; i < 128; i += 4) { p.fillStyle = 'rgba(0,0,0,.13)'; p.fillRect(i, 0, 1, 128); p.fillRect(0, i, 128, 1); } speck(500, ['#fff', '#ccc'], 2, 2)(p); });
  const wood = paint(1, p => { for (let y = 0; y < 128; y += 32) { p.fillStyle = '#777'; p.fillRect(0, y, 128, 3); for (let i = 0; i < 9; i++) { p.strokeStyle = 'rgba(90,60,30,.35)'; p.beginPath(); p.moveTo(0, y + R(5, 30)); p.bezierCurveTo(40, y + R(3, 32), 85, y + R(3, 32), 128, y + R(5, 30)); p.stroke(); } } });
  const brick = paint(3, p => { for (let row = 0; row < 8; row++) for (let i = -1; i < 4; i++) { p.fillStyle = ['#fff', '#e4e4e4', '#d6d6d6'][(row * 3 + i + 3) % 3]; p.fillRect(i * 32 + row % 2 * 16 + 1, row * 16 + 1, 30, 14); } });
  const fur = paint(2, speck(1800, ['#fff', '#cfd6e4', '#f7f7f7'], 1, 5));
  const needles = paint(4, speck(1500, ['#fff', '#8a8a8a', '#c8c8c8'], 2, 7));
  const leather = paint(2, speck(900, ['#bbb', '#fff', '#ddd'], 3, 3));
  const grain = paint(2, speck(700, ['#fff', '#d8e6fa'], 2, 2));
  const ground3 = paint(60, speck(900, ['#fff', '#d3e2f8', '#fff'], 2, 2));
  const shine = document.createElement('canvas'); shine.width = 256; shine.height = 128;
  const sp = shine.getContext('2d'), fall = sp.createLinearGradient(0, 0, 0, 128);
  [[0, '#33467a'], [.45, '#fff6da'], [.55, '#8a6a45'], [1, '#101830']].forEach(([a, c]) => fall.addColorStop(a, c));
  sp.fillStyle = fall; sp.fillRect(0, 0, 256, 128); sp.fillStyle = '#fff'; for (let i = 0; i < 14; i++) sp.fillRect(i * 19, 30 + i % 4 * 9, 5, 5);
  const env = new T.CanvasTexture(shine); env.mapping = T.EquirectangularReflectionMapping;
  const skins = new Map(), wear = (list, o) => list.forEach(c => skins.set(c, o));
  const tex = (map, roughness, bumpScale) => ({map, bumpMap: map, bumpScale, roughness});
  wear([0xd62839, 0xc1272d, 0x1f5fd0, 0x8a2028, 0x26304f, 0x2a9d8f, 0x1d7268, 0xe63950, 0x4cc9f0, 0xb56ee8, 0xff8c2b], tex(cloth, .95, .02));
  wear([0x6b4226, 0x9a6b3f, 0x8a6238, 0x9a6b43, 0x5a3a22, 0x3a2418], tex(wood, .75, .04));
  wear([0xa8434a, 0x3f6aa8, 0x4d8a63, 0x7b4f8f, 0x7a3b30, 0xd9c7a3], tex(brick, .85, .07));
  wear([0x156b48, 0x14744a, 0x17855a], tex(needles, .9, .08));
  wear([0xf6f8ff, 0x96643c], tex(fur, 1, .05));
  wear([0x8a5a2f], tex(leather, .6, .04));
  wear([0xffffff, 0xf7fbff, 0xf4faff], tex(grain, .55, .02));
  wear([0xd7e5f8], tex(ground3, .65, .06));
  wear([0xffd23f, 0xffe29a], {metalness: .85, roughness: .25, envMap: env});
  const mat = (color, extra) => new T.MeshStandardMaterial({color, roughness: .7, ...skins.get(color), ...(extra?.metalness ? {envMap: env} : {}), ...extra});
  const add = (geo, color, x = 0, y = 0, z = 0, parent = scene, extra) => {
    const m = new T.Mesh(geo, mat(color, extra)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const ball = (r, c, x, y, z, p, e) => add(new T.SphereGeometry(r, 14, 10), c, x, y, z, p, e);
  const box = (w, h, d, c, x, y, z, p, e) => add(new T.BoxGeometry(w, h, d), c, x, y, z, p, e);
  const cone = (r, h, c, x, y, z, p, n = 20) => add(new T.ConeGeometry(r, h, n), c, x, y, z, p);
  const cyl = (a, b, h, c, x, y, z, p) => add(new T.CylinderGeometry(a, b, h, 12), c, x, y, z, p);
  const group = (x = 0, y = 0, z = 0, parent = scene) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g; };

  // земля, каток, луна
  // неровный снег: на катке и дорогах ровно, вокруг бугры и сугробы
  const H = (x, z) => {
    const r = Math.hypot(x, z);
    let free = Math.min(r - 10, Math.abs(r - 27.25) - 2.3); // каток и кольцевая дорога
    for (let i = 0; i < 4; i++) { // дороги от центра
      const a = i * Math.PI / 2 + Math.PI / 4, along = x * Math.cos(a) + z * Math.sin(a);
      if (along > 27) free = Math.min(free, Math.abs(z * Math.cos(a) - x * Math.sin(a)) - 1.6);
    }
    const bumps = Math.sin(x * .55 + Math.sin(z * .3) * 2) * Math.cos(z * .62) + .6 * Math.sin(x * 1.3 - z * .9) + .3 * Math.sin(x * 2.6 + z * 2.1);
    return Math.max(0, Math.min(1, free / 1.5)) * Math.max(0, bumps + .9) * .42;
  };
  // следы на снегу (старые пропадают, когда появляются новые) и полоски от коньков на льду
  const PRINTS = 700, prints = new T.InstancedMesh(new T.CircleGeometry(.17, 10).rotateX(-Math.PI / 2).scale(.75, 1, 1.35),
    new T.MeshBasicMaterial({color: 0x6f89b5, transparent: true, opacity: .75, depthWrite: false}), PRINTS);
  prints.count = 0; prints.frustumCulled = false; scene.add(prints);
  const ice = document.createElement('canvas'); ice.width = ice.height = 1024;
  const ink = ice.getContext('2d'), iceMap = new T.CanvasTexture(ice);
  const sheet = new T.Mesh(new T.PlaneGeometry(19, 19).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({map: iceMap, transparent: true, depthWrite: false}));
  sheet.position.y = .05; scene.add(sheet);
  const last3 = new Map(), probe = new T.Object3D(), up = new T.Vector3(0, 1, 0), slope = new T.Vector3();
  let printNo = 0, fade = 0;
  function trail(g) {
    const p = g.position, was = last3.get(g);
    if (!was) return void last3.set(g, {x: p.x, z: p.z, side: 1});
    if (g === hero && air > 0) { was.x = p.x; was.z = p.z; return; } // в прыжке следов нет
    const dx = p.x - was.x, dz = p.z - was.z, d = Math.hypot(dx, dz), r = Math.hypot(p.x, p.z);
    if (d > 3 || p.z < -90) { was.x = p.x; was.z = p.z; return; } // перенесли в дом или на старт
    const onIce = r > 3.6 && r < 9.4;
    if (d < (onIce ? .08 : .55)) return;
    const nx = -dz / d * .18, nz = dx / d * .18; // в сторону от середины шага
    if (onIce) {
      const px = v => (v + 9.5) / 19 * 1024;
      ink.strokeStyle = 'rgba(255,255,255,.85)'; ink.lineWidth = 3; ink.lineCap = 'round';
      [1, -1].forEach(k => { ink.beginPath(); ink.moveTo(px(was.x + nx * k), px(was.z + nz * k)); ink.lineTo(px(p.x + nx * k), px(p.z + nz * k)); ink.stroke(); });
      iceMap.needsUpdate = true;
    } else if (r > 9.6) {
      was.side *= -1;
      const x = p.x + nx * was.side, z = p.z + nz * was.side;
      slope.set(H(x - .2, z) - H(x + .2, z), .4, H(x, z - .2) - H(x, z + .2)).normalize();
      probe.position.set(x, H(x, z) + .05, z);
      probe.quaternion.setFromUnitVectors(up, slope); probe.rotateY(Math.atan2(dx, dz)); probe.updateMatrix();
      prints.setMatrixAt(printNo, probe.matrix); printNo = (printNo + 1) % PRINTS;
      prints.count = Math.min(PRINTS, prints.count + 1); prints.instanceMatrix.needsUpdate = true;
    }
    was.x = p.x; was.z = p.z;
  }
  function trails(dt) {
    [hero, ...kids.map(k => k.g), ...skaters.map(k => k.g)].forEach(trail);
    fade += dt;
    if (fade > .5) { // линии на льду постепенно тают
      fade = 0; ink.globalCompositeOperation = 'destination-out'; ink.fillStyle = 'rgba(0,0,0,.05)'; ink.fillRect(0, 0, 1024, 1024);
      ink.globalCompositeOperation = 'source-over'; iceMap.needsUpdate = true;
    }
  }
  const snow = new T.PlaneGeometry(180, 180, 150, 150); snow.rotateX(-Math.PI / 2);
  const verts = snow.attributes.position;
  for (let i = 0; i < verts.count; i++) verts.setY(i, H(verts.getX(i), verts.getZ(i)));
  snow.computeVertexNormals();
  add(snow, 0xd7e5f8).castShadow = false;
  // блестящий лёд: отражает нарисованное небо с огнями
  const sky = document.createElement('canvas'); sky.width = 512; sky.height = 256;
  const pen = sky.getContext('2d'), shade = pen.createLinearGradient(0, 0, 0, 256);
  shade.addColorStop(0, '#16306e'); shade.addColorStop(.45, '#dff4ff'); shade.addColorStop(.55, '#5f8fd0'); shade.addColorStop(1, '#0a1438');
  pen.fillStyle = shade; pen.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 40; i++) { pen.fillStyle = ['#ffffff', '#ffe29a', '#ff8a9a', '#9affd0'][i % 4]; pen.beginPath(); pen.arc(R(0, 512), R(45, 115), R(2, 7), 0, 7); pen.fill(); }
  const mirror = new T.CanvasTexture(sky); mirror.mapping = T.EquirectangularReflectionMapping; mirror.encoding = T.sRGBEncoding;
  const rink = add(new T.RingGeometry(3.6, 9.4, 96), 0x6fb6e6, 0, .03, 0, scene, {roughness: .04, metalness: .8, envMap: mirror, envMapIntensity: 1.35, emissive: 0x0c2a4a});
  rink.rotation.x = -Math.PI / 2;
  // искорки, которые переливаются на льду
  const glint = document.createElement('canvas'); glint.width = glint.height = 64;
  const gp = glint.getContext('2d'); gp.strokeStyle = '#fff'; gp.lineWidth = 3;
  gp.beginPath(); gp.moveTo(32, 2); gp.lineTo(32, 62); gp.moveTo(2, 32); gp.lineTo(62, 32); gp.stroke();
  gp.fillStyle = '#fff'; gp.beginPath(); gp.arc(32, 32, 7, 0, 7); gp.fill();
  const glintMap = new T.CanvasTexture(glint), sparks = Array.from({length: 130}, () => {
    const p = new T.Sprite(new T.SpriteMaterial({map: glintMap, transparent: true, depthWrite: false, blending: T.AdditiveBlending}));
    const a = R(0, 6.283), r = R(3.9, 9.1); p.position.set(Math.cos(a) * r, .12, Math.sin(a) * r); p.userData.phase = R(0, 6.283); scene.add(p); return p;
  });
  ball(2.2, 0xfff4c2, 18, 26, -45, scene, {emissive: 0xfff0b0});

  const solids = [{x: 0, z: 0, r: 3.4}, {x: 0, z: -34, r: 3.8}, {x: 0, z: -30.6, r: 1.6}], doors = [];
  const home = (x, z) => { const l = Math.hypot(x, z); solids.push({x, z, r: 2.3}); doors.push({x: x * (1 - 2.9 / l), z: z * (1 - 2.9 / l)}); };

  const colors = [0xe63950, 0xffd23f, 0x4cc9f0, 0xb56ee8, 0xff8c2b];
  // ===== пять видов домов: изба, терем, башенка, пряничный, двухэтажный =====
  let houses = 0;
  function cottage(g, color, h) {
    const kind = houses++ % 5, snow = 0xf7fbff, lit = {emissive: 0xffb830};
    const pane = (x, y, z, w = .75) => { box(w, w, .1, 0xffd86b, x, y, z, g, lit); box(w + .16, .1, .16, snow, x, y - w / 2 - .05, z, g); box(.07, w, .14, 0x6b4226, x, y, z, g); box(w, .07, .14, 0x6b4226, x, y, z, g); };
    const roof = (r, rh, y, n = 4, c = snow) => { cone(r, rh, c, 0, y + rh / 2, 0, g, n).rotation.y = Math.PI / 4; };
    const door = z => { box(.75, 1.4, .1, 0x3a2418, 0, .7, z, g); ball(.06, 0xffd23f, .22, .7, z + .08, g); ball(.22, 0x156b48, 0, 1.2, z + .06, g).scale.z = .3; };
    if (kind === 0) { // изба из брёвен с двускатной крышей
      box(3.4, 2.2, 2.8, 0x8a6238, 0, 1.1, 0, g);
      for (let y = .2; y < 2.2; y += .37) [-1.4, 1.4].forEach(z => cyl(.19, .19, 3.8, 0x9a6b3f, 0, y, z, g).rotation.z = Math.PI / 2);
      [-1, 1].forEach(s => box(2.45, .22, 3.5, snow, s * .93, 2.95, 0, g).rotation.z = -s * .7);
      [1.3, -1.3].forEach(z => { const t = cone(1.9, 1.35, 0x9a6b3f, 0, 2.85, z, g, 3); t.scale.z = .12; t.rotation.y = Math.PI; });
      [-1.05, 1.05].forEach(x => pane(x, 1.3, 1.65)); door(1.62);
    } else if (kind === 1) { // терем с крыльцом и луковкой
      box(3.2, h, 2.8, color, 0, h / 2, 0, g); roof(2.7, 1.5, h);
      cyl(.55, .55, .6, color, 0, h + 1.5, 0, g); ball(.65, 0xffd23f, 0, h + 2.25, 0, g); cone(.3, .8, 0xffd23f, 0, h + 3, 0, g);
      [-.8, .8].forEach(x => cyl(.09, .09, 1.6, 0x6b4226, x, .8, 2.1, g)); box(2, .15, 1, snow, 0, 1.7, 1.85, g);
      [-1.1, 1.1].forEach(x => pane(x, h * .65, 1.45, .65)); door(1.42);
    } else if (kind === 2) { // круглая башенка
      cyl(1.5, 1.65, h + 1, color, 0, (h + 1) / 2, 0, g); cone(2, 2.4, 0x2f6f62, 0, h + 2.2, 0, g); cone(1, 1.15, snow, 0, h + 2.9, 0, g); ball(.18, 0xffd23f, 0, h + 3.55, 0, g);
      [-.65, .65].forEach(x => pane(x, h, 1.55, .55)); door(1.65);
    } else if (kind === 3) { // пряничный домик
      box(3.2, 2.3, 2.8, 0x96643c, 0, 1.15, 0, g); roof(2.8, 2, 2.3, 4, 0x7a3b30);
      for (let i = 0; i < 9; i++) ball(.17, snow, -1.6 + i * .4, 2.3, 1.45, g);
      for (let i = 0; i < 5; i++) ball(.14, colors[i], -.8 + i * .4, 2.75 - Math.abs(i - 2) * .12, 1.3, g);
      [-1, 1].forEach(s => { pane(s * 1, 1.3, 1.45); cyl(.09, .09, 1.5, 0xd62839, s * 1.75, .75, 1.5, g); [.4, .9, 1.4].forEach(y => cyl(.1, .1, .15, snow, s * 1.75, y, 1.5, g)); ball(.2, colors[s + 2], s * 1.75, 1.6, 1.5, g); });
      door(1.42);
    } else { // двухэтажный с балконом
      box(3.6, h + 1.4, 3, color, 0, (h + 1.4) / 2, 0, g); box(3.9, .25, 3.3, snow, 0, h + 1.5, 0, g);
      box(1.6, 1, 1.6, color, -.6, h + 2.1, 0, g); box(1.9, .22, 1.9, snow, -.6, h + 2.7, 0, g);
      box(3, .14, .8, 0x6b4226, 0, 2, 1.85, g); for (let x = -1.4; x <= 1.41; x += .4) box(.08, .6, .08, 0x6b4226, x, 2.35, 2.2, g); box(3, .1, .1, snow, 0, 2.68, 2.2, g);
      [-1.1, 0, 1.1].forEach(x => pane(x, 2.75, 1.55, .65)); [-1.2, 1.2].forEach(x => pane(x, 1.1, 1.55)); door(1.52);
    }
    box(.45, 1.2, .45, 0x7a3b30, 1.15, kind === 4 ? h + 2 : h + .5, -.7, g);
    for (let i = 0; i < 9; i++) ball(.07, colors[i % 5], -1.4 + i * .35, 1.85 - Math.sin(i / 8 * Math.PI) * .2, 1.72, g, {emissive: colors[i % 5]});
  }

  // домики и маленькие ёлки
  const fir = (x, z, s) => { solids.push({x, z, r: s * .8}); const g = group(x, 0, z); cyl(.2, .25, .8, 0x6b4226, 0, .4, 0, g); [0, 1, 2].forEach(i => { cone(1.3 - i * .3, 1.5, 0x156b48, 0, 1.4 + i * .8, 0, g); cone(.55 - i * .1, .45, 0xf4faff, 0, 2 + i * .8, 0, g); }); g.scale.setScalar(s); };
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * (.9 + i / 15 * 1.2), r = i % 2 ? 22 : 16, g = group(Math.cos(a) * r, 0, Math.sin(a) * r);
    g.lookAt(0, 0, 0); home(g.position.x, g.position.z);
    cottage(g, [0xa8434a, 0x3f6aa8, 0x8a6238, 0x4d8a63][i % 4], 2.6);
    fir(Math.cos(a + .11) * (r + 3), Math.sin(a + .11) * (r + 3), R(.9, 1.6));
  }

  // деревня: дороги, два ряда домов, церковь, фонари, заборы
  const road = (geo, x, z, rot) => { const m = add(geo, 0x8d9bb5, x, .02, z); m.rotation.set(-Math.PI / 2, 0, rot); m.castShadow = false; };
  road(new T.RingGeometry(25.5, 29, 96), 0, 0, 0);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; road(new T.PlaneGeometry(24, 2.6), Math.cos(a) * 40, Math.sin(a) * 40, -a); }
  const house = (x, z, color, h) => {
    const g = group(x, 0, z); g.lookAt(0, 0, 0); home(x, z);
    cottage(g, color, h);
  };
  [[33, 20], [43, 28]].forEach(([r, n], row) => {
    for (let i = 0; i < n; i++) {
      const a = (i + .5) / n * Math.PI * 2;
      if (Math.abs(Math.sin(2 * a - Math.PI / 2)) < .2 || (!row && Math.abs(a - Math.PI * 1.5) < .35)) continue;
      house(Math.cos(a) * r, Math.sin(a) * r, [0xa8434a, 0x3f6aa8, 0x8a6238, 0x4d8a63, 0x7b4f8f][(i + row) % 5], R(2.4, 3.8));
    }
  });
  const church = group(0, 0, -34);
  box(5, 4.5, 6, 0xd9c7a3, 0, 2.25, 0, church); cone(4.6, 2.4, 0xf7fbff, 0, 5.7, 0, church, 4).rotation.y = Math.PI / 4;
  box(2.2, 8, 2.2, 0xd9c7a3, 0, 4, 3.4, church); cone(1.9, 3.5, 0x2f6f62, 0, 9.75, 3.4, church, 4).rotation.y = Math.PI / 4;
  ball(.3, 0xffd23f, 0, 11.7, 3.4, church, {emissive: 0xffb000}); box(1.2, 2, .1, 0x3a2418, 0, 1, 4.52, church);
  ball(.55, 0xfff1c0, 0, 6.5, 4.5, church, {emissive: 0xffc850});
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, x = Math.cos(a) * 24.5, z = Math.sin(a) * 24.5; cyl(.08, .11, 2.8, 0x222a3d, x, 1.4, z); solids.push({x, z, r: .2}); ball(.3, 0xffe6a0, x, 3, z, scene, {emissive: 0xffc040}); }
  for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, r = R(49, 60); fir(Math.cos(a) * r, Math.sin(a) * r, R(1.2, 2.4)); }

  // ===== одежда персонажей =====
  const geos = {}, mats = {};
  const part = (key, make, color, x, y, z, p) => { // общие формы и краски, чтобы не тормозило
    const m = new T.Mesh(geos[key] || (geos[key] = make()), mats[color] || (mats[color] = mat(color)));
    m.position.set(x, y, z); p.add(m); return m;
  };
  const dot = (r, c, x, y, z, p) => part('s' + r, () => new T.SphereGeometry(r, 12, 9), c, x, y, z, p);
  const tube = (a, b, h, c, x, y, z, p) => part(['c', a, b, h].join(), () => new T.CylinderGeometry(a, b, h, 16), c, x, y, z, p);
  const slab = (w, h, d, c, x, y, z, p) => part(['b', w, h, d].join(), () => new T.BoxGeometry(w, h, d), c, x, y, z, p);
  const ring = (r, t, c, x, y, z, p) => { const m = part(['t', r, t].join(), () => new T.TorusGeometry(r, t, 8, 24), c, x, y, z, p); m.rotation.x = Math.PI / 2; return m; };
  const FUR = 0xf6f8ff, SKIN = 0xffd9b8, DARK = 0x26304f, GOLD = 0xffd23f;
  function face(p, y, r) {
    [-1, 1].forEach(s => {
      dot(r * .13, 0xffffff, s * r * .34, y + r * .12, r * .9, p);
      dot(r * .07, 0x1c2233, s * r * .34, y + r * .12, r * 1.01, p);
      dot(r * .13, 0xff9a9a, s * r * .55, y - r * .2, r * .77, p);
    });
    [-1, 1].forEach(s => {
      dot(r * .17, SKIN, s * r * .96, y, 0, p).scale.set(.55, 1, .8);
      slab(r * .3, r * .06, r * .06, 0x6b4226, s * r * .34, y + r * .32, r * .9, p).rotation.z = -s * .15;
    });
    dot(r * .12, 0xf0b090, 0, y - r * .06, r * .99, p);
    slab(r * .34, r * .07, r * .08, 0xa8434a, 0, y - r * .36, r * .93, p);
  }
  // o: bottom и h - низ и высота пальто, top и base - радиусы, head и r - голова
  let who = 0;
  function dress(p, o) {
    const {bottom, h, top, base, head, r, coat, accent} = o;
    const n = o.hero ? 0 : ++who, style = o.hero ? 0 : n % 6, hair = [0x8a5a2f, 0x3a2418, 0xe8b04a, 0xb5482a][n % 4];
    const rad = t => base + (top - base) * t, Y = t => bottom + h * t;
    tube(top, base, h, coat, 0, Y(.5), 0, p).castShadow = true;
    ring(base, .065, FUR, 0, Y(.04), 0, p);
    ring(rad(.42) + .01, .04, DARK, 0, Y(.42), 0, p);
    slab(.13, .1, .05, GOLD, 0, Y(.42), rad(.42) + .04, p);
    [.56, .7, .84].forEach(t => dot(.035, GOLD, 0, Y(t), rad(t) + .015, p));
    [-1, 1].forEach(s => slab(.13, .04, .04, accent, s * rad(.24) * .55, Y(.25), rad(.25) * .86, p));
    ring(top + .025, .085, accent, 0, Y(1), 0, p); // шарф
    const end = slab(.13, h * .42, .05, accent, top * .55, Y(.78), rad(.78) + .07, p);
    end.rotation.set(-Math.atan((base - top) / h), 0, .08);
    slab(.15, .05, .06, FUR, top * .53, Y(.57), rad(.57) + .08, p);
    [-1, 1].forEach(s => { dot(.022, GOLD, s * rad(.24) * .55, Y(.22), rad(.22) * .87, p); slab(.16, .07, .05, FUR, s * .09, Y(.92), rad(.92) + .06, p).rotation.z = s * .5; });
    [0, 1, 2].forEach(i => { slab(.3, .035, .02, FUR, 0, Y(.65), -rad(.65) - .01, p).rotation.z = i * Math.PI / 3; });
    [.68, .74].forEach(t => slab(.15, .025, .06, GOLD, top * .55, Y(t), rad(t) + .08, p));
    dot(r, SKIN, 0, head, 0, p).castShadow = true;
    face(p, head, r);
    dot(r * .93, hair, 0, head + r * .06, -r * .16, p); // волосы
    if (n % 3 === 1) { // девочки и женщины: расклешённый подол и косы с бантами
      tube(base * .95, base * 1.35, h * .3, accent, 0, Y(.14), 0, p); ring(base * 1.35, .05, FUR, 0, Y(0), 0, p);
      [-1, 1].forEach(s => { [0, 1, 2].forEach(i => dot(r * (.25 - i * .03), hair, s * r * (.95 + i * .08), head - r * (.25 + i * .34), r * .2, p)); dot(r * .17, 0xe63950, s * r * 1.14, head - r * 1.22, r * .22, p); });
    } else if (n % 5 === 3) { // дедушки: борода и усы
      [-1, 1].forEach(s => dot(r * .26, FUR, s * r * .24, head - r * .36, r * .88, p).scale.set(1.3, .6, .7));
      dot(r * .5, FUR, 0, head - r * .72, r * .55, p).scale.set(1, 1.2, .6);
    }
    if (n && n % 4 === 2) { // очки
      [-1, 1].forEach(s => { ring(r * .22, r * .035, DARK, s * r * .34, head + r * .12, r * 1.08, p).rotation.x = 0; });
      slab(r * .26, r * .05, r * .05, DARK, 0, head + r * .14, r * 1.08, p);
    }
    if (n && n % 5 === 1) { slab(.22, .28, .2, 0x8a5a2f, base + .06, Y(.3), 0, p); ring(.08, .018, GOLD, base + .06, Y(.47), 0, p).rotation.x = 0; } // сумка
    const hat = tube(r * .45, r * .99, r * .62, accent, 0, head + r * .74, -r * .05, p);
    ring(r * .93, r * .17, FUR, 0, head + r * .48, -r * .04, p);
    if (style === 0) { dot(r * .45, accent, 0, head + r * 1.05, -r * .05, p); dot(r * .28, FUR, 0, head + r * 1.52, -r * .05, p); } // шапка с помпоном
    else if (style === 1) [-1, 1].forEach(s => { dot(r * .34, FUR, s * r * .97, head - r * .05, -r * .05, p).scale.set(.6, 1.35, 1); }); // ушанка
    else if (style === 3) { hat.visible = false; tube(r * .62, r * .62, r * .9, DARK, 0, head + r * 1.05, -r * .05, p); tube(r * .65, r * .65, r * .2, accent, 0, head + r * .75, -r * .05, p); } // цилиндр
    else if (style === 4) { hat.visible = false; tube(r * 1.02, r * .88, r * .9, FUR, 0, head + r * .95, -r * .05, p); dot(r * .6, accent, 0, head + r * 1.36, -r * .05, p).scale.y = .4; } // папаха
    else if (style === 5) { hat.visible = false; const k = tube(r * 1.15, r * 1.15, r * .14, accent, 0, head + r * .75, r * .05, p); k.rotation.x = Math.PI / 2; [-.6, 0, .6].forEach(a => dot(r * .13, GOLD, Math.sin(a) * r * 1.05, head + r * .75 + Math.cos(a) * r * 1.05, r * .15, p)); } // кокошник
    else { hat.scale.y = .6; part('k' + r, () => new T.ConeGeometry(r * .7, r * 1.2, 16), coat, 0, head + r * 1.4, -r * .05, p); dot(r * .2, FUR, 0, head + r * 2.03, -r * .05, p); } // колпак
  }
  const mitten = (p, y, color) => { ring(.09, .035, FUR, 0, y + .08, 0, p); dot(.11, color, 0, y, 0, p).scale.set(1, 1.15, 1); };
  const arm = (p, s, y, x, coat, accent) => { const a = group(s * x, y, 0, p); a.rotation.z = s * .38; tube(.085, .1, .66, coat, 0, -.31, 0, a); mitten(a, -.68, accent); };
  const boot = (p, y, color) => { slab(.24, .2, .38, color, 0, y, .06, p); ring(.12, .04, FUR, 0, y + .13, 0, p); slab(.26, .05, .42, DARK, 0, y - .1, .06, p); [.14, .22].forEach(z => slab(.16, .025, .025, GOLD, 0, y + .11, z, p)); };
  const accentOf = c => colors[(colors.indexOf(c) + 2) % 5];

  // жители и машины на кольцевой дороге
  const movers = Array.from({length: 13}, (_, i) => {
    const g = group(), c = [0xe63950, 0xffd23f, 0x4cc9f0, 0xb56ee8, 0xff8c2b][i % 5], car = i < 4, dir = i % 2 ? 1 : -1;
    if (car) { box(1.2, .7, 2.4, c, 0, .65, 0, g); box(1.1, .6, 1.2, 0xbfe4ff, 0, 1.3, -.2, g); [-.65, .65].forEach(x => [-.8, .8].forEach(z => ball(.3, 0x1c2233, x, .3, z, g))); }
    else {
      dress(g, {bottom: .42, h: 1, top: .25, base: .4, head: 1.7, r: .3, coat: c, accent: accentOf(c), style: i % 3});
      [-1, 1].forEach(s => { arm(g, s, 1.3, .3, c, accentOf(c)); tube(.1, .1, .4, DARK, s * .15, .3, 0, g); boot(group(s * .15, 0, 0, g), .1, 0x6b4226); });
    }
    if (!car) { const w = R(.85, 1.25); g.scale.set(w, R(.85, 1.3), w); }
    return {g, car, dir, a: i * 1.7, r: car ? 27.2 + dir * .8 : 25.8 + (i % 3) * 1.4, v: dir * (car ? .22 : R(.035, .06))};
  });

  // герой для прогулки от третьего лица
  const hero = group(0, 0, 13), keys = {}; let heading = Math.PI, target = null;
  dress(hero, {bottom: .5, h: 1.1, top: .3, base: .5, head: 1.95, r: .38, coat: 0x1f5fd0, accent: 0xd62839, hero: true});
  [-1, 1].forEach(s => arm(hero, s, 1.48, .37, 0x1f5fd0, 0xd62839));
  slab(.56, .66, .3, 0x2a9d8f, 0, 1.15, -.55, hero); slab(.4, .26, .08, 0x1d7268, 0, 1.0, -.73, hero); slab(.58, .14, .34, 0x1d7268, 0, 1.45, -.55, hero);
  const feet = [-.2, .2].map(x => { const f = group(x, .25, 0, hero); tube(.13, .12, .46, DARK, 0, .06, 0, f); boot(f, -.14, 0x6b4226); return f; });
  addEventListener('keydown', e => { keys[e.code] = true; }); addEventListener('keyup', e => { keys[e.code] = false; });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  // главная ёлка
  const tree = group(); tree.userData.tree = true;
  cyl(.55, .7, 1.6, 0x6b4226, 0, .8, 0, tree);
  [[3.2, 3, 2.6], [2.6, 2.8, 4.2], [2, 2.6, 5.8], [1.35, 2.4, 7.3]].forEach(([r, h, y]) => {
    cone(r, h, 0x14744a, 0, y, 0, tree, 32);
    for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; cone(.38, .9, 0x17855a, Math.cos(a) * r * .88, y - h / 2 + .15, Math.sin(a) * r * .88, tree, 7).rotation.set(Math.sin(a) * 2.2, 0, -Math.cos(a) * 2.2); }
  });
  const radiusAt = y => 3.2 * (1 - (y - 1.4) / 7.6) + .25;
  const toys = [], lamps = [];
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
    dress(body, {bottom: 0, h: .8, top: .22, base: .38, head: 1.07, r: .27, coat: c, accent: accentOf(c), style: i % 3});
    const limb = (parent, x, y, color) => {
      const top = group(x, y, 0, parent); cyl(.1, .09, .5, color, 0, -.25, 0, top);
      const low = group(0, -.5, 0, top); cyl(.09, .07, .5, color, 0, -.25, 0, low); return {top, low};
    };
    const legs = [-.18, .18].map(x => limb(body, x, 0, 0x26304f)), arms = [-.34, .34].map(x => limb(body, x, .7, c));
    arms.forEach(a => mitten(a.low, -.55, accentOf(c))); legs.forEach(l => ring(.1, .035, FUR, 0, -.4, 0, l.low));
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
    const hat = group(0, 0, 0, inner); cyl(.62, .62, .1, 0x1c2233, 0, 3.82, 0, hat); cyl(.4, .4, .6, 0x1c2233, 0, 4.15, 0, hat);
    add(new T.TorusGeometry(.5, .14, 10, 24), scale > 1 ? 0xd62839 : 0x2a9d8f, 0, 2.95, 0, inner).rotation.x = Math.PI / 2;
    [-1, 1].forEach(s => cyl(.05, .07, 1.3, 0x6b4226, s * 1.15, 2.6, 0, inner).rotation.z = -s * 1.1);
    g.scale.setScalar(scale);
    const o = {g, inner, hat, n: things.length * 2, act: '', t: 9, say: null, vy: 0, squash: 0, phase: R(0, 6)}; g.userData.man = o; things.push(o); return o;
  }
  snowman(-11, 3, 1.3); snowman(11, 3, 1.3);
  function bubble(text) {
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 112;
    x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 112);
    x.fillStyle = '#14264d'; x.font = 'bold 42px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 58, 490);
    const s = new T.Sprite(new T.SpriteMaterial({map: new T.CanvasTexture(c)})); s.scale.set(4.2, .92, 1); s.position.y = 5.4; return s;
  }
  function trick(o) {
    o.act = ['jump', 'hatoff', 'spin', 'throw', 'dance'][o.n++ % 5]; o.t = 0;
    if (o.say) o.g.remove(o.say);
    o.say = bubble(words[Math.floor(Math.random() * words.length)]); o.g.add(o.say);
    if (o.act === 'jump') o.vy = 11;
    if (o.act === 'throw') for (let i = 0; i < 6; i++) {
      const p = o.g.position, side = p.x > 0 ? -1 : 1, own = o, b = ball(.25, 0xffffff, p.x, p.y + 3, p.z);
      flying.push({b, own, v: new T.Vector3(side * R(3, 9), R(6, 12), R(-2, 4))});
    }
  }
  const small = [], flying = [], gifts = [];

  // третье лицо и Санта
  let town = false, taps = 0, santa = null;
  const ui = document.createElement('div'); ui.id = 'town'; ui.hidden = true;
  ui.innerHTML = '<button class="act">✕ Выйти</button><p></p>'; document.body.append(ui);
  const hint = () => { ui.querySelector('p').textContent = santa && !santa.quiet ? '🎅 Дед Мороз летит!' : `Нажми на ёлку 5 раз: ${taps}/5`; };
  function view(on) { inside = null; target = null; if (on === 'walk') { hero.position.set(0, 0, 13); heading = Math.PI; ammo = 0; boost = 0; } bar.hidden = on !== 'walk'; town = on; taps = 0; ui.hidden = !on; document.body.classList.toggle('town', on); hint(); }
  ui.querySelector('button').onclick = () => view(false);
  const stick = (pts, r, color, p) => p.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v => new T.Vector3(...v))), 24, r, 8), mats[color] || (mats[color] = mat(color))));
  function deer(p, x, z, red) {
    const d = group(x, 0, z, p), fur = 0x96643c, legs = [];
    dot(.45, fur, 0, 0, 0, d).scale.set(1.5, .85, .8);
    dot(.25, FUR, -.55, .08, 0, d).scale.set(.8, .9, 1);
    stick([[.45, .1, 0], [.75, .45, 0], [.85, .72, 0]], .14, fur, d);
    dot(.25, fur, .95, .82, 0, d).scale.set(1.2, 1, .9);
    dot(.15, 0xc9a27a, 1.2, .74, 0, d);
    dot(red ? .11 : .07, red ? 0xff2a2a : DARK, 1.35, .76, 0, d);
    [-1, 1].forEach(s => {
      dot(.045, 0x1c2233, 1.12, .92, s * .17, d);
      dot(.09, fur, .82, 1.02, s * .24, d).scale.set(.6, 1.4, .6);
      stick([[.9, 1, s * .1], [.75, 1.35, s * .25], [.95, 1.65, s * .35]], .04, 0xe8d3a8, d);
      stick([[.77, 1.32, s * .23], [.55, 1.55, s * .35]], .03, 0xe8d3a8, d);
      [-.4, .4].forEach(lx => { const l = group(lx, -.2, s * .22, d); tube(.08, .055, .7, fur, 0, -.35, 0, l); tube(.07, .08, .12, DARK, 0, -.72, 0, l); legs.push(l); });
    });
    ring(.24, .05, 0xc1272d, .6, .28, 0, d).rotation.set(0, Math.PI / 2, -.6);
    dot(.08, GOLD, .74, .1, 0, d);
    slab(.6, .06, .74, 0xc1272d, 0, .39, 0, d); [-.4, .4].forEach(z => slab(.62, .08, .05, GOLD, 0, .35, z, d));
    [-.25, 0, .25].forEach(x => dot(.06, GOLD, x, -.38, 0, d));
    return legs;
  }
  function callSanta(quiet) {
    if (santa) scene.remove(santa.g);
    const g = group(-40, 14, 0), red = 0xc1272d, blue = 0x1f5fd0;
    // сани: дно, борта, спинка, загнутые золотые полозья
    slab(2.4, .2, 1.4, 0x8a2028, 0, -.15, 0, g);
    [-.72, .72].forEach(z => {
      slab(2.4, .65, .1, red, 0, .22, z, g); slab(2.46, .09, .14, GOLD, 0, .57, z, g);
      stick([[-1.5, -.55, z], [-1.1, -.85, z], [.9, -.85, z], [1.55, -.6, z], [1.75, -.15, z], [1.5, .05, z], [1.35, -.15, z]], .07, GOLD, g);
      [-.7, .6].forEach(x => tube(.05, .05, .6, GOLD, x, -.55, z, g));
    });
    slab(.15, 1.25, 1.5, red, -1.25, .5, 0, g); slab(.2, .1, 1.56, GOLD, -1.25, 1.15, 0, g); slab(.15, .8, 1.4, red, 1.2, .25, 0, g);
    [-.74, .74].forEach(z => {
      [-.75, 0, .75].forEach((x, i) => { part('star', () => new T.OctahedronGeometry(.22), i === 1 ? GOLD : FUR, x, .22, z * 1.05, g).scale.set(.8, .8, .25); });
      tube(.03, .03, .5, GOLD, 1.25, .85, z, g); g.add(new T.Mesh(new T.SphereGeometry(.16, 12, 9), mat(0xffe29a, {emissive: 0xffb830}))); g.children[g.children.length - 1].position.set(1.25, 1.2, z);
      [-1, -.4, .2, .8].forEach(x => dot(.08, GOLD, x, -.22, z, g));
    });
    // Дед Мороз: шуба, борода, шапка, посох
    const dm = group(.15, 0, 0, g); dm.rotation.y = Math.PI / 2;
    tube(.32, .55, 1.15, red, 0, .6, 0, dm); ring(.53, .09, FUR, 0, .1, 0, dm); ring(.43, .06, GOLD, 0, .65, 0, dm);
    slab(.16, 1.05, .05, FUR, 0, .6, .45, dm).rotation.x = -.2;
    ring(.33, .11, FUR, 0, 1.18, 0, dm);
    dot(.34, SKIN, 0, 1.48, 0, dm); face(dm, 1.48, .34);
    dot(.1, 0xf29a8a, 0, 1.46, .36, dm);
    [-1, 1].forEach(s => { dot(.13, FUR, s * .13, 1.35, .32, dm).scale.set(1.35, .6, .8); dot(.14, FUR, s * .2, 1.18, .27, dm); slab(.16, .05, .06, FUR, s * .13, 1.63, .31, dm); });
    dot(.2, FUR, 0, 1.08, .34, dm); dot(.17, FUR, 0, .88, .4, dm); dot(.12, FUR, 0, .7, .46, dm);
    tube(.18, .36, .45, red, 0, 1.94, -.03, dm); ring(.34, .09, FUR, 0, 1.76, -.02, dm); dot(.18, red, 0, 2.17, -.03, dm); dot(.09, FUR, 0, 2.37, -.03, dm);
    [-1, 1].forEach(s => { stick([[s * .33, 1.05, 0], [s * .55, .8, .15], [s * .45, .75, .55]], .11, red, dm); ring(.12, .045, FUR, s * .45, .75, .55, dm); dot(.13, blue, s * .45, .75, .64, dm); });
    tube(.045, .045, 2.1, 0x9fdcff, .55, 1, .62, dm); part('star', () => new T.OctahedronGeometry(.22), GOLD, .55, 2.15, .62, dm);
    // мешок с подарками
    dot(.6, 0x8a5a2f, -.75, .55, 0, g).scale.set(.85, 1.05, 1); ring(.2, .06, GOLD, -.75, 1.17, 0, g); dot(.22, 0x8a5a2f, -.75, 1.3, 0, g);
    slab(.35, .35, .35, 0x4cc9f0, -.75, .35, .55, g).rotation.y = .5; slab(.08, .37, .37, GOLD, -.75, .35, .55, g).rotation.y = .5;
    // две пары оленей и вожжи
    const legs = [];
    [[3, -.6], [3, .6], [5.1, -.6], [5.1, .6]].forEach(([x, z], i) => legs.push(...deer(g, x, z, i === 3)));
    [-.6, .6].forEach(z => stick([[.5, .75, z * .75], [1.9, .15, z], [3.6, .28, z], [4.4, .1, z], [5.7, .28, z]], .025, GOLD, g));
    g.scale.setScalar(1.15);
    g.traverse(m => { m.castShadow = !!m.isMesh; });
    bake(g);
    santa = {g, legs, quiet, dropped: quiet ? 8 : 0}; if (!quiet) hint();
  }
  function gift(x, z) {
    const g = group(x, 13, z), c = colors[gifts.length % 5], s = R(.7, 1.2);
    box(s, s, s, c, 0, s / 2, 0, g); box(s * 1.04, s * 1.04, s * .2, 0xffe29a, 0, s / 2, 0, g); box(s * .2, s * 1.04, s * 1.04, 0xffe29a, 0, s / 2, 0, g);
    gifts.push({g, vy: 0, end: performance.now() + 60000}); if (gifts.length > 16) scene.remove(gifts.shift().g);
  }

  // ===== игры во дворе: дома внутри, снежки, дети, подарки =====
  let inside = null, ammo = 0, boost = 0, near = null, drop = 5, msgT = 0;
  const pick = a => a[Math.floor(Math.random() * a.length)], people = [], V = () => new T.Vector3();
  const person = (g, words) => { const p = {g, words, hit: 0, say: null}; people.push(p); return p; };
  function kid(x, z, color, s = .7) {
    const g = group(x, 0, z), accent = accentOf(color);
    dress(g, {bottom: .45, h: 1, top: .25, base: .42, head: 1.75, r: .36, coat: color, accent, style: colors.indexOf(color) % 3});
    [-1, 1].forEach(a => { arm(g, a, 1.32, .31, color, accent); tube(.11, .11, .4, DARK, a * .17, .3, 0, g); boot(group(a * .17, 0, 0, g), .1, 0x6b4226); });
    const w = R(.85, 1.2); g.scale.set(s * w, s * R(.85, 1.25), s * w); return g;
  }
  const kids = Array.from({length: 8}, (_, i) => {
    const cx = i < 4 ? -8 : 8, g = kid(cx, 11, colors[i % 5]);
    return {g, cx, to: new T.Vector3(cx, 0, 11), wait: R(1, 4), p: person(g, ['Ой!', 'Ах так?!', 'Лови в ответ!', 'Ха-ха!'])};
  });
  movers.filter(m => !m.car).forEach(m => { m.p = person(m.g, ['Эй!', 'Осторожнее!', 'Ой, холодно!', 'Кто это кинул?']); });
  skaters.forEach(s => person(s.g, ['Ой, упаду!', 'Эй!']));
  person(hero, ['Ой!', 'Попали!']);

  // ===== украшения города =====
  const spinners = [];
  const put = (x, z, r) => { solids.push({x, z, r}); return group(x, H(x, z), z); };
  const bulb = (c, x, y, z, p, r = .12) => { const m = new T.Mesh(geos['l' + r] || (geos['l' + r] = new T.SphereGeometry(r, 8, 6)), mats['l' + c] || (mats['l' + c] = mat(c, {emissive: c}))); m.position.set(x, y, z); p.add(m); return m; };
  // ярмарочные палатки
  [[-8, 21, 0xc1272d], [8, 21, 0x1f5fd0], [20, 12, 0x2a9d8f]].forEach(([x, z, c]) => {
    const g = put(x, z, 1.8); g.lookAt(0, g.position.y, 0);
    slab(2.6, 1, 1.2, 0x9a6b3f, 0, .5, 0, g); [-1.25, 1.25].forEach(a => tube(.06, .06, 2.3, FUR, a, 1.15, .55, g));
    for (let i = 0; i < 6; i++) slab(.47, .12, 1.8, i % 2 ? FUR : c, -1.18 + i * .47, 2.4, .1, g).rotation.x = .25;
    for (let i = 0; i < 5; i++) { dot(.16, colors[i], -.9 + i * .45, 1.15, .2, g); bulb(colors[(i + 1) % 5], -1 + i * .5, 2.1, .95, g); }
  });
  // лавочки вокруг катка
  [200, 250, 290, 340].forEach(deg => {
    const a = deg * Math.PI / 180, g = put(Math.cos(a) * 11.3, Math.sin(a) * 11.3, .9); g.lookAt(0, g.position.y, 0);
    slab(1.8, .12, .6, 0x8a6238, 0, .55, 0, g); slab(1.8, .5, .1, 0x8a6238, 0, .95, -.3, g); slab(1.8, .06, .15, FUR, 0, 1.23, -.3, g);
    [-.75, .75].forEach(x => slab(.12, .55, .5, DARK, x, .27, 0, g));
  });
  // колесо обозрения
  {
    const g = put(-16, 14, 3), wheel = group(0, 6.2, 0, g), cabins = [];
    wheel.userData.moving = true;
    g.rotation.y = Math.PI / 2.7;
    [-1, 1].forEach(s => [-1, 1].forEach(k => { slab(.25, 6.6, .25, 0x8d9bb5, s * 1.4, 3.1, k * .6, g).rotation.z = s * .44; }));
    [-.35, .35].forEach(z => part('wheel', () => new T.TorusGeometry(5, .09, 8, 64), FUR, 0, 0, z, wheel));
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5, x = Math.cos(a) * 5, y = Math.sin(a) * 5;
      slab(5, .07, .07, 0x8d9bb5, x / 2, y / 2, 0, wheel).rotation.z = a;
      bulb(colors[i % 5], x, y, .5, wheel, .18);
      const c = group(x, y, 0, wheel); slab(.9, .6, .6, colors[i % 5], 0, -.55, 0, c); slab(1, .12, .7, FUR, 0, -.12, 0, c); cabins.push(c);
    }
    spinners.push(t => { wheel.rotation.z = t * .18; cabins.forEach(c => { c.rotation.z = -wheel.rotation.z; }); });
  }
  // карусель с лошадками
  {
    const g = put(15, 11, 2.8), turn = group(0, 0, 0, g), horses = [];
    turn.userData.moving = true;
    tube(2.6, 2.7, .35, 0xc1272d, 0, .17, 0, turn); tube(.2, .2, 3.4, GOLD, 0, 1.9, 0, turn);
    part('roof', () => new T.ConeGeometry(2.9, 1.4, 12), 0x1f5fd0, 0, 4.2, 0, turn); ring(2.8, .12, GOLD, 0, 3.55, 0, turn); bulb(0xffd23f, 0, 5, 0, turn, .25);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, h = group(Math.cos(a) * 1.9, 1.2, Math.sin(a) * 1.9, turn), c = colors[i % 5];
      h.rotation.y = -a; tube(.035, .035, 2.4, GOLD, 0, .9, 0, h);
      dot(.3, FUR, 0, 0, 0, h).scale.set(.75, .8, 1.5); dot(.18, FUR, 0, .38, .48, h); slab(.3, .08, .35, c, 0, .24, 0, h);
      [-.3, .3].forEach(z => [-.13, .13].forEach(x => tube(.05, .04, .45, FUR, x, -.35, z, h)));
      bulb(c, Math.cos(a) * 2.75, 3.4, Math.sin(a) * 2.75, turn); horses.push(h);
    }
    spinners.push(t => { turn.rotation.y = t * .5; horses.forEach((h, i) => { h.position.y = 1.2 + Math.sin(t * 2.5 + i * 2) * .25; }); });
  }
  // арка с огнями по дороге к церкви
  {
    const g = group(0, 0, -17);
    part('arch', () => new T.TorusGeometry(3.6, .25, 10, 48, Math.PI), 0x17855a, 0, .8, 0, g);
    [-3.6, 3.6].forEach(x => { tube(.25, .3, 1, 0x17855a, x, .5, 0, g); solids.push({x, z: -17, r: .4}); });
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; bulb(colors[i % 5], Math.cos(a) * 3.6, .8 + Math.sin(a) * 3.6, .28, g, .15); }
  }
  // кучки подарков у главной ёлки
  [[-2.4, 2.2], [2.5, 2], [0, -3.2]].forEach(([x, z], i) => {
    [[0, .7], [.75, .45], [-.65, .5]].forEach(([dx, n], k) => {
      const c = colors[(i + k) % 5]; slab(n, n, n, c, x + dx, n / 2, z, scene);
      slab(n + .02, n + .02, .1, GOLD, x + dx, n / 2, z, scene); slab(.1, n + .02, n + .02, GOLD, x + dx, n / 2, z, scene);
    });
  });

  // одна общая комната для всех домиков
  const room = group(0, 0, -200);
  box(12, .2, 10, 0x9a6b43, 0, -.1, 0, room); box(12, 5, .2, 0xd9b48c, 0, 2.5, -5, room); [-6, 6].forEach(x => box(.2, 5, 10, 0xcaa27c, x, 2.5, 0, room));
  box(4.2, .8, 1.5, 0x2f6fe0, -2.5, .5, -3.6, room); box(4.2, 1.2, .4, 0x2a5cbb, -2.5, 1.4, -4.4, room); [-4.8, -.2].forEach(x => box(.5, 1.2, 1.5, 0x2a5cbb, x, .7, -3.6, room));
  box(2, .15, 1.2, 0x5a3a22, -2.5, .8, -1.4, room); cyl(.15, .15, .8, 0x3a2418, -2.5, .4, -1.4, room); ball(.2, 0xff8c2b, -2.5, 1.07, -1.4, room);
  box(2.4, 2, .6, 0x8a3b32, 3.2, 1, -4.6, room); const fire = cone(.5, 1, 0xff9a1f, 3.2, .7, -4.2, room);
  fire.material.emissive.set(0xff6a00); box(4, .05, 3, 0xb03a48, 0, .03, 0, room);
  cone(1, 2.4, 0x14744a, 4.6, 1.5, 1, room); ball(.2, 0xffe066, 4.6, 2.8, 1, room, {emissive: 0xffc021});

  const bar = document.createElement('div'); bar.id = 'acts'; ui.append(bar);
  const btn = (text, fn) => { const b = document.createElement('button'); b.className = 'act'; b.textContent = text; b.onclick = () => { b.blur(); fn(); }; bar.append(b); return b; };
  const note = t => { ui.querySelector('p').textContent = t; msgT = 3; };
  const door = btn('🚪 Зайти в дом', () => {
    if (inside) { hero.position.set(inside.x, 0, inside.z); inside = null; } else if (near) { inside = near; hero.position.set(0, 0, -198); heading = Math.PI; }
    target = null; camera.position.set(hero.position.x, 8, hero.position.z + 11);
  });
  let making2 = false;
  const make = () => { if (making2 || ammo >= 20) return; making2 = true; note('Леплю снежок…'); setTimeout(() => { making2 = false; ammo++; note('Снежок готов!'); }, 600); };
  const shoot = (from, dx, dz, own) => {
    const b = ball(.22, 0xffffff, from.x + dx * .8, 1.6, from.z + dz * .8);
    flying.push({b, own, v: new T.Vector3(dx * 14, 4, dz * 14)});
  };
  const fling = () => { if (!ammo) return note('Сначала слепи снежок'); ammo--; shoot(hero.position, Math.sin(heading), Math.cos(heading), hero); };
  let air = 0, rise = 0, vx = 0, vz = 0, squash = 0;
  const jump = () => { if (air === 0) { rise = 9; air = .01; } };
  btn('⤴️ Прыжок', jump);
  addEventListener('keydown', e => { if (town === 'walk' && !e.repeat && (e.code === 'KeyJ' || e.code.startsWith('Shift'))) jump(); });
  btn('❄️ Слепить', make); const throwBtn = btn('🎯 Кинуть', fling);
  addEventListener('keydown', e => { if (town !== 'walk' || e.repeat) return; if (e.code === 'KeyE') make(); if (e.code === 'Space') { e.preventDefault(); fling(); } });
  let nearGift = null;
  const open = btn('🎁 Открыть', () => {
    const i = gifts.indexOf(nearGift); if (i < 0) return;
    const p = nearGift.g.position; scene.remove(gifts.splice(i, 1)[0].g);
    if (Math.random() < .05) return note(window.addToy?.() ? '🎄 Игрушка на ёлку! Смотри в «Нарядить»' : '🎄 Игрушка! Но на ёлке уже нет места');
    const n = Math.floor(Math.random() * 4);
    if (n === 0) { ammo = Math.min(20, ammo + 5); note('❄️ Внутри 5 снежков'); }
    if (n === 1) { boost = 10; note('☕ Какао! 10 секунд бегаешь быстрее'); }
    if (n === 2) note(pick(['🍊 Мандарин!', '🍬 Конфеты!', '🧦 Тёплые носки!']));
    if (n === 3) { note('🎆 Салют!'); for (let k = 0; k < 30; k++) flying.push({deco: true, b: ball(.16, pick(colors), p.x, 1, p.z, scene, {emissive: pick(colors)}), v: new T.Vector3(R(-6, 6), R(12, 20), R(-6, 6))}); }
  });
  function react(p) {
    p.hit = 1.5; if (p.say) p.g.remove(p.say);
    p.say = bubble(pick(p.words)); p.say.position.y = 3.4; p.say.scale.multiplyScalar(.7); p.g.add(p.say);
  }
  function smash(o) {
    const p = o.g.position, s = o.g.scale.x;
    for (let k = 0; k < 14; k++) flying.push({deco: true, b: ball(.3 * s, 0xffffff, p.x, R(.5, 3.5) * s, p.z), v: new T.Vector3(R(-5, 5), R(2, 9), R(-5, 5))});
    scene.remove(o.g); things.splice(things.indexOf(o), 1); if (held?.o === o) held = null;
    const i = small.indexOf(o); if (i >= 0) small.splice(i, 1); else setTimeout(() => snowman(p.x, p.z, s), 20000);
  }
  // не даёт проходить сквозь дома, ёлки и снеговиков
  function block(p) {
    [...solids, ...things.map(o => ({x: o.g.position.x, z: o.g.position.z, r: o.g.scale.x}))].forEach(c => {
      const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), min = c.r + .4;
      if (d < min && d > .001) { p.x = c.x + dx / d * min; p.z = c.z + dz / d * min; }
    });
  }
  function play(dt, time) {
    boost -= dt; msgT -= dt; fire.scale.y = 1 + Math.sin(time * 12) * .2;
    if (msgT < 0 && town === 'walk') ui.querySelector('p').textContent = 'Стрелки/WASD или нажатие — идти, E — слепить, пробел — кинуть, Shift — прыжок';
    kids.forEach(k => {
      if (k.p.hit > 0) return;
      const p = k.g.position, dx = k.to.x - p.x, dz = k.to.z - p.z, d = Math.hypot(dx, dz);
      if (d < .6) k.to.set(k.cx + R(-5, 5), 0, 11 + R(-4, 6));
      else { p.x += dx / d * 3.5 * dt; p.z += dz / d * 3.5 * dt; k.g.rotation.y = Math.atan2(dx, dz); block(p); }
      p.y = Math.abs(Math.sin(time * 9 + k.cx)) * .15;
      k.wait -= dt;
      if (k.wait < 0) {
        k.wait = R(2, 5);
        const t = pick([...kids.filter(o => o !== k).map(o => o.g), hero]).position, ax = t.x - p.x, az = t.z - p.z, l = Math.hypot(ax, az);
        if (l < 14 && l > 1) shoot(p, ax / l, az / l, k.g);
      }
    });
    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i], b = f.b.position; if (f.deco) continue;
      const who = people.find(p => p.g !== f.own && p.g.visible && b.y < 3.2 && Math.hypot(b.x - p.g.position.x, b.z - p.g.position.z) < .9);
      const man = !who && things.find(o => o !== f.own && b.y < 4.5 * o.g.scale.x && Math.hypot(b.x - o.g.position.x, b.z - o.g.position.z) < o.g.scale.x);
      if (!who && !man) continue;
      if (who) react(who); else { man.hp = (man.hp ?? 3) - 1; man.squash = .3; if (man.hp <= 0) smash(man); }
      scene.remove(f.b); flying.splice(i, 1);
    }
    people.forEach(p => {
      if (p.hit <= 0) return;
      p.hit -= dt;
      if (p.g !== hero) { p.g.position.y = H(p.g.position.x, p.g.position.z) + Math.max(0, Math.sin((1.5 - p.hit) * 6)) * .6; p.g.rotation.y += dt * 8; }
      if (p.hit <= 0) { p.g.remove(p.say); p.say = null; }
    });
    if (town !== 'walk') return;
    drop -= dt;
    if (drop < 0 && gifts.length < 6) { drop = 8; const a = R(0, 6.28), r = R(10, 22); gift(Math.cos(a) * r, Math.sin(a) * r); }
    const h = hero.position;
    near = doors.find(d => Math.hypot(h.x - d.x, h.z - d.z) < 1.6);
    nearGift = !inside && gifts.find(f => Math.hypot(h.x - f.g.position.x, h.z - f.g.position.z) < 2);
    door.hidden = !(inside || near); door.textContent = inside ? '🚪 Выйти из дома' : '🚪 Зайти в дом';
    open.hidden = !nearGift; throwBtn.textContent = `🎯 Кинуть (${ammo})`;
  }

  // ===== ускорение: склеиваем детали с одинаковым материалом =====
  function fuse(meshes, parent, place) {
    const packs = new Map();
    meshes.forEach(m => {
      const a = m.material;
      if (!m.isMesh || m.isInstancedMesh || !m.visible || !a.isMeshStandardMaterial || a.transparent) return;
      const key = [a.color.getHex(), a.emissive.getHex(), a.roughness, a.metalness, a.map?.uuid, a.envMap?.uuid, m.castShadow, m.receiveShadow].join();
      (packs.get(key) || packs.set(key, []).get(key)).push(m);
    });
    packs.forEach(list => {
      if (list.length < 2) return;
      const pos = [], nor = [], uv = [], index = [];
      list.forEach(m => {
        const g = new T.BufferGeometry().copy(m.geometry).applyMatrix4(place(m)), first = pos.length / 3, n = g.attributes.position.count;
        for (const v of g.attributes.position.array) pos.push(v);
        for (const v of g.attributes.normal.array) nor.push(v);
        for (const v of g.attributes.uv.array) uv.push(v);
        if (g.index) for (const i of g.index.array) index.push(first + i); else for (let i = 0; i < n; i++) index.push(first + i);
        g.dispose();
      });
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geo.setIndex(index);
      const one = new T.Mesh(geo, list[0].material); one.castShadow = list[0].castShadow; one.receiveShadow = list[0].receiveShadow;
      list.forEach(m => m.parent.remove(m)); parent.add(one);
    });
  }
  // для движущихся: склеиваем только внутри каждой подвижной части
  function bake(root, keep = new Set()) {
    const nodes = []; root.traverse(n => nodes.push(n));
    nodes.forEach(n => {
      const own = n.children.filter(m => m.isMesh && !m.children.length && !keep.has(m));
      fuse(own, n, m => { m.updateMatrix(); return m.matrix; });
    });
  }
  {
    const keep = new Set([...lamps, star, fire, rink, sheet]);
    const moving = [hero, tree, ...things.map(o => o.g), ...kids.map(k => k.g), ...skaters.map(k => k.g), ...movers.map(m => m.g)];
    const still = [];
    scene.updateMatrixWorld(true);
    (function walk(n) {
      if (moving.includes(n)) return;
      if (n.userData.moving) { moving.push(n); return; }
      if (n.isMesh && !n.children.length && !keep.has(n)) still.push(n);
      [...n.children].forEach(walk);
    })(scene);
    fuse(still, scene, m => m.matrixWorld); // всё неподвижное: дома, ёлки, дороги, палатки
    moving.forEach(g => bake(g, keep));
  }

  // нажатия
  const ray = new T.Raycaster(), ground = new T.Plane(new T.Vector3(0, 1, 0), 0), point = new T.Vector3();
  let held = null, making = null, frames = 0;
  const aim = e => ray.setFromCamera({x: e.clientX / innerWidth * 2 - 1, y: 1 - e.clientY / innerHeight * 2}, camera);
  canvas.onpointerdown = e => {
    aim(e); canvas.setPointerCapture(e.pointerId);
    let o = ray.intersectObjects(scene.children, true)[0]?.object;
    while (o && !o.userData.man && !o.userData.tree) o = o.parent;
    if (o?.userData.tree) {
      toys.forEach(t => { t.vx += R(-3, 3); t.vz += R(-3, 3); });
      if (town !== 'sky') view('sky'); else if (!santa || santa.quiet) { taps++; if (taps >= 5) { taps = 0; callSanta(); } else hint(); }
    } else if (o) held = {o: o.userData.man, x: e.clientX, y: e.clientY, moved: false, plane: new T.Plane(new T.Vector3(0, 0, 1), -o.position.z)};
    else if (inside) { if (ray.ray.intersectPlane(ground, point) && Math.abs(point.x) < 5.5 && Math.abs(point.z + 200) < 4.5) target = point.clone(); }
    else if (ray.ray.intersectPlane(ground, point) && point.length() < 48) making = {at: performance.now(), man: snowman(point.x, point.z, .15)};
  };
  canvas.onpointermove = e => {
    if (!held || (!held.moved && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 8)) return;
    held.moved = true; aim(e);
    if (ray.ray.intersectPlane(held.plane, point)) { held.o.g.position.x = point.x; held.o.g.position.y = Math.max(0, point.y - 2); held.o.vy = 0; }
  };
  canvas.onpointerup = canvas.onpointercancel = () => {
    if (held && !held.moved) trick(held.o);
    if (making) {
      const {man, at} = making;
      if (performance.now() - at < 280) { // короткое нажатие: идти или снежок
        things.splice(things.indexOf(man), 1); scene.remove(man.g);
        const from = camera.position.clone().add(new T.Vector3(0, -2, -3)), to = man.g.position, t = .9;
        if (town === 'walk') target = to.clone(); else {
        const b = ball(.3, 0xffffff, from.x, from.y, from.z);
        flying.push({b, v: new T.Vector3((to.x - from.x) / t, (to.y - from.y) / t - G * t / 2, (to.z - from.z) / t)}); }
      } else {
        man.g.position.y = 3; man.end = performance.now() + 60000; small.push(man);
        if (small.length > 12) { const old = small.shift(); things.splice(things.indexOf(old), 1); scene.remove(old.g); }
      }
    }
    held = making = null;
  };

  const resize = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  resize(); addEventListener('resize', resize);
  const eye = new T.Vector3(0, 7, 25), look = new T.Vector3(0, 8, 0);
  camera.position.copy(eye);
  let last = performance.now(), time = 0, next = 2;
  (function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    if (!document.body.classList.contains('d3') || document.querySelector('#quiz.open, #cave.open')) return;
    time += dt;
    if (!santa && time > next) { next = time + 16; callSanta(true); }
    const k = 1 - Math.exp(-3 * dt), far = Math.max(1, 1.3 / camera.aspect);
    hero.visible = town === 'walk';
    let walking = false;
    if (town === 'walk') {
      const turn = (keys.ArrowLeft || keys.KeyA ? 1 : 0) - (keys.ArrowRight || keys.KeyD ? 1 : 0);
      let move = (keys.ArrowUp || keys.KeyW ? 1 : 0) - (keys.ArrowDown || keys.KeyS ? 1 : 0);
      if (turn || move) target = null;
      heading += turn * 2.2 * dt;
      if (target) {
        const dx = target.x - hero.position.x, dz = target.z - hero.position.z;
        if (Math.hypot(dx, dz) < .3) target = null;
        else { const want = Math.atan2(dx, dz), d = Math.atan2(Math.sin(want - heading), Math.cos(want - heading)); heading += d * Math.min(1, 6 * dt); move = 1; }
      }
      // разгон и инерция: на снегу останавливаемся быстро, на льду скользим, в прыжке летим по инерции
      const onIce = !inside && Math.hypot(hero.position.x, hero.position.z) > 3.6 && Math.hypot(hero.position.x, hero.position.z) < 9.4;
      const grip = 1 - Math.exp(-(air > 0 ? 1.2 : onIce ? 1.1 : 14) * dt), speed = move * (boost > 0 ? 11 : 7);
      vx += (Math.sin(heading) * speed - vx) * grip; vz += (Math.cos(heading) * speed - vz) * grip;
      hero.position.x += vx * dt; hero.position.z += vz * dt;
      walking = move !== 0 && air === 0;
      // прыжок и сила тяжести
      if (air > 0 || rise > 0) {
        rise += G * dt; air += rise * dt;
        if (air <= 0) { squash = Math.min(.25, -rise * .025); air = rise = 0; }
      }
      squash *= Math.exp(-8 * dt); hero.scale.set(1 + squash, 1 - squash, 1 + squash);
      const h = hero.position;
      if (inside) { h.x = Math.max(-5.4, Math.min(5.4, h.x)); h.z = Math.max(-202.5, Math.min(-195.5, h.z)); }
      else { block(h); if (h.length() > 47) h.setLength(47); }
    }
    hero.rotation.y = heading;
    feet.forEach((f, i) => { f.position.z = walking ? Math.sin(time * 12 + i * Math.PI) * .3 : 0; });
    const hp = hero.position;
    if (inside) point.set(0, 9, -188);
    else if (town === 'walk') point.set(hp.x - Math.sin(heading) * 13, 8, hp.z - Math.cos(heading) * 13);
    else if (town) point.set(Math.sin(time * .12) * 12, 27, 40).multiplyScalar(far);
    else point.copy(eye).multiplyScalar(far);
    camera.position.lerp(point, k);
    if (inside) point.set(0, 1, -200); else if (town === 'walk') point.set(hp.x, 2, hp.z); else point.set(0, town ? 1 : 8, town ? -3 : 0);
    look.lerp(point, k); camera.lookAt(look);
    movers.forEach(m => {
      if (!(m.p?.hit > 0)) m.a += m.v * dt; m.g.position.set(Math.cos(m.a) * m.r, m.car ? 0 : H(Math.cos(m.a) * m.r, Math.sin(m.a) * m.r) + Math.abs(Math.sin(time * 6 + m.r)) * .1, Math.sin(m.a) * m.r);
      m.g.rotation.y = m.dir > 0 ? -m.a : Math.PI - m.a;
    });
    // подарки и слепленные снеговики исчезают через минуту
    const gone = performance.now();
    for (let i = gifts.length - 1; i >= 0; i--) if (gone > gifts[i].end) scene.remove(gifts.splice(i, 1)[0].g);
    for (let i = small.length - 1; i >= 0; i--) if (gone > small[i].end) {
      const old = small.splice(i, 1)[0]; things.splice(things.indexOf(old), 1); scene.remove(old.g); if (held?.o === old) held = null;
    }

    toys.forEach(t => { // маятник
      if (Math.random() < dt * .15) t.vx += R(-2, 2);
      t.vx += (-18 * t.x - .9 * t.vx) * dt; t.vz += (-18 * t.z - .9 * t.vz) * dt;
      t.x += t.vx * dt; t.z += t.vz * dt; t.pivot.rotation.set(t.x, 0, t.z);
    });
    lamps.forEach((l, i) => { l.material.emissiveIntensity = .6 + Math.sin(time * 3 + i) * .6; });
    star.rotation.y = time;
    spinners.forEach(f => f(time));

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
        const floor = H(p.x, p.z);
        if (p.y < floor) { p.y = floor; if (o.vy < -3) { o.squash = Math.min(.3, -o.vy * .02); o.vy *= -.35; } else o.vy = 0; }
      }
      o.squash *= Math.exp(-6 * dt);
      const q = o.squash * Math.cos(time * 22);
      o.inner.scale.set(1 + q, 1 - q, 1 + q); o.t += dt;
      o.inner.rotation.z = o.act === 'dance' && o.t < 1.6 ? Math.sin(o.t * 16) * .25 : Math.sin(time * 1.5 + o.phase) * .04;
      o.inner.rotation.y = o.act === 'spin' && o.t < .9 ? o.t / .9 * Math.PI * 4 : 0;
      const off = o.act === 'hatoff' && o.t < 1.8 ? Math.sin(o.t / 1.8 * Math.PI) : 0;
      o.hat.position.y = off * 1.6; o.hat.rotation.z = off * .25;
      if (o.say && o.t > 1.8) { o.g.remove(o.say); o.say = null; }
    });
    if (making) making.man.g.scale.setScalar(Math.min(1.5, .15 + (performance.now() - making.at) / 1500));

    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i]; f.v.y += G * dt; f.b.position.addScaledVector(f.v, dt);
      if (f.b.position.y < H(f.b.position.x, f.b.position.z) + .15) { scene.remove(f.b); flying.splice(i, 1); }
    }
    gifts.forEach(f => { f.vy += G * dt; f.g.position.y += f.vy * dt; const floor = H(f.g.position.x, f.g.position.z); if (f.g.position.y < floor) { f.g.position.y = floor; f.vy = f.vy < -3 ? -f.vy * .3 : 0; } });
    if (santa) {
      const p = santa.g.position; p.x += 11 * dt; p.y = 13 + Math.sin(time * 2);
      santa.legs.forEach((l, i) => { l.rotation.z = Math.sin(time * 9 + (i % 4 < 2 ? 0 : 2.2) + (i >> 2)) * .6; });
      if (santa.dropped < 8 && p.x > -5 + santa.dropped * 1.2) { const a = .35 + santa.dropped * .34; gift(Math.cos(a) * 3.9, Math.sin(a) * 3.9); santa.dropped++; }
      if (p.x > 42) { scene.remove(santa.g); santa = null; hint(); }
    }
    play(dt, time);
    if (town !== 'walk') { air = rise = vx = vz = squash = 0; hero.scale.set(1, 1, 1); }
    hero.position.y = (inside ? 0 : H(hero.position.x, hero.position.z)) + air;
    kids.forEach(k => { if (!people.some(p => p.g === k.g && p.hit > 0)) k.g.position.y = H(k.g.position.x, k.g.position.z); });
    trails(dt);
    sparks.forEach(p => { const v = Math.max(0, Math.sin(time * 2.2 + p.userData.phase)) ** 6; p.scale.setScalar(.01 + v * .55); p.material.opacity = v; });
    renderer.shadowMap.needsUpdate = (frames++ & 1) === 0; // тени через кадр
    renderer.render(scene, camera);
  })(last);

  // переключатель 2D / 3D
  const sw = document.createElement('button'); sw.className = 'act';
  const walk = document.createElement('button'); walk.className = 'act'; walk.textContent = '🚶 Гулять по городу'; walk.onclick = () => view('walk');
  const mode = on => { walk.hidden = !on; document.body.classList.toggle('d3', on); sw.textContent = on ? '🖼 2D фон' : '✨ 3D фон'; };
  sw.onclick = () => { const on = !document.body.classList.contains('d3'); mode(on); };
  document.querySelector('main').append(' ', sw, ' ', walk);
  mode(false); // при каждом открытии сначала 2D
  document.head.insertAdjacentHTML('beforeend', `<style>#d3{position:fixed;inset:0;z-index:0;touch-action:none}
    body.d3 #scene,body.d3 #tree,body.d3 .man{display:none!important}body:not(.d3) #d3{display:none!important}body.d3 #snow{pointer-events:none}
    body.d3 main{pointer-events:none}body.d3 main button{pointer-events:auto}
    body.town main,body.town #login{display:none}#town{position:fixed;inset:12px 12px auto;z-index:8;text-align:right;color:#fff;pointer-events:none}
    #town[hidden]{display:none}#acts{position:fixed;left:0;right:0;bottom:16px;text-align:center}#acts[hidden],#acts [hidden]{display:none}#acts button{margin:4px}#town button{pointer-events:auto}#town p{text-align:center;font-size:22px;text-shadow:0 2px 6px #000}</style>`);
})();
