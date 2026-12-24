/* The world: five cities drawn as vector art on a canvas.
   Units: y = 0 is the kerb line, negative is up. One unit is one pixel at scale 1. */
(function () {
  const INK = '#15111f';
  const TAU = Math.PI * 2;

  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- drawing helpers ---------- */
  function poly(c, pts, fill, line) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (line) { c.strokeStyle = INK; c.lineWidth = line; c.lineJoin = 'round'; c.stroke(); }
  }
  function box(c, x, y, w, h, fill, line) {
    if (fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
    if (line) { c.strokeStyle = INK; c.lineWidth = line; c.lineJoin = 'round'; c.strokeRect(x, y, w, h); }
  }
  function disc(c, x, y, r, fill, line) {
    c.beginPath(); c.arc(x, y, r, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (line) { c.strokeStyle = INK; c.lineWidth = line; c.stroke(); }
  }
  function line(c, pts, col, w) {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
  function arch(c, x, y, w, h, fill, lw) {
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h + w / 2);
    c.arc(x + w / 2, y - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y); c.closePath();
    c.fillStyle = fill; c.fill();
    if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); }
  }
  function dome(c, x, y, r, h, fill, lw) {
    c.beginPath(); c.moveTo(x - r, y);
    c.bezierCurveTo(x - r * 1.25, y - h * 0.62, x - r * 0.25, y - h * 0.8, x, y - h);
    c.bezierCurveTo(x + r * 0.25, y - h * 0.8, x + r * 1.25, y - h * 0.62, x + r, y);
    c.closePath(); c.fillStyle = fill; c.fill();
    if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(); }
  }
  function label(c, s, x, y, size, col, font, max) {
    c.font = size + 'px ' + (font || 'Bungee') + ', Impact, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col;
    c.fillText(s, x, y, max);
  }
  const shade = (c, x, y, w, h, a) => { c.fillStyle = `rgba(21,17,31,${a})`; c.fillRect(x, y, w, h); };

  /* A sprite is drawn once to its own canvas, then stamped every frame. */
  function sprite(w, h, draw, below = 8) { return { w, h, below, draw, img: null, k: 0 }; }
  function stamp(c, sp, x, y, k, z = 1) {
    if (!sp.img || sp.k !== k) {
      const pad = 8, im = document.createElement('canvas');
      im.width = Math.ceil((sp.w + pad * 2) * k); im.height = Math.ceil((sp.h + sp.below + pad) * k);
      const g = im.getContext('2d');
      g.scale(k, k); g.translate(pad + sp.w / 2, sp.h + pad); sp.draw(g);
      sp.img = im; sp.k = k; sp.pad = pad;
    }
    c.drawImage(sp.img, x - (sp.w / 2 + sp.pad) * z, y - (sp.h + sp.pad) * z, (sp.img.width / k) * z, (sp.img.height / k) * z);
  }

  /* ---------- street furniture ---------- */
  function building(o) {
    const F = 78, r = rng(o.seed || 1);
    const h = o.floors * F + (o.shop ? 96 : 30), w = o.w, extra = 110;
    return sprite(w + 24, h + extra, (c) => {
      const L = -w / 2;
      if (o.roof === 'tank') {
        const tx = L + w * 0.68;
        line(c, [[tx - 18, -h], [tx - 14, -h - 36]], INK, 5); line(c, [[tx + 18, -h], [tx + 14, -h - 36]], INK, 5);
        box(c, tx - 24, -h - 80, 48, 46, '#7a4a35', 4);
        for (let i = -14; i < 20; i += 10) line(c, [[tx + i, -h - 78], [tx + i, -h - 36]], '#573224', 2);
        poly(c, [[tx - 29, -h - 80], [tx, -h - 102], [tx + 29, -h - 80]], '#4a2b20', 4);
      }
      if (o.roof === 'pitch') poly(c, [[L - 8, -h], [L + 22, -h - 74], [-L - 22, -h - 74], [-L + 8, -h]], o.roofCol || '#8d3b2e', 4);
      if (o.roof === 'gable') poly(c, [[L - 14, -h + 4], [0, -h - 92], [-L + 14, -h + 4]], o.roofCol || '#6b3a2a', 4);
      if (o.roof === 'dish') {
        line(c, [[L + 40, -h], [L + 40, -h - 30]], INK, 4);
        c.beginPath(); c.arc(L + 40, -h - 34, 17, 0.5, 3.6); c.closePath(); c.fillStyle = '#e9e2d0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
        box(c, L + w * 0.55, -h - 44, 50, 44, '#26262e', 4);
      }
      box(c, L, -h, w, h, o.wall, 5);
      shade(c, L + w * 0.74, -h + 2, w * 0.26 - 2, h - 4, 0.2);
      box(c, L - 7, -h - 6, w + 14, 14, o.trim, 4);
      const n = Math.max(2, Math.round(w / 74)), gap = w / n, base = o.shop ? 96 : 30;
      for (let f = 0; f < o.floors; f++) for (let i = 0; i < n; i++) {
        const x = L + gap * i + gap / 2, y = -base - f * F - 12, lit = o.night && r() < 0.6;
        const gl = o.night ? (lit ? (r() < 0.75 ? '#ffd166' : '#ff9e57') : '#241f3d') : o.glass || '#39566b';
        if (o.win === 'arch') arch(c, x - 16, y, 32, 52, gl, 4);
        else { box(c, x - 17, y - 48, 34, 48, gl, 4); box(c, x - 21, y - 1, 42, 6, o.trim, 2.5); }
        if (!o.night) poly(c, [[x - 12, y - 10], [x + 4, y - 40], [x + 11, y - 40], [x - 5, y - 10]], 'rgba(255,255,255,.28)');
        else if (!lit) line(c, [[x, y - 46], [x, y - 3]], INK, 2);
        if (o.balcony && (i + f) % 2 === 0) { for (let b = -22; b <= 22; b += 9) line(c, [[x + b, y + 6], [x + b, y - 16]], INK, 2); box(c, x - 26, y - 18, 52, 4, INK); box(c, x - 26, y + 2, 52, 7, o.trim, 3); }
      }
      if (o.escape) {
        const x = L + gap / 2;
        for (let f = 0; f < o.floors; f++) { const y = -base - f * F - 4; box(c, x - 34, y, 68, 5, INK); line(c, [[x - 34, y - 18], [x + 34, y - 18]], INK, 3); if (f) line(c, [[x - 28, y], [x + 28, y + F]], INK, 4); }
      }
      if (o.shop) {
        box(c, L + 10, -78, w - 20, 78, o.night ? '#ffcf70' : '#2a3947', 4);
        box(c, L + w * 0.42, -66, 36, 66, INK);
        if (o.night) shade(c, L + 12, -24, w - 24, 24, 0.25);
        const s = 22; const k = Math.floor((w - 8) / s);
        for (let i = 0; i < k; i++) poly(c, [[L + 4 + i * s, -92], [L + 4 + (i + 1) * s, -92], [L + 1 + (i + 1) * s, -64], [L + 1 + i * s, -64]], i % 2 ? '#f6ead2' : o.shopCol || '#d6413b');
        c.strokeStyle = INK; c.lineWidth = 4; c.strokeRect(L + 3, -92, k * s, 28);
        if (o.shop !== true) { box(c, L + 14, -122, w - 28, 32, o.signCol || INK, 4); label(c, o.shop, 0, -105, 19, o.signText || '#ffd166', 'Bungee', w - 44); }
      } else { box(c, -20, -64, 40, 64, o.door || '#3b2a2a', 4); box(c, -30, -5, 60, 8, o.trim, 3); }
    });
  }
  const tree = (col, dark, h = 190, seed = 3) => sprite(170, h + 40, (c) => {
    const r = rng(seed);
    poly(c, [[-9, 0], [-5, -h * 0.6], [6, -h * 0.6], [10, 0]], '#4c3327', 4);
    const b = []; for (let i = 0; i < 7; i++) b.push([(r() - 0.5) * 90, -h * 0.72 + (r() - 0.5) * 66, 30 + r() * 16]);
    b.forEach((p) => disc(c, p[0], p[1], p[2] + 3, INK)); b.forEach((p) => disc(c, p[0], p[1], p[2], dark)); b.forEach((p) => disc(c, p[0] - 7, p[1] - 8, p[2] * 0.72, col));
  });
  const pine = (h, col, dark) => sprite(130, h + 10, (c) => {
    box(c, -7, -30, 14, 30, '#4c3327', 4);
    for (let i = 0; i < 4; i++) { const y = -22 - i * h * 0.21, w = 58 - i * 12; poly(c, [[-w, y], [0, y - h * 0.36], [w, y]], dark, 4); poly(c, [[-w + 6, y - 2], [0, y - h * 0.34], [-2, y - 2]], col); }
  });
  const lamp = (col) => sprite(120, 260, (c) => {
    line(c, [[-30, 0], [-30, -235], [20, -246]], INK, 9); line(c, [[-30, 0], [-30, -235], [20, -246]], '#3d3a4d', 4);
    box(c, 6, -250, 34, 10, col, 3);
  });
  const roadSign = (top, bottom, col = '#0b6b4f') => sprite(330, 270, (c) => {
    box(c, -110, -150, 9, 150, '#8a8a96', 3); box(c, 100, -150, 9, 150, '#8a8a96', 3);
    box(c, -155, -262, 310, 118, col, 5); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(-147, -254, 294, 102);
    label(c, top, 0, -222, 29, '#fff', 'Bungee', 270); label(c, bottom, 0, -181, 25, '#fff', '600 25px "Barlow Condensed"'.slice(9), 270);
  });

  /* ---------- landmarks ---------- */
  const L = {
    indiaGate: sprite(330, 400, (c) => {
      const s = '#d98d5f', d = '#b56a45';
      box(c, -150, -26, 300, 26, d, 5); box(c, -128, -300, 256, 276, s, 5); shade(c, 66, -298, 60, 272, 0.18);
      box(c, -140, -316, 280, 22, d, 5); box(c, -112, -352, 224, 36, s, 5); box(c, -78, -376, 156, 24, d, 5);
      arch(c, -52, -26, 104, 210, '#fbd9a0', 5); arch(c, -112, -96, 34, 74, d, 4); arch(c, 78, -96, 34, 74, d, 4);
      label(c, 'INDIA', 0, -333, 26, INK);
    }),
    qutub: sprite(110, 520, (c) => {
      let y = 0, w = 84; const hs = [150, 118, 92, 72, 50];
      hs.forEach((h, i) => { const w2 = w * 0.82; poly(c, [[-w / 2, y], [-w2 / 2, y - h], [w2 / 2, y - h], [w / 2, y]], i > 2 ? '#ecd9bd' : '#c96f45', 4);
        for (let k = -2; k <= 2; k++) line(c, [[(k * w) / 6, y - 4], [(k * w2) / 6, y - h + 6]], '#9c4f30', 2.5);
        poly(c, [[w2 / 5, y - h], [w2 / 2, y - h], [w / 2, y], [w / 5, y]], 'rgba(21,17,31,.18)'); y -= h; box(c, -w2 / 2 - 8, y - 5, w2 + 16, 11, '#8c4228', 3.5); w = w2 * 0.92; });
      dome(c, 0, y - 5, 13, 24, '#ecd9bd', 4);
    }),
    altgeld: sprite(430, 480, (c) => {
      const s = '#c9a98a', d = '#9b7658', rf = '#8f4334';
      box(c, -200, -170, 300, 170, s, 5); poly(c, [[-212, -168], [-176, -248], [76, -248], [112, -168]], rf, 5);
      for (let i = 0; i < 5; i++) arch(c, -184 + i * 56, -48, 34, 84, '#3b4658', 4);
      box(c, 72, -330, 112, 330, s, 5); shade(c, 140, -328, 42, 326, 0.18);
      arch(c, 104, 0, 48, 92, '#3a2620', 5); for (let i = 0; i < 2; i++) arch(c, 88 + i * 46, -232, 34, 78, '#3b4658', 4);
      box(c, 62, -342, 132, 16, d, 5); poly(c, [[62, -342], [128, -470], [194, -342]], rf, 5); disc(c, 128, -180, 20, '#f3ead6', 4); line(c, [[128, -180], [128, -192]], INK, 3); line(c, [[128, -180], [137, -176]], INK, 3);
    }),
    turbine: sprite(40, 380, (c) => { poly(c, [[-9, 0], [-4, -360], [4, -360], [9, 0]], '#f4f1e6', 4); }),
    barn: sprite(420, 330, (c) => {
      box(c, 110, -240, 74, 240, '#c9ced6', 5); for (let y = -210; y < 0; y += 36) line(c, [[112, y], [182, y]], '#8f97a3', 3); dome(c, 147, -240, 37, 44, '#8f97a3', 5);
      poly(c, [[-190, 0], [-190, -130], [-150, -204], [-50, -246], [50, -204], [90, -130], [90, 0]], '#b5352c', 5); poly(c, [[-202, -126], [-156, -212], [-50, -258], [56, -212], [102, -126], [88, -126], [48, -196], [-50, -236], [-148, -196], [-188, -126]], '#f1e7d2', 4);
      box(c, -98, -96, 96, 96, '#8b231d', 5); line(c, [[-96, -94], [-4, -2]], '#f1e7d2', 6); line(c, [[-4, -94], [-96, -2]], '#f1e7d2', 6); box(c, -72, -180, 44, 38, INK, 4);
    }),
    cathedral: sprite(380, 440, (c) => {
      const s = '#d9c6a4', d = '#a98f68', rf = '#7c4a3a';
      poly(c, [[-190, 0], [-130, -72], [140, -72], [190, 0]], '#5f8a4c', 5);
      box(c, -40, -190, 170, 120, s, 5); poly(c, [[-52, -188], [-20, -246], [112, -246], [142, -188]], rf, 5); for (let i = 0; i < 3; i++) arch(c, -18 + i * 48, -96, 24, 64, '#36475c', 4);
      box(c, -112, -300, 78, 230, s, 5); shade(c, -62, -298, 26, 226, 0.2); arch(c, -90, -206, 34, 70, '#36475c', 4); poly(c, [[-120, -300], [-73, -424], [-26, -300]], rf, 5); poly(c, [[50, -246], [74, -352], [98, -246]], rf, 4); box(c, -118, -306, 90, 12, d, 4);
    }),
    tvTower: sprite(130, 600, (c) => {
      poly(c, [[-26, 0], [-9, -380], [9, -380], [26, 0]], '#c7b8d6', 5); poly(c, [[4, 0], [3, -380], [9, -380], [26, 0]], '#7d6a99');
      disc(c, 0, -396, 42, '#d9cfe6', 5); c.save(); c.beginPath(); c.arc(0, -396, 40, 0, TAU); c.clip(); shade(c, 10, -440, 40, 90, 0.28); box(c, -44, -402, 88, 13, '#ffcf70'); c.restore();
      poly(c, [[-9, -436], [-3, -520], [3, -520], [9, -436]], '#e8573f', 4); line(c, [[0, -520], [0, -590]], INK, 6); line(c, [[0, -520], [0, -588]], '#f4f1e6', 3); disc(c, 0, -590, 5, '#ff4d4d');
    }),
    brandenburg: sprite(470, 330, (c) => {
      const s = '#d6a98a', d = '#9a6a63';
      box(c, -225, -16, 450, 16, d, 5); for (let i = 0; i < 6; i++) { const x = -196 + i * 73; box(c, x, -180, 27, 164, s, 4); shade(c, x + 17, -178, 9, 160, 0.25); box(c, x - 5, -190, 37, 12, d, 4); box(c, x - 4, -22, 35, 8, d, 3); }
      box(c, -222, -232, 444, 44, s, 5); box(c, -232, -244, 464, 14, d, 5); box(c, -96, -276, 192, 32, s, 5);
      for (let i = 0; i < 4; i++) { const x = -46 + i * 20; poly(c, [[x, -276], [x + 4, -300], [x + 15, -306], [x + 20, -296], [x + 13, -276]], '#4f7d6a', 3); } box(c, 34, -296, 26, 20, '#4f7d6a', 3); line(c, [[47, -296], [47, -326]], '#4f7d6a', 6); disc(c, 47, -326, 6, '#4f7d6a');
    }),
    empire: sprite(230, 700, (c) => {
      const r = rng(9), s = '#33386e', d = '#262a58';
      [[210, 210], [170, 200], [126, 150], [76, 46]].reduce((y, [w, h], i) => { box(c, -w / 2, y - h, w, h, i % 2 ? d : s, 4); shade(c, w * 0.2, y - h, w * 0.3, h, 0.25);
        for (let a = -w / 2 + 10; a < w / 2 - 10; a += 15) for (let b = 12; b < h - 8; b += 19) if (r() < 0.55) box(c, a, y - h + b, 6, 10, r() < 0.8 ? '#ffd98a' : '#ff9ecb'); return y - h; }, 0);
      poly(c, [[-15, -606], [-5, -662], [5, -662], [15, -606]], '#ff5da2', 4); line(c, [[0, -660], [0, -698]], '#ff9ecb', 4);
    }),
    chrysler: sprite(170, 620, (c) => {
      const r = rng(4); box(c, -70, -390, 140, 390, '#2b3266', 4); shade(c, 24, -388, 44, 386, 0.25);
      for (let a = -58; a < 56; a += 16) for (let b = 14; b < 380; b += 19) if (r() < 0.5) box(c, a, -390 + b, 7, 10, '#ffe2a0');
      poly(c, [[-54, -390], [-46, -440], [-24, -500], [0, -560], [24, -500], [46, -440], [54, -390]], '#aeb8d8', 4); [[46, 398], [34, 440], [20, 486]].forEach(([w, y]) => { for (let k = -1; k <= 1; k++) poly(c, [[k * w * 0.62 - 7, -y], [k * w * 0.5, -y - 24], [k * w * 0.62 + 7, -y]], '#ffd166', 2); }); line(c, [[0, -558], [0, -614]], '#aeb8d8', 5);
    }),
    bridge: sprite(1300, 420, (c) => {
      const s = '#6d5570', d = '#48395a';
      box(c, -650, -96, 1300, 16, d, 4);
      const cable = (x0, x1, y0, y1, sag) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, sag, x1, y1); c.strokeStyle = '#c9b8e0'; c.lineWidth = 5; c.stroke(); for (let t = 0.05; t < 1; t += 0.05) { const x = x0 + (x1 - x0) * t, y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * sag + t * t * y1; if (y < -98) { line(c, [[x, y], [x, -96]], 'rgba(201,184,224,.55)', 2); } } };
      cable(-650, -330, -120, -372, -150); cable(-330, 330, -372, -372, 160); cable(330, 650, -372, -120, -150);
      [-330, 330].forEach((x) => { box(c, x - 62, -390, 124, 390, s, 5); shade(c, x + 22, -388, 38, 386, 0.25); arch(c, x - 44, -100, 36, 190, '#251f45', 4); arch(c, x + 8, -100, 36, 190, '#251f45', 4); box(c, x - 72, -404, 144, 18, d, 5); });
      for (let x = -640; x < 650; x += 46) disc(c, x, -101, 3.5, '#ffe2a0');
    }),
  };

  const chai = sprite(230, 210, (c) => { box(c, -90, -74, 180, 74, '#2f8f83', 5); for (let i = 0; i < 5; i++) box(c, -76 + i * 33, -62, 22, 50, '#3fae9e'); line(c, [[-84, -74], [-84, -160]], INK, 6); line(c, [[84, -74], [84, -160]], INK, 6); for (let i = 0; i < 8; i++) poly(c, [[-104 + i * 26, -178], [-78 + i * 26, -178], [-80 + i * 26, -144], [-106 + i * 26, -144]], i % 2 ? '#f6ead2' : '#d6413b', 3); poly(c, [[-24, -74], [-30, -100], [10, -100], [4, -74]], '#c9ced6', 4); label(c, 'CHAI', 0, -36, 36, '#ffd166'); });

  /* ---------- places the car stops at ---------- */
  const PLACES = {
    hack: building({ w: 380, floors: 3, wall: '#e6a15e', trim: '#b5532f', win: 'arch', balcony: true, shop: 'ANGELHACK DELHI', shopCol: '#2f8f83', signCol: '#1f5f63', roof: 'dish', seed: 5, glass: '#2f5a63' }),
    campus: L.altgeld,
    garage: sprite(430, 300, (c) => {
      poly(c, [[-206, -176], [-180, -250], [180, -250], [206, -176]], '#4b5a45', 5); box(c, -190, -178, 380, 178, '#cfd8c0', 5); shade(c, 100, -176, 88, 174, 0.16);
      box(c, -160, -134, 240, 134, '#1d2430', 5); box(c, -160, -146, 240, 20, '#8f9aa5', 4);
      box(c, -140, -58, 200, 9, '#8a5a38', 3); line(c, [[-130, -50], [-130, 0]], INK, 5); line(c, [[50, -50], [50, 0]], INK, 5);
      box(c, -128, -92, 56, 34, '#7ee0c4', 3); box(c, -56, -72, 40, 14, '#d6413b', 3); disc(c, -46, -66, 3, '#ffd166'); disc(c, -28, -66, 3, '#ffd166');
      c.save(); c.translate(26, -72); c.rotate(-0.25); disc(c, 0, 0, 17, '#f08a3c', 3.5); disc(c, -3, -21, 13, '#f08a3c', 3.5); disc(c, 0, -2, 5, INK); line(c, [[-2, -28], [-10, -76]], '#5a3524', 6); c.restore();
      box(c, 112, -96, 50, 96, '#7c3d2c', 4); box(c, -110, -232, 200, 40, INK, 4); label(c, 'SIDE MISSIONS', -10, -211, 21, '#ffd166', 'Bungee', 180);
    }),
    epfl: sprite(640, 210, (c) => {
      c.beginPath(); c.moveTo(-310, 0); c.bezierCurveTo(-250, -80, -180, -100, -90, -40); c.bezierCurveTo(-30, -4, 40, -100, 130, -100); c.bezierCurveTo(210, -100, 260, -30, 310, 0);
      c.lineTo(310, -66); c.bezierCurveTo(250, -96, 210, -166, 130, -166); c.bezierCurveTo(40, -166, -30, -70, -90, -106); c.bezierCurveTo(-180, -166, -250, -146, -310, -66); c.closePath();
      c.fillStyle = '#9fd0de'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
      c.save(); c.clip(); for (let x = -300; x < 310; x += 26) line(c, [[x, 10], [x, -180]], 'rgba(255,255,255,.7)', 3); shade(c, 170, -180, 150, 190, 0.12); c.restore();
      const edge = (o) => { c.beginPath(); c.moveTo(-316, -66 + o); c.bezierCurveTo(-250, -146 + o, -180, -166 + o, -90, -106 + o); c.bezierCurveTo(-30, -70 + o, 40, -166 + o, 130, -166 + o); c.bezierCurveTo(210, -166 + o, 250, -96 + o, 316, -66 + o); };
      edge(0); c.strokeStyle = INK; c.lineWidth = 18; c.stroke(); edge(0); c.strokeStyle = '#fff'; c.lineWidth = 11; c.stroke();
      box(c, -52, -44, 128, 44, '#d6413b', 4); label(c, 'EPFL', 12, -21, 30, '#fff');
    }),
    amazon: building({ w: 400, floors: 5, wall: '#a5485d', trim: '#54264a', shop: 'AMAZON BERLIN', shopCol: '#3c2a5c', signCol: '#1d1736', roof: 'dish', night: true, seed: 12 }),
    oracle: building({ w: 360, floors: 5, wall: '#5b2f52', trim: '#2a1c3f', shop: 'ORACLE', shopCol: '#d6413b', signCol: '#1a1433', signText: '#ff8f7a', roof: 'tank', night: true, seed: 21 }),
    deepscribe: building({ w: 330, floors: 4, wall: '#2f4f6e', trim: '#1b2a4a', shop: 'DEEPSCRIBE', shopCol: '#2f8f83', signCol: '#10223a', signText: '#7ee0c4', roof: 'dish', night: true, seed: 33 }),
    common: building({ w: 400, floors: 5, wall: '#4a3a86', trim: '#231b4d', shop: 'COMMON ROOM', shopCol: '#8a5cf0', signCol: '#170f38', signText: '#ffd166', roof: 'tank', night: true, seed: 44 }),
    home: chai,
    bar: sprite(470, 330, (c) => {
      box(c, -200, -230, 400, 230, '#6e2f3a', 5); for (let y = -218; y < -100; y += 15) line(c, [[-196, y], [196, y]], 'rgba(21,17,31,.22)', 2); box(c, -212, -242, 424, 18, '#2a1530', 5);
      box(c, -176, -104, 150, 74, '#ffb84d', 5); box(c, 28, -104, 148, 74, '#ffb84d', 5); box(c, -20, -100, 40, 100, '#1a1024', 4);
      [[-140, 24], [-104, 30], [-66, 26], [70, 28], [110, 32], [146, 24]].forEach(([x, h]) => { disc(c, x, -34 - h, 9, '#2a1530'); poly(c, [[x - 14, -31], [x - 10, -32 - h + 8], [x + 10, -32 - h + 8], [x + 14, -31]], '#2a1530'); });
      c.shadowColor = '#ff3d8b'; c.shadowBlur = 26; label(c, 'LIVE MUSIC', 0, -178, 45, '#ff86b9', 'Bungee', 350); label(c, 'LIVE MUSIC', 0, -178, 45, '#ffe3f0', 'Bungee', 350);
      c.shadowColor = '#39d8c8'; label(c, 'BROOKLYN', 0, -134, 23, '#9ff5ea'); c.shadowBlur = 0;
      c.save(); c.translate(205, -262); c.rotate(0.5); c.shadowColor = '#ffd166'; c.shadowBlur = 16; disc(c, 0, 20, 19, '#ffd166', 4); disc(c, 0, -5, 14, '#ffd166', 4); c.shadowBlur = 0; disc(c, 0, 16, 6, INK); line(c, [[0, -14], [0, -58]], '#8a4b2c', 7); c.restore();
    }),
  };

  /* ---------- Samarth's photos and paintings ---------- */
  const caption = (c, s, y, w) => { c.font = '600 27px "Barlow Condensed", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(s, 0, y, w); };
  const picture = (c, im, x, y, w, h) => { box(c, x, y, w, h, '#cfd3dc'); if (im && im.naturalWidth) { c.imageSmoothingQuality = 'high'; c.drawImage(im, x, y, w, h); } box(c, x, y, w, h, null, 4); };
  /* roadside billboard, sized to the photo's own proportions */
  function billboard(im, text, night) {
    const ar = im.naturalWidth / im.naturalHeight || 1, w = ar > 1 ? 400 : 300, h = Math.min(400, w / ar), pw = h * ar, W0 = Math.max(pw, 270) + 28, base = 76;
    return sprite(W0 + 20, base + h + 96, (c) => {
      [-W0 / 2 + 36, W0 / 2 - 48].forEach((x) => box(c, x, -base - 10, 13, base + 10, '#6b6778', 4));
      box(c, -W0 / 2, -base - h - 60, W0, h + 60, '#fff8e8', 5); picture(c, im, -pw / 2, -base - h - 47, pw, h); caption(c, text, -base - 23, W0 - 24);
      for (let x = -W0 / 4; x < W0 / 2; x += W0 / 2) { line(c, [[x, -base - h - 60], [x, -base - h - 78], [x + 16, -base - h - 82]], INK, 5); box(c, x + 8, -base - h - 86, 26, 10, night ? '#ffe08a' : '#cfd3dc', 3); }
    });
  }
  /* a wall with the two paintings hung side by side */
  function wall(ims) {
    return sprite(720, 330, (c) => {
      box(c, -350, -300, 700, 300, '#f0c987', 5); shade(c, 250, -298, 98, 296, 0.1); box(c, -362, -314, 724, 20, '#b5532f', 5); box(c, -350, -26, 700, 26, '#b5532f', 4);
      ims.forEach((im, i) => { const x = -330 + i * 338, w = 322, h = w * (im.naturalHeight / im.naturalWidth || 0.71); box(c, x, -276, w, h + 16, '#7a4a30', 5); picture(c, im, x + 9, -267, w - 18, h - 2); });
    });
  }

  /* ---------- vehicles ---------- */
  const wheel = (c, x, r) => { disc(c, x, -r, r, '#1b1824', 4); disc(c, x, -r, r * 0.5, '#aab', 3); };
  const V = {
    auto: sprite(170, 140, (c) => { poly(c, [[-66, -22], [-70, -58], [66, -58], [66, -22]], '#2f9e5b', 5); poly(c, [[-62, -58], [-40, -122], [46, -122], [64, -58]], '#f4c430', 5); poly(c, [[-48, -62], [-32, -108], [-8, -108], [-8, -62]], '#29343f', 4); poly(c, [[4, -62], [4, -108], [36, -108], [44, -62]], '#29343f', 4); box(c, -74, -44, 9, 12, '#fff2b8', 3); wheel(c, -46, 17); wheel(c, 44, 17); }),
    tractor: sprite(200, 150, (c) => { box(c, -74, -72, 90, 38, '#c23b2c', 5); box(c, 8, -132, 60, 80, '#c23b2c', 5); box(c, 17, -122, 42, 42, '#a8d8e6', 4); line(c, [[-46, -72], [-46, -112]], INK, 7); wheel(c, -56, 23); disc(c, 48, -39, 39, '#1b1824', 4); disc(c, 48, -39, 19, '#f0c33c', 4); }),
    bus: sprite(300, 150, (c) => { box(c, -138, -126, 276, 106, '#f2b01e', 5); box(c, -138, -56, 276, 8, INK); for (let i = 0; i < 6; i++) box(c, -122 + i * 42, -112, 33, 36, '#35505f', 4); label(c, 'SCHOOL BUS', 0, -37, 16, INK); wheel(c, -84, 20); wheel(c, 84, 20); }),
    van: sprite(220, 130, (c) => { poly(c, [[-98, -22], [-104, -66], [-80, -112], [96, -112], [100, -22]], '#f3ead6', 5); poly(c, [[-98, -22], [-103, -60], [100, -60], [100, -22]], '#3f8fa8', 4); poly(c, [[-90, -68], [-74, -102], [-44, -102], [-44, -68]], '#2b3b47', 4); box(c, -34, -102, 52, 34, '#2b3b47', 4); box(c, 28, -102, 58, 34, '#2b3b47', 4); wheel(c, -60, 19); wheel(c, 62, 19); }),
    sedan: sprite(240, 110, (c) => { sedan(c, '#6a7d8f'); }),
    trabi: sprite(240, 110, (c) => { sedan(c, '#7fb8a8'); }),
    cab: sprite(240, 120, (c) => { sedan(c, '#f5b81f'); for (let i = 0; i < 16; i++) if (i % 2) box(c, -78 + i * 10, -46, 10, 7, INK); box(c, -14, -100, 40, 13, '#fff2b8', 3); label(c, 'TAXI', 6, -93, 10, INK); }),
  };
  function sedan(c, col) { poly(c, [[-110, -20], [-112, -50], [-62, -57], [-34, -87], [48, -87], [74, -57], [110, -52], [110, -20]], col, 5); poly(c, [[-52, -57], [-30, -80], [2, -80], [2, -57]], '#26323d', 4); poly(c, [[11, -57], [11, -80], [44, -80], [63, -57]], '#26323d', 4); box(c, -114, -46, 10, 11, '#fff2b8', 3); box(c, 104, -48, 8, 13, '#e0433b', 3); shade(c, -108, -31, 216, 10, 0.25); wheel(c, -66, 20); wheel(c, 66, 20); }

  /* The hero car: an invented wedge coupe, nose to the right. */
  function heroCar(c, paint, roll, night) {
    c.fillStyle = 'rgba(10,8,18,.38)'; c.beginPath(); c.ellipse(0, 2, 142, 9, 0, 0, TAU); c.fill();
    const body = [[-130, -20], [-136, -50], [-124, -62], [-76, -65], [-36, -95], [24, -96], [70, -64], [120, -52], [136, -38], [134, -18]];
    poly(c, body, paint, 5);
    c.save(); c.beginPath(); body.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.clip();
    shade(c, -140, -34, 280, 18, 0.32); poly(c, [[-136, -58], [140, -58], [140, -52], [-136, -50]], 'rgba(255,255,255,.35)');
    c.restore();
    poly(c, [[-62, -65], [-32, -88], [-8, -89], [-8, -65]], '#1d2233', 4); poly(c, [[0, -65], [0, -89], [21, -89], [55, -64]], '#1d2233', 4);
    disc(c, 14, -73, 8, '#0f1220'); poly(c, [[8, -86], [19, -86], [36, -66], [26, -66]], 'rgba(255,255,255,.25)'); poly(c, [[-40, -84], [-30, -87], [-42, -66], [-54, -66]], 'rgba(255,255,255,.18)');
    line(c, [[-4, -62], [-6, -24]], 'rgba(21,17,31,.5)', 2.5); line(c, [[-22, -52], [-12, -52]], INK, 3);
    poly(c, [[-146, -80], [-104, -84], [-104, -76], [-146, -72]], paint, 4); line(c, [[-120, -76], [-116, -64]], INK, 5);
    poly(c, [[110, -52], [130, -43], [130, -36], [112, -42]], '#fff6cf', 3); box(c, -137, -50, 9, 14, '#ff3b3b', 3);
    [-84, 86].forEach((x) => { c.beginPath(); c.arc(x, -22, 29, Math.PI, 0); c.fillStyle = INK; c.fill(); disc(c, x, -21, 24, '#1b1824', 3); disc(c, x, -21, 14, '#d9dce6', 3);
      c.save(); c.translate(x, -21); c.rotate(roll); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); line(c, [[0, 0], [0, -12]], '#4a4a5c', 4); } c.restore(); disc(c, x, -21, 3.5, INK); });
    if (night > 0) { const g = c.createLinearGradient(130, 0, 520, 0); g.addColorStop(0, `rgba(255,240,180,${0.5 * night})`); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(130, -42); c.lineTo(520, -86); c.lineTo(520, 26); c.lineTo(130, -36); c.closePath(); c.fill(); }
  }

  const cow = sprite(170, 120, (c) => { box(c, -48, -84, 92, 46, '#f4ede0', 5); disc(c, -18, -66, 15, '#8a5a3c'); disc(c, 22, -56, 11, '#8a5a3c'); [-40, -24, 24, 36].forEach((x) => box(c, x, -40, 9, 40, '#f4ede0', 4)); poly(c, [[-48, -80], [-76, -92], [-82, -64], [-60, -58], [-46, -64]], '#f4ede0', 5); line(c, [[-66, -92], [-74, -108]], '#d8c9a8', 5); line(c, [[-56, -90], [-52, -106]], '#d8c9a8', 5); disc(c, -68, -79, 3, INK); line(c, [[44, -80], [56, -46]], INK, 4); });
  const corn = sprite(300, 120, (c) => { const r = rng(8); for (let i = 0; i < 17; i++) { const x = -140 + i * 17.5, h = 84 + r() * 28; line(c, [[x, 0], [x, -h]], '#3f6b2a', 6); [0.35, 0.6, 0.82].forEach((t, k) => { const s = (i + k) % 2 ? 1 : -1; c.beginPath(); c.moveTo(x, -h * t); c.quadraticCurveTo(x + s * 14, -h * t - 26, x + s * 24, -h * t - 8); c.strokeStyle = k % 2 ? '#7fae3d' : '#5d8f30'; c.lineWidth = 6; c.stroke(); }); poly(c, [[x + 2, -h * 0.55], [x + 10, -h * 0.55 - 20], [x + 13, -h * 0.55]], '#f2c230', 2); line(c, [[x, -h], [x - 4, -h - 9]], '#e0b04a', 4); } });
  const wurst = sprite(240, 210, (c) => { box(c, -100, -140, 200, 128, '#e9e2d0', 5); box(c, -84, -104, 130, 46, '#ffcf70', 4); box(c, -92, -58, 146, 9, '#8a5a38', 3); for (let i = 0; i < 8; i++) poly(c, [[-92 + i * 18, -124], [-74 + i * 18, -124], [-74 + i * 18, -100], [-92 + i * 18, -100]], i % 2 ? '#f6ead2' : '#d6413b', 2); box(c, -96, -190, 192, 40, '#d6413b', 4); label(c, 'CURRYWURST', 0, -169, 23, '#fff', 'Bungee', 176); wheel(c, -50, 15); wheel(c, 54, 15); });
  const mural = sprite(420, 160, (c) => { box(c, -205, -140, 410, 140, '#8b7f95', 5); c.save(); c.beginPath(); c.rect(-202, -137, 404, 134); c.clip(); poly(c, [[-205, 0], [-120, -140], [-40, -140], [-130, 0]], '#ff5da2'); poly(c, [[-110, 0], [-20, -140], [70, -140], [-20, 0]], '#39d8c8'); poly(c, [[0, 0], [90, -140], [180, -140], [90, 0]], '#ffd166'); disc(c, 160, -56, 40, '#e8573f', 5); disc(c, 148, -66, 5, INK); disc(c, 172, -66, 5, INK); c.restore(); label(c, 'WEITER!', -30, -70, 52, '#fff'); });
  const chalet = (s) => building({ w: 250, floors: 2, wall: '#e8d6b4', trim: '#7a4a30', roof: 'gable', roofCol: '#8a4630', balcony: true, seed: s, glass: '#3c5a6e' });
  const pitch = sprite(520, 130, (c) => { box(c, -250, -10, 500, 10, '#4e9a4b', 4); line(c, [[-230, -10], [-230, -90], [-160, -90], [-160, -10]], '#fff', 6); line(c, [[230, -10], [230, -90], [160, -90], [160, -10]], '#fff', 6); disc(c, 20, -20, 10, '#fff', 3); disc(c, 20, -20, 3, INK); });

  /* ---------- the five cities ---------- */
  const Z = [
    { name: 'Delhi', sky: ['#e8743b', '#f8b25f', '#fde7b5'], sun: ['#fff3c9', 0.62, -330, 78], ground: '#c98f56', side: '#d8b48a', night: 0, bands: 'rgba(255,240,200,.35)', traffic: ['auto', 'sedan', 'auto', 'van'] },
    { name: 'Urbana-Champaign', sky: ['#2f9bd0', '#93d5ea', '#f5f3d2'], sun: ['#fffbe0', 0.76, -520, 58], ground: '#7ea044', side: '#cfc6ae', night: 0, bands: 'rgba(255,255,255,.5)', traffic: ['tractor', 'bus', 'sedan'] },
    { name: 'Lausanne', sky: ['#2c69ae', '#86bfe0', '#fde2c2'], sun: ['#fff1d6', 0.22, -480, 52], ground: '#6fa257', side: '#d4cfc2', night: 0, bands: 'rgba(255,255,255,.4)', traffic: ['van', 'sedan'] },
    { name: 'Berlin', sky: ['#33205e', '#b23b72', '#ff9a55'], sun: ['#ffd98a', 0.3, -210, 92], ground: '#5d4560', side: '#83677f', night: 0.55, bands: 'rgba(255,170,120,.28)', traffic: ['trabi', 'van', 'sedan'] },
    { name: 'New York', sky: ['#070a22', '#22205c', '#8a357f'], sun: ['#fdf3d0', 0.72, -540, 40], ground: '#2b2546', side: '#4b4468', night: 1, bands: 'rgba(170,110,190,.16)', traffic: ['cab', 'cab', 'sedan', 'cab'] },
  ];

  /* i picks the city's art; first and last say where it sits on the route. */
  function buildZone(i, len, stops, viewW, vista, first, last, boards = []) {
    const r = rng(100 + i), z = { far: [], mid: [], near: [], len, i }, half = viewW / 2 + 300;
    const put = (a, x, sp, y = 0, s = 1) => a.push({ x, sp, y, s });
    const busy = stops.map((s) => [s.x - (s.sprite.w / 2 + 30), s.x + s.sprite.w / 2 + 30]);
    if (vista) busy.push([vista.x - vista.w / 2, vista.x + vista.w / 2]);
    boards.forEach((b) => { busy.push([b.x - b.sprite.w / 2 - 20, b.x + b.sprite.w / 2 + 20]); put(z.near, b.x, b.sprite); });
    stops.forEach((s) => put(z.near, s.x, s.sprite));
    const fill = (mk, gap) => {
      let x = first ? -120 : 50;
      while (x < len - 60) {
        const sp = mk(r); const a = x, b = x + sp.w; const hit = busy.find((q) => b > q[0] && a < q[1]); if (!last && b > len - 40) break;
        if (hit) { x = hit[1]; continue; }
        put(z.near, x + sp.w / 2, sp); x = b + gap[0] + r() * gap[1];
      }
    };
    const midLen = len * 0.42;
    const pick = (a) => a[Math.floor(r() * a.length)];
    if (i === 0) {
      const A = [building({ w: 270, floors: 3, wall: '#dc7f4e', trim: '#8f3d28', win: 'arch', balcony: true, seed: 2, glass: '#3f4f56', roof: 'dish' }), building({ w: 220, floors: 2, wall: '#efc27a', trim: '#b5532f', win: 'arch', shop: 'SWEETS', shopCol: '#c2417a', signCol: '#7a234f', seed: 3 }), building({ w: 300, floors: 4, wall: '#c9647a', trim: '#7a2f4a', win: 'arch', balcony: true, shop: 'GUITARS', signCol: '#3b2350', shopCol: '#e0a030', seed: 7 }), chai, cow, tree('#6f9a4a', '#4c7438', 200, 5), tree('#8aa84e', '#587a38', 170, 9)];
      let k = 0; fill(() => A[(k++ * 3 + 5) % A.length], [18, 50]);
      put(z.mid, vista.mid, L.indiaGate, -20); put(z.mid, vista.mid - 400, L.qutub);
    } else if (i === 1) {
      const A = [corn, corn, tree('#7fb04a', '#4f7f35', 210, 4), corn, building({ w: 300, floors: 2, wall: '#a5492f', trim: '#e9dcc0', roof: 'pitch', roofCol: '#54606b', seed: 6 }), corn, L.barn, tree('#94b84c', '#5f8a38', 180, 12)];
      let k = 0; fill(() => A[k++ % A.length], [4, 26]);
      for (let x = -half * 0.6; x < midLen + half; x += 330) z.mid.push({ x: x + r() * 90, sp: L.turbine, y: -30, s: 0.7, turbine: r() * 6 });
    } else if (i === 2) {
      const A = [pine(230, '#4f8f5f', '#2f6048'), chalet(3), pine(190, '#4f8f5f', '#2f6048'), pine(260, '#5b9a66', '#356a4e'), chalet(8), tree('#86b04e', '#4f7f3f', 170, 2), pine(210, '#4f8f5f', '#2f6048')];
      let k = 0; fill(() => A[k++ % A.length], [24, 80]);
      put(z.mid, midLen * 0.72, L.cathedral, -46);
    } else if (i === 3) {
      const N = { night: true };
      const A = [building({ ...N, w: 270, floors: 4, wall: '#c96a5a', trim: '#5f2b50', balcony: true, seed: 13, roof: 'pitch', roofCol: '#4b2545' }), wurst, building({ ...N, w: 240, floors: 4, wall: '#d99a62', trim: '#6b3150', shop: 'SPATI', signCol: '#2a1a45', shopCol: '#8a3b70', seed: 14 }), mural, building({ ...N, w: 300, floors: 5, wall: '#7f4a7a', trim: '#3a2050', balcony: true, seed: 15, roof: 'dish' }), tree('#8a5a6a', '#54304f', 190, 6)];
      let k = 0; fill(() => A[k++ % A.length], [12, 40]);
      put(z.mid, vista.mid, L.brandenburg, -26); put(z.mid, vista.mid + 400, L.tvTower, -20);
    } else {
      const N = { night: true };
      const A = [building({ ...N, w: 230, floors: 4, wall: '#7a3540', trim: '#2e1a35', escape: true, roof: 'tank', seed: 22 }), building({ ...N, w: 260, floors: 3, wall: '#54407a', trim: '#251c48', shop: 'BODEGA', shopCol: '#e0a030', signCol: '#123a3a', signText: '#7ee0c4', seed: 23 }), building({ ...N, w: 210, floors: 5, wall: '#8a4a3a', trim: '#331d30', escape: true, seed: 24, roof: 'dish' }), building({ ...N, w: 250, floors: 4, wall: '#3b4a7a', trim: '#1b2450', shop: 'PIZZA 24H', shopCol: '#3f9a5a', signCol: '#8a1f2f', signText: '#fff2d0', seed: 25, roof: 'tank' }), tree('#4b5a6a', '#2b3550', 190, 7), building({ ...N, w: 280, floors: 5, wall: '#63304f', trim: '#2a1838', shop: 'RECORDS', shopCol: '#8a5cf0', signCol: '#1a1433', signText: '#ff9ecb', seed: 26, escape: true })];
      let k = 0; fill(() => A[k++ % A.length], [6, 26]);
      put(z.mid, midLen * 0.13, L.empire, -20); put(z.mid, midLen * 0.13 + 270, L.chrysler, -20); put(z.mid, vista.mid, L.bridge, -24);  put(z.mid, midLen * 0.33 + 60, L.chrysler, -20, 0.85);
    }
    // far silhouettes live in their own layer space
    const farEnd = len * 0.12 + half;
    let x = -half;
    while (x < farEnd) { const w = 60 + r() * 110, h = 80 + r() * 190; z.far.push([x, w, h, r()]); x += w * (i === 4 ? 0.86 : i === 1 ? 1.1 : 0.95); }
    z.lamps = []; for (let q = 260; q < len; q += 620) if (!stops.some((s) => Math.abs(s.x - q) < (s.art ? 420 : 130)) && !boards.some((b) => Math.abs(b.x - q) < b.sprite.w / 2 + 50)) z.lamps.push(q);
    z.lamp = lamp(Z[i].night ? '#ffe08a' : '#cfd3dc');
    z.sign = roadSign;
    return z;
  }

  function drawFar(c, z, cam, vw, t) {
    const i = z.i, ox = vw / 2 - cam * 0.12;
    if (i === 0) {
      z.far.forEach(([x, w, h, q]) => { const X = x + ox; if (X > vw || X + w < 0) return; const col = q > 0.5 ? '#eda96a' : '#e59a5f'; if (q > 0.72) { box(c, X, -h * 0.55, w, h * 0.55, col); dome(c, X + w / 2, -h * 0.55, w * 0.34, w * 0.7, col); } else box(c, X, -h * 0.7, w + 2, h * 0.7, col); });
    } else if (i === 1) {
      poly(c, [[0, 0], [0, -64], [vw * 0.3, -74], [vw * 0.7, -58], [vw, -70], [vw, 0]], '#a9c27a'); z.far.forEach(([x, w, h, q]) => { const X = x + ox; if (X > vw || X + w < 0) return; disc(c, X + w / 2, -60, 16 + q * 20, '#86a866'); if (q > 0.86) { box(c, X + w / 2 - 4, -190, 8, 130, '#e6ebe6'); dome(c, X + w / 2, -178, 30, 48, '#e6ebe6'); } });
      box(c, 0, -52, vw, 52, '#d8b24a'); for (let k = 0; k < 5; k++) box(c, 0, -46 + k * 10, vw, 3, '#b98f35');
    } else if (i === 2) {
      const ridge = (h, col, snow, f, o) => { for (let k = -1; k < vw / 260 + 2; k++) { const X = k * 260 + (((ox * f + o) % 260) + 260) % 260 - 260, n = Math.floor(k - Math.floor((ox * f + o) / 260)), hh = h * (0.72 + 0.28 * Math.abs(Math.sin(n * 2.4))); poly(c, [[X - 190, 0], [X + 10, -hh], [X + 90, -hh * 0.72], [X + 130, -hh * 0.8], [X + 330, 0]], col); if (snow) { poly(c, [[X - 66, -hh * 0.62], [X + 10, -hh], [X + 90, -hh * 0.72], [X + 130, -hh * 0.8], [X + 178, -hh * 0.61], [X + 120, -hh * 0.66], [X + 84, -hh * 0.56], [X + 40, -hh * 0.68], [X, -hh * 0.56], [X - 30, -hh * 0.68]], '#f7f4ee'); poly(c, [[X + 10, -hh], [X + 90, -hh * 0.72], [X + 84, -hh * 0.56], [X + 40, -hh * 0.68]], '#b9cbe2'); } } };
      ridge(430, '#7f9cc6', true, 0.7, 0); ridge(210, '#56789f', false, 1, 120);
      box(c, 0, -120, vw, 120, '#3a86ad'); for (let k = 0; k < 16; k++) { const X = ((k * 173 + ox * 1.3 + Math.sin(t + k) * 6) % (vw + 120) + vw + 120) % (vw + 120) - 60; box(c, X, -110 + (k % 7) * 11, 50 + (k % 4) * 16, 3, 'rgba(255,255,255,.4)'); }
      for (let k = 0; k < 4; k++) { const X = ((k * 430 + ox * 1.6 + t * 7) % (vw + 200) + vw + 200) % (vw + 200) - 100, y = -84 + (k % 2) * 26; poly(c, [[X, y - 58], [X, y - 6], [X + 32, y - 6]], '#fff', 2.5); poly(c, [[X - 4, y - 48], [X - 4, y - 6], [X - 22, y - 6]], '#e8573f', 2.5); poly(c, [[X - 26, y - 4], [X + 34, y - 4], [X + 22, y + 7], [X - 18, y + 7]], '#f6ead2', 2.5); }
    } else if (i === 3) {
      z.far.forEach(([x, w, h, q]) => { const X = x + ox; if (X > vw || X + w < 0) return; const hh = 90 + h * 0.5; box(c, X, -hh, w + 2, hh, q > 0.5 ? '#7a3468' : '#6a2c62'); if (q > 0.6) { c.fillStyle = 'rgba(255,207,112,.65)'; for (let a = 10; a < w - 10; a += 18) for (let b = 14; b < hh - 40; b += 24) if ((a * 7 + b * 3) % 5 < 2) c.fillRect(X + a, -hh + b, 6, 9); } });
    } else {
      z.far.forEach(([x, w, h, q], n) => { const X = x + ox; if (X > vw || X + w < 0) return; const hh = 170 + h * 1.35; box(c, X, -hh, w, hh, q > 0.5 ? '#1a1a48' : '#201c52'); if (q > 0.75) line(c, [[X + w / 2, -hh], [X + w / 2, -hh - 50]], '#1a1a48', 5); c.fillStyle = q > 0.5 ? 'rgba(255,217,138,.75)' : 'rgba(255,158,203,.55)'; for (let a = 8; a < w - 8; a += 14) for (let b = 12; b < hh; b += 20) if ((a * 13 + b * 7 + n * 5) % 11 < 4) c.fillRect(X + a, -hh + b, 5, 8); });
    }
  }

  /* One frame. o: {ctx, W, H, k (device px per unit), groundY, zone, cam, vw, time, car:{x,paint,roll,bob}, ring, still} */
  function render(o) {
    const { ctx: c, zone: z, cam, vw, k } = o, P = Z[z.i], vh = o.H / k, gy = o.groundY, t = o.time;
    c.setTransform(k, 0, 0, k, 0, gy * k);
    const top = -gy, g = c.createLinearGradient(0, top, 0, 0);
    g.addColorStop(0, P.sky[0]); g.addColorStop(0.58, P.sky[1]); g.addColorStop(1, P.sky[2]); c.fillStyle = g; c.fillRect(0, top, vw, gy + 2);
    if (P.night === 1) { const r = rng(77); for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.6})`; c.fillRect(r() * vw, top + r() * gy * 0.55, 2.4, 2.4); } }
    const s = P.sun, sx = vw * s[1], sy = Math.max(s[2], top + s[3] + 90); disc(c, sx, sy, s[3] * 1.5, 'rgba(255,255,255,.1)'); disc(c, sx, sy, s[3] * 1.22, 'rgba(255,255,255,.14)'); disc(c, sx, sy, s[3], s[0]);
    c.fillStyle = P.bands; for (let i = 0; i < 7; i++) { const w = 240 + (i * 97) % 260, X = ((i * 391 - cam * 0.05 + t * 5) % (vw + 700) + vw + 700) % (vw + 700) - 560, y = Math.max(-560, top + 90) + (i * 61) % 260; c.beginPath(); c.roundRect(X, y, w, 13, 7); c.roundRect(X + 50, y + 18, w * 0.6, 9, 5); c.fill(); }
    const cc = cam + vw / 2;
    drawFar(c, z, cc, vw, t);
    // mid layer
    const mx = vw / 2 - cc * 0.42;
    if (z.i === 3) { const y = -150; box(c, 0, y, vw, 16, '#4a2350'); for (let q = -1; q < vw / 190 + 1; q++) box(c, q * 190 + (((mx) % 190) + 190) % 190, y + 14, 18, 140, '#4a2350'); }
    z.mid.forEach((m) => { const X = m.x + mx, w = m.sp.w * m.s; if (X + w / 2 < -160 || X - w / 2 > vw + 160) return; stamp(c, m.sp, X, m.y, k, m.s);
      if (m.turbine !== undefined) { c.save(); c.translate(X, m.y - 360 * m.s); c.rotate(m.turbine + t * 0.7); for (let b = 0; b < 3; b++) { c.rotate(TAU / 3); poly(c, [[-4, 0], [-7, -34], [0, -120], [6, -20], [4, 0]], '#f4f1e6', 3); } c.restore(); disc(c, X, m.y - 360 * m.s, 7, '#fff', 3); } });
    if (z.i === 3) { const X = vw + 200 - ((t * 120) % (vw + 1500)); for (let w = 0; w < 3; w++) { box(c, X + w * 212, -214, 204, 64, '#f4c430', 4); for (let q = 0; q < 5; q++) box(c, X + w * 212 + 12 + q * 38, -204, 28, 26, '#3a2350', 3); } }
    // verge and near layer
    box(c, 0, -34, vw, 40, P.ground);
    z.near.forEach((m) => { const X = m.x - cam; if (X + m.sp.w / 2 < -20 || X - m.sp.w / 2 > vw + 20) return; stamp(c, m.sp, X, 0, k, m.s); });
    // pavement and road
    box(c, 0, 0, vw, 30, P.side); box(c, 0, 0, vw, 4, INK); c.fillStyle = 'rgba(21,17,31,.28)'; for (let x = -((cam % 90) + 90) % 90; x < vw; x += 90) c.fillRect(x, 4, 3, 18);
    box(c, 0, 21, vw, 9, 'rgba(21,17,31,.4)');
    const bot = vh - gy; box(c, 0, 30, vw, bot - 30, P.night === 1 ? '#191630' : P.night ? '#3a2c47' : '#4a4654'); box(c, 0, 30, vw, 4, INK);
    c.fillStyle = P.night ? '#d9a441' : '#f4d77a'; for (let x = -((cam % 170) + 170) % 170; x < vw; x += 170) c.fillRect(x, 92, 92, 7);
    z.lamps.forEach((x) => { const X = x - cam; if (X < -140 || X > vw + 140) return; stamp(c, z.lamp, X, 6, k); if (P.night) { const lg = c.createLinearGradient(0, -240, 0, 60); lg.addColorStop(0, 'rgba(255,220,130,.34)'); lg.addColorStop(1, 'rgba(255,220,130,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(X + 8, -240); c.lineTo(X + 38, -240); c.lineTo(X + 130, 60); c.lineTo(X - 90, 60); c.fill(); } });
    // oncoming traffic
    const span = vw + 1500; P.traffic.forEach((n, q) => { const sp = V[n], X = (((q * span) / P.traffic.length + 300 - cam - t * (90 + q * 14)) % span + span) % span - 300; if (X < vw + 200) { c.fillStyle = 'rgba(10,8,18,.3)'; c.beginPath(); c.ellipse(X, 80, sp.w * 0.42, 6, 0, 0, TAU); c.fill(); stamp(c, sp, X, 80, k, 0.9); } });
    if (o.wall) o.wall(c);
    if (o.ring) o.ring(c);
    if (o.car) { c.save(); c.translate(o.car.x, 168 + (o.car.bob || 0)); c.scale(o.car.s || 1, o.car.s || 1); heroCar(c, o.car.paint, o.car.roll, Math.max(P.night, o.car.dark || 0)); c.restore(); }
    // foreground kerb keeps the frame grounded
    if (bot > 200) { box(c, 0, 204, vw, bot - 204, INK); c.fillStyle = 'rgba(255,255,255,.07)'; for (let x = -((cam * 1.3 % 60) + 60) % 60; x < vw; x += 60) c.fillRect(x, 204, 30, 8); }
  }

  function prewarm(z, k) { const c = document.createElement('canvas').getContext('2d'); const all = [...z.near, ...z.mid].filter((m) => !m.sp.img || m.sp.k !== k); if (all.length) stamp(c, all[0].sp, 0, 0, k); return all.length; }

  window.World = { billboard, wall, INK, Z, PLACES, V, buildZone, render, prewarm, helpers: { box, poly, disc, line, label, arch, shade } };
})();
