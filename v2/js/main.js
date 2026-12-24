(function () {
  const W = window.World, C = window.CONTENT, H = W.helpers, $ = (s) => document.querySelector(s);
  const canvas = $('#world'), ctx = canvas.getContext('2d'), track = $('#track');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PAINTS = ['#e8364f', '#ffb81f', '#25b8a6', '#7a5cf0', '#f4f1e6'];
  const DWELL = 1100, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let vw, vh, k, gy, carX, phoneView, zones = [], stops = [], tunnels = [], segs = [], total = 0;
  let cam = 0, target = 0, last = 0, clock = 0, roll = 0, paint = 0, warm = 0, active = -1, city = -1, laidW = 0, laidH = 0;

  /* ---------- text cards ---------- */
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const link = (text, href, cls) => { const a = el('a', cls, text); a.href = href; if (/^http/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
  const cards = C.stops.map((s) => {
    const a = el('article', 'card'); a.setAttribute('aria-label', s.title);
    const top = el('div', 'top'); top.append(el('span', 'when', s.when)); if (C.draft && !s.approved) top.append(el('span', 'draft', 'Placeholder text')); a.append(top);
    a.append(el('h2', '', s.title), el('p', 'job', s.role));
    if (s.points) { const u = el('ul', 'goals'); s.points.forEach((p) => u.append(el('li', '', p))); a.append(u); }
    if (s.list) { const u = el('ul', 'sides'); s.list.forEach((p) => { const li = el('li'); li.append(link(p[0], p[1])); u.append(li); }); a.append(u); }
    if (s.text) a.append(el('p', 'body', s.text));
    if (s.photos) { const d = el('div', 'snaps'); s.photos.forEach((p) => { const im = el('img'); im.src = `photos/${p}.webp`; im.loading = 'lazy'; im.alt = (C.photos.find((q) => q[0] === p) || [])[1] || ''; d.append(im); }); a.append(d); }
    if (s.note) a.append(el('p', 'body', s.note));
    if (s.link) a.append(link(s.link[0], s.link[1], 'more'));
    if (s.actions) { const d = el('div', 'acts'); s.actions.forEach((x) => { const m = x[1].match(/^(form|app):(.*)/); if (!m) return d.append(link(x[0], x[1])); const b = el('button', '', x[0]); b.type = 'button'; b.onclick = () => (m[1] === 'form' ? openForm(m[2]) : openApp(m[2])); d.append(b); }); a.append(d); }
    $('#cards').append(a); return a;
  });

  /* ---------- pictures that hang along the road ---------- */
  const PICS = {}, wanted = new Set([...Object.values(C.boards).flat().map((b) => b[0]), ...C.stops.flatMap((s) => s.art || [])]);
  const pics = Promise.all([...wanted].map((n) => new Promise((ok) => { const im = PICS[n] = new Image(); im.onload = im.onerror = ok; im.src = `photos/${n}.webp`; })));
  const boardArt = {};
  function hang() {
    Object.entries(C.boards).forEach(([place, list]) => { const night = [3, 4].includes(C.cities[C.stops.find((s) => s.place === place).city].art); boardArt[place] = list.map((b) => ({ sprite: W.billboard(PICS[b[0]], b[1], night), pic: b[0] })); });
    C.stops.filter((s) => s.art).forEach((s) => { W.PLACES[s.place] = W.wall(s.art.map((n) => PICS[n])); });
  }
  let hung = []; // every picture in world coordinates, so a click can open it

  /* ---------- layout: lay the cities end to end, with a tunnel between each ---------- */
  function layout() {
    const w = innerWidth, h = canvas.clientHeight || innerHeight; laidW = w; laidH = h;
    phoneView = w < 760 || w / h < 0.85;
    const s = phoneView ? Math.max(w / 640, h / 1500) : h / 900;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (w * h)));
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    k = s * dpr; vw = w / s; vh = h / s; gy = phoneView ? vh * 0.6 : 664; carX = vw * (phoneView ? 0.42 : 0.32);
    zones = []; stops = []; tunnels = []; hung = []; let x = 0;
    const gap = phoneView ? 1050 : 1350, T = vw + 760;
    C.cities.forEach((ct, i) => {
      const mine = C.stops.filter((q) => q.city === i), start = i === 0, finish = i === C.cities.length - 1, wide = phoneView ? 420 : 620;
      // a vista is a gap in the street where a landmark shows: the gate and bridge before a stop, India Gate at the end
      let first = start ? carX + (phoneView ? 720 : 900) : 420 + carX, vista = null, at = 0, n = 0;
      if (ct.art === 3) { const v = 330 + vw * 0.5; first = v + wide / 2 + 260; vista = { x: v, w: wide, mid: v * 0.42 }; }
      // after each stop come its billboards, then the next stop
      let edge = 0; const boards = [];
      const local = mine.map((q) => { const half = W.PLACES[q.place].w / 2; at = n++ ? Math.max(at + gap, edge ? edge + half + 90 : 0) + (q.place === 'bar' ? 900 : 0) : first; edge = 0;
        (boardArt[q.place] || []).forEach((b) => { const x0 = edge || at + half + (phoneView ? 120 : 260); boards.push({ x: x0 + b.sprite.w / 2, sprite: b.sprite, pic: b.pic }); edge = x0 + b.sprite.w + 110; });
        if (q.place === 'bar') vista = { x: at - 680, w: 780, mid: (at - 680) * 0.42 }; return { x: at, sprite: W.PLACES[q.place], art: q.art }; });
      if (finish) { const off = phoneView ? 150 : 300; vista = { x: at + 130, w: 980, mid: (at - carX + vw / 2) * 0.42 + carX + off - vw / 2 }; }
      const len = Math.max(at + (finish ? vw : vw - carX + 50), edge + 40);
      boards.forEach((b) => hung.push({ x: x + b.x, w: b.sprite.w, y0: -b.sprite.h, y1: -76, pic: b.pic }));
      local.forEach((s) => (s.art || []).forEach((p, q) => hung.push({ x: x + s.x - 169 + q * 338, w: 322, y0: -276, y1: -30, pic: p })));
      zones.push(Object.assign(W.buildZone(ct.art, len, local, vw, vista, start, finish, boards), { x0: x }));
      mine.forEach((q, n) => stops.push({ x: x + local[n].x, data: q }));
      x += len;
      if (i < C.cities.length - 1) { tunnels.push({ x, w: T, mid: x + T / 2, to: i + 1 }); x += T; }
    });
    segs = []; let px = 0, at = 0;
    const seg = (type, a, b, len, stop) => { segs.push({ type, a, b, p0: px, p1: px + len, stop }); px += len; };
    stops.forEach((q, i) => { const c = q.x - carX; seg('drive', at, c, (c - at) * (phoneView ? 0.8 : 0.72), i); seg('stop', c, c, q.data.last ? 500 : DWELL, i); q.y = segs[segs.length - 1].p0; at = c; });
    total = px; track.style.height = total + innerHeight + 'px'; warm = 0; drawPanels();
  }
  const ease = (t) => t - (Math.sin(t * Math.PI * 2) / (Math.PI * 2)) * 0.8;
  function locate(y) {
    y = clamp(y, 0, total); const s = segs.find((q) => y <= q.p1) || segs[segs.length - 1], t = clamp((y - s.p0) / (s.p1 - s.p0), 0, 1);
    return { s, t, cam: s.type === 'drive' ? s.a + (s.b - s.a) * ease(t) : s.a };
  }

  /* ---------- drawing ---------- */
  function zoneAt(c) { let i = 0; tunnels.forEach((t) => { if (c + vw / 2 > t.mid) i = t.to; }); return i; }
  function tunnelArt(c, cx) {
    tunnels.forEach((t) => {
      const X = t.x - cx; if (X > vw + 80 || X + t.w < -80) return; const top = -gy, h = gy + 4, name = C.cities[t.to].name;
      H.box(c, X, top, t.w, h, '#1c1729');
      for (let r = 0, y = -60; y > top - 60; y -= 60, r++) for (let q = r % 2 ? 60 : 0; q < t.w; q += 120) { const a = X + q; if (a > -120 && a < vw) H.box(c, a, y, 116, 56, '#241d35'); }
      H.box(c, X, -46, t.w, 46, '#ffb81f'); for (let q = 0; q < t.w; q += 80) { const a = X + q; if (a > -90 && a < vw + 10) H.poly(c, [[a, 0], [a + 40, 0], [a + 66, -46], [a + 26, -46]], W.INK); }
      const ly = Math.max(top + 40, -560); for (let q = 120; q < t.w; q += 330) { const a = X + q; if (a < -220 || a > vw + 60) continue; H.box(c, a, ly, 150, 13, '#ffdf9a', 3); const g = c.createLinearGradient(0, ly, 0, 0); g.addColorStop(0, 'rgba(255,200,110,.3)'); g.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(a, ly + 13); c.lineTo(a + 150, ly + 13); c.lineTo(a + 260, 0); c.lineTo(a - 110, 0); c.fill(); }
      const size = Math.min(150, (vw * 0.86) / (name.length * 0.72)), y = Math.max(-330, top + 200), mid = X + t.w / 2;
      H.label(c, name.toUpperCase(), mid + 5, y + 6, size, W.INK); H.label(c, name.toUpperCase(), mid, y, size, '#fff');
      H.label(c, C.cities[t.to].when.toUpperCase(), mid, y + size * 0.86, size * 0.5, '#ffb81f');
      [[X - 34, 1], [X + t.w - 34, -1]].forEach(([a]) => { H.box(c, a, top - 10, 68, h + 10, '#8d8797', 5); H.shade(c, a + 40, top, 26, h, 0.3); for (let q = -60; q > top; q -= 120) H.box(c, a, q, 68, 5, 'rgba(21,17,31,.35)'); });
    });
  }
  function ringArt(c, cx) {
    stops.forEach((s, i) => { const X = s.x - cx; if (X < -120 || X > vw + 120) return; const p = calm ? 0.5 : 0.5 + Math.sin(clock * 3.4) * 0.5, g = c.createLinearGradient(0, 40, 0, 172);
      g.addColorStop(0, 'rgba(255,214,60,0)'); g.addColorStop(1, `rgba(255,214,60,${0.5 + p * 0.25})`); c.fillStyle = g; c.fillRect(X - 172, 40, 344, 130);
      c.strokeStyle = '#ffd63c'; c.lineWidth = 7; c.beginPath(); c.ellipse(X, 172, 172, 20, 0, 0, Math.PI * 2); c.stroke();
      if (i !== active) { const y = -28 - p * 10; H.poly(c, [[X - 26, y - 34], [X + 26, y - 34], [X, y]], '#ffd63c', 5); } });
  }
  function frame(now) {
    requestAnimationFrame(frame); if (document.hidden || $('#phone').open || $('#photo').open) { last = now; return; }
    step(Math.min(0.05, (now - last) / 1000 || 0.016)); last = now;
  }
  function step(dt) {
    if (!calm) clock += dt;
    pilot(dt);
    const L = locate(scrollY); target = L.cam; const before = cam; cam += (target - cam) * (calm ? 1 : 1 - Math.exp(-dt * 11)); if (Math.abs(target - cam) < 0.2) cam = target;
    const v = cam - before; roll += v / 24;
    // on phones the street slides up to make room for the card
    if (phoneView) { const want = vh * (active >= 0 ? 0.36 : 0.6); gy += (want - gy) * (calm ? 1 : 1 - Math.exp(-dt * 7)); }
    const i = zoneAt(cam), z = zones[i], inT = tunnels.some((t) => cam + carX > t.x && cam + carX < t.x + t.w);
    W.render({ ctx, W: canvas.width, H: canvas.height, k, groundY: gy, zone: z, cam: cam - z.x0, vw, time: clock, wall: (c) => tunnelArt(c, cam), ring: (c) => ringArt(c, cam),
      car: { x: carX, paint: PAINTS[paint], roll, bob: calm ? 0 : Math.sin(cam / 34) * Math.min(1.6, Math.abs(v) / 6), dark: inT ? 1 : 0, s: phoneView ? 0.92 : 1 } });
    if (warm < zones.length) { if (!W.prewarm(zones[warm], k)) warm++; }
    ui(L, i);
  }

  /* ---------- HUD ---------- */
  const starBox = $('#stars'); for (let i = 0; i < 5; i++) starBox.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.1L12 18l-6.3 3.4L7 14.3l-5.2-5 7.1-.9z"/></svg>');
  const road = $('#map .done'), roadLen = road.getTotalLength(), me = $('#map .me'); road.style.strokeDasharray = roadLen;
  { const r = [[8, 10, 34, 20], [8, 38, 26, 26], [104, 8, 30, 22], [110, 38, 20, 22], [150, 52, 22, 22], [206, 8, 40, 20], [212, 84, 34, 14], [60, 52, 30, 14], [44, 8, 18, 12]]; r.forEach((b) => $('#map .blocks').insertAdjacentHTML('beforeend', `<rect x="${b[0]}" y="${b[1]}" width="${b[2]}" height="${b[3]}" rx="2"/>`)); }
  const DOTS = [0, 0.27, 0.5, 0.73, 1], pins = C.cities.map((ct, i) => { const p = road.getPointAtLength(roadLen * DOTS[i]), b = el('button', 'pin'); b.type = 'button'; b.style.left = (p.x / 260) * 100 + '%'; b.style.top = (p.y / 120) * 100 + '%'; b.append(el('span', '', ct.name)); b.setAttribute('aria-label', 'Go to ' + ct.name); b.onclick = () => jump(stops.find((s) => s.data.city === i).y + DWELL * 0.55); $('#map').append(b); return b; });
  let shown = '';
  function ui(L, z) {
    const y = scrollY, title = $('#title'), out = clamp(y / (innerHeight * 0.75), 0, 1); title.style.setProperty('--out', out); title.classList.toggle('gone', out >= 1); document.body.classList.toggle('driving', out > 0.6);
    const s = L.s, i = s.stop, d = C.stops[i]; let card = -1, win = -1;
    if (s.type === 'stop') { if (!d.result || L.t < 0.7) card = i; else win = i; }
    else { if (L.t > 0.9) card = i; if (i > 0 && L.t < (C.boards[C.stops[i - 1].place] ? 0.13 : 0.26) && C.stops[i - 1].result) win = i - 1; }
    active = card;
    const key = card + '/' + win; if (key !== shown) { shown = key; cards.forEach((c, n) => { c.classList.toggle('on', n === card); c.inert = n !== card; }); const p = $('#passed'); p.classList.toggle('on', win >= 0); if (win >= 0) { p.firstChild.textContent = C.stops[win].banner || 'Mission passed'; p.lastChild.textContent = C.stops[win].result; p.classList.toggle('live', !!C.stops[win].banner); } }
    if (card >= 0) { const t = s.type === 'stop' ? L.t : 0; cards[card].querySelectorAll('.goals li').forEach((li, n) => li.classList.toggle('ok', t > 0.12 + n * 0.14)); }
    const done = s.type === 'stop' && L.t > 0.7 ? i + 1 : i; let stars = 0; C.cities.forEach((c, n) => { const lastOf = C.stops.map((q) => q.city).lastIndexOf(n); if (n < 4 ? done > lastOf : s.type === 'stop' && d.last) stars++; });
    if (starBox.dataset.n !== String(stars)) { starBox.dataset.n = stars; [...starBox.children].forEach((c, n) => c.classList.toggle('on', n < stars)); starBox.setAttribute('aria-label', stars + ' of 5 cities cleared'); }
    const from = i > 0 && s.type === 'drive' && L.t < 0.5 ? C.stops[i - 1] : d; $('#year').textContent = from.year;
    if (z !== city) { city = z; $('#city').textContent = C.cities[z].name; pins.forEach((p, n) => p.classList.toggle('here', n === z)); }
    const zs = zones[z], a = clamp((cam + carX - zs.x0) / zs.len, 0, 1), p = z < 4 ? DOTS[z] + (DOTS[z + 1] - DOTS[z]) * a : 1; road.style.strokeDashoffset = roadLen * (1 - p);
    const q = road.getPointAtLength(roadLen * p), q2 = road.getPointAtLength(Math.max(0, roadLen * p - 3)), an = (Math.atan2(q.y - q2.y, q.x - q2.x) * 180) / Math.PI + 90; me.setAttribute('transform', `translate(${q.x} ${q.y}) rotate(${p > 0.01 ? an : 90})`);
    $('#next').hidden = !!(s.type === 'stop' && d.last);
  }

  /* ---------- driving ---------- */
  let auto = null; const keys = new Set();
  function pilot(dt) {
    if (auto) { auto.t += dt / auto.d; const t = clamp(auto.t, 0, 1), e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; scrollTo(0, auto.a + (auto.b - auto.a) * e); if (t >= 1) auto = null; }
    else if (keys.size) scrollBy(0, (keys.has('f') ? 1 : -1) * dt * 1500);
  }
  function drive(y) { if (calm) return scrollTo(0, y); auto = { a: scrollY, b: y, t: 0, d: clamp(Math.abs(y - scrollY) / 800, 1, 6) }; }
  function jump(y) { auto = null; const f = $('#fade'); f.classList.add('on'); setTimeout(() => { scrollTo(0, y); cam = locate(y).cam; setTimeout(() => f.classList.remove('on'), 90); }, calm ? 0 : 260); }
  const next = () => { const q = stops.find((s) => s.y + (s.data.last ? 200 : DWELL * 0.55) > scrollY + 12); if (q) drive(q.y + (q.data.last ? 400 : DWELL * 0.55)); };
  $('#start').onclick = next; $('#next').onclick = next;
  ['wheel', 'touchstart'].forEach((e) => addEventListener(e, () => { auto = null; }, { passive: true }));
  const dir = (e) => (e.key === 'ArrowRight' || e.key === 'd' ? 'f' : e.key === 'ArrowLeft' || e.key === 'a' ? 'b' : '');
  addEventListener('keydown', (e) => { if ($('#phone').open || $('#photo').open || e.metaKey || e.ctrlKey || e.altKey) return; const d = dir(e); if (d) { auto = null; keys.add(d); e.preventDefault(); } if (e.key === 'n') next(); if (e.key === 'h') horn(); });
  addEventListener('keyup', (e) => keys.delete(dir(e))); addEventListener('blur', () => keys.clear());
  let audio; function horn() { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); const t = audio.currentTime, g = audio.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.02); g.gain.setValueAtTime(0.09, t + 0.28); g.gain.linearRampToValueAtTime(0.0001, t + 0.36); g.connect(audio.destination); [392, 494].forEach((f) => { const o = audio.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + 0.4); }); }
  const onCar = (e) => { const s = innerWidth / vw, x = e.clientX / s, y = e.clientY / s - gy; return Math.abs(x - carX) < 140 && y > 55 && y < 185; };
  const onPic = (e) => { const s = innerWidth / vw, x = e.clientX / s + cam, y = e.clientY / s - gy; return hung.find((p) => Math.abs(x - p.x) < p.w / 2 && y > p.y0 && y < p.y1); };
  const photo = $('#photo');
  function enlarge(n) { const im = photo.querySelector('img'), t = (C.photos.find((p) => p[0] === n) || [])[1] || ''; auto = null; im.src = `photos/${n}.webp`; im.alt = t; photo.querySelector('figcaption').textContent = t; photo.showModal(); }
  photo.addEventListener('click', () => photo.close());
  canvas.addEventListener('click', (e) => { if (onCar(e)) { paint = (paint + 1) % PAINTS.length; horn(); } else { const p = onPic(e); if (p) enlarge(p.pic); } });
  canvas.addEventListener('mousemove', (e) => { canvas.style.cursor = onCar(e) ? 'pointer' : onPic(e) ? 'zoom-in' : ''; });

  /* ---------- phone ---------- */
  const phone = $('#phone'), home = $('#home');
  const apps = {
    Photos: () => { const g = el('div', 'grid'); C.photos.forEach((p) => { const b = el('button'), im = el('img'); b.type = 'button'; im.src = `photos/${p[0]}.webp`; im.alt = p[1]; b.append(im); b.onclick = () => enlarge(p[0]); g.append(b); }); return g; },
    Radio: () => { const d = el('div', 'radio'); C.radio.forEach((r) => { d.append(el('h3', '', r[0])); const f = el('iframe'); f.src = 'https://open.spotify.com/embed/playlist/' + r[1]; f.title = r[0] + ' on Spotify'; f.allow = 'encrypted-media'; f.loading = 'lazy'; d.append(f); }); return d; },
    Contact: (topic) => { const box = el('div'); box.append(contactForm(topic)); const u = el('ul', 'people'); C.contact.forEach((c) => { const li = el('li'), a = link('', c[2]); a.append(el('strong', '', c[0]), el('span', '', c[1])); li.append(a); u.append(li); }); box.append(u); return box; },
  };
  function show(name, node, from) { $('#appName').textContent = name; $('#back').hidden = !from; home.replaceChildren(node); home.scrollTop = 0; }
  function menu() { const g = el('div', 'icons'); Object.keys(apps).forEach((n) => { const b = el('button', 'icon ' + n.toLowerCase(), n); b.type = 'button'; b.onclick = () => openApp(n); g.append(b); }); g.append(link('Resume', 'resume.html', 'icon resume')); show('Phone', g); }
  $('#phoneBtn').onclick = () => { auto = null; menu(); phone.showModal(); };
  function openApp(n, arg) { auto = null; show(n, apps[n](arg), 'Phone'); if (!phone.open) phone.showModal(); }
  function openForm(topic) { openApp('Contact', topic); home.querySelector('input').focus(); }
  function contactForm(topic) {
    const f = el('form', 'write'), field = (label, node, name) => { const l = el('label', '', label); node.name = name; node.required = true; l.append(node); f.append(l); return node; };
    const name = field('Your name', el('input'), 'name'); name.autocomplete = 'name'; name.maxLength = 100;
    const mail = field('Your email', el('input'), 'email'); mail.type = 'email'; mail.autocomplete = 'email';
    const pick = field('What is it about?', el('select'), 'topic'); C.form.topics.forEach((t) => { const o = el('option', '', t); o.selected = t === topic; pick.append(o); });
    const msg = field('Message', el('textarea'), 'message'); msg.rows = 4; msg.maxLength = 4000;
    const trap = el('input', 'trap'); trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off'; trap.setAttribute('aria-hidden', 'true');
    const send = el('button', '', 'Send'), note = el('p', 'note'); note.setAttribute('role', 'status'); f.append(trap, send, note);
    f.onsubmit = async (e) => {
      e.preventDefault(); if (trap.value) return;
      if (!C.form.endpoint) { note.textContent = 'This form is not connected yet, so nothing was sent.'; return; }
      send.disabled = true; note.textContent = 'Sending...';
      try { const r = await fetch(C.form.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: name.value, email: mail.value, topic: pick.value, message: msg.value }) }); if (!r.ok) throw new Error(r.status); f.reset(); note.textContent = 'Your message was sent, thank you!'; } catch (err) { note.textContent = 'Something went wrong. Please try again.'; }
      send.disabled = false;
    };
    return f;
  }
  $('#contact').onclick = () => openForm();
  $('#hang').onclick = () => phone.close(); $('#back').onclick = menu;
  phone.addEventListener('click', (e) => { if (e.target === phone) phone.close(); }); phone.addEventListener('close', () => home.replaceChildren());

  /* ---------- title panels: one still from each city ---------- */
  function drawPanels() {
    document.querySelectorAll('.panels canvas').forEach((cv, i) => { const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; const d = Math.min(devicePixelRatio || 1, 2); cv.width = w * d; cv.height = h * d;
      const tall = phoneView ? 620 : 860, kk = (h * d) / tall, pw = w * d / kk, z = zones[i], s = stops.filter((q) => q.data.city === i)[0], ground = tall - (phoneView ? 190 : 215);
      const own = Object.assign({}, z); W.render({ ctx: cv.getContext('2d'), W: cv.width, H: cv.height, k: kk, groundY: ground, zone: own, cam: s.x - z.x0 - pw / 2 + [0, 0, 40, -60, -60][i], vw: pw, time: 3 + i, car: i === 4 ? { x: pw * 0.5, paint: PAINTS[0], roll: 0 } : null }); });
  }

  pics.then(() => { if (total) { hang(); layout(); } }); // slow connections: redraw once every picture is in
  let timer; addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(() => { if (!total) return; if (innerWidth === laidW && Math.abs(canvas.clientHeight - laidH) < 120) return; const at = total ? scrollY / total : 0; layout(); scrollTo(0, at * total); cam = locate(scrollY).cam; }, 150); });
  window.__drive = { stops, step, locate, get total() { return total; }, get stopsNow() { return stops; }, get hung() { return hung; }, get view() { return { cam, vw, gy, carX }; }, DWELL };
  document.fonts.load('40px Bungee').catch(() => {}).then(() => document.fonts.load('600 25px "Barlow Condensed"').catch(() => {})).then(() => Promise.race([pics, new Promise((r) => setTimeout(r, 2500))])).then(() => { hang(); layout(); cam = locate(scrollY).cam; document.body.classList.add('ready'); requestAnimationFrame(frame); if (location.hash === '#contact') openForm(); });
})();
