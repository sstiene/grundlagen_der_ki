/* Widgets für Kapitel 4 (Unüberwachtes Lernen). Reines JavaScript, läuft offline.
 *  kmeans  – k-Means Schritt für Schritt: zuordnen, Zentren verschieben; Voronoi-Flächen, Ellbogen-Kurve
 *            ::: {.nn-widget data-widget="kmeans" data-daten="blobs"}   (blobs | moons | ringe | ungleich | zonen)
 *  hac     – hierarchisches agglomeratives Clustering: Zusammenführen Schritt für Schritt, Dendrogramm schneiden
 *            ::: {.nn-widget data-widget="hac"}
 *  dbscan  – DBSCAN mit ε und minPts, Ablauf als Animation, k-Distanz-Diagramm
 *            ::: {.nn-widget data-widget="dbscan" data-daten="moons"}
 *  pca     – Projektionsrichtung drehen, erhaltene Varianz ablesen, PCA findet das Maximum
 *            ::: {.nn-widget data-widget="pca"}
 * Alle Daten sind synthetisch.
 */
(function () {
  const DE = (document.documentElement.lang || 'de').slice(0, 2) === 'de';
  const L = (de, en) => (DE ? de : en);
  const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === 'class' ? (e.className = v) : e.setAttribute(k, v); kids.forEach(c => e.append(c)); return e; };
  const sel = (opts, val) => { const s = el('select'); opts.forEach(([v, t]) => { const o = el('option', { value: v }, [t]); if (String(v) === String(val)) o.selected = true; s.append(o); }); return s; };
  const lab = (t, inp, cls = 'lw-sl') => el('label', { class: cls }, [t, inp]);
  const btn = t => el('button', { type: 'button' }, [t]);
  const guard = root => root.addEventListener('keydown', e => e.stopPropagation());
  const fire = i => i.dispatchEvent(new Event('input', { bubbles: true }));
  const fmt = (x, d = 2) => (DE ? x.toFixed(d).replace('.', ',') : x.toFixed(d));
  function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  const COL = ['#2F6FDF', '#E67E22', '#1f9d6b', '#8E44AD', '#D62728', '#00B0F0', '#8c564b', '#e377c2'];
  const LIGHT = ['#DCE8FB', '#FCE6CF', '#DFF2E7', '#EADCF2', '#F8D9D9', '#D6F3FC', '#EADFDA', '#FBE3F1'];
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

  // ----------------------------------------------------------------------- Datensätze (Koordinaten etwa in [0, 1])
  function daten(art, seed = 3) {
    const r = rand(seed), P = [];
    const blob = (cx, cy, s, n) => { for (let i = 0; i < n; i++) P.push([cx + gauss(r) * s, cy + gauss(r) * s]); };
    if (art === 'blobs') { blob(0.25, 0.3, 0.07, 60); blob(0.7, 0.25, 0.07, 60); blob(0.5, 0.72, 0.07, 60); blob(0.85, 0.75, 0.05, 40); }
    else if (art === 'moons') for (let i = 0; i < 220; i++) { const t = Math.PI * r(), up = i % 2 === 0;
      P.push(up ? [0.3 + 0.25 * Math.cos(t) + gauss(r) * 0.025, 0.45 + 0.25 * Math.sin(t) + gauss(r) * 0.025] : [0.55 - 0.25 * Math.cos(t) + gauss(r) * 0.025, 0.55 - 0.25 * Math.sin(t) + gauss(r) * 0.025]); }
    else if (art === 'ringe') for (let i = 0; i < 240; i++) { const t = 2 * Math.PI * r(), R = i % 2 ? 0.4 : 0.16; P.push([0.5 + R * Math.cos(t) + gauss(r) * 0.02, 0.5 + R * Math.sin(t) + gauss(r) * 0.02]); }
    else if (art === 'ungleich') { blob(0.3, 0.45, 0.13, 160); blob(0.78, 0.55, 0.035, 40); }
    else if (art === 'rauschen') { blob(0.28, 0.32, 0.05, 70); blob(0.7, 0.7, 0.06, 70); blob(0.75, 0.25, 0.04, 40); for (let i = 0; i < 35; i++) P.push([0.05 + 0.9 * r(), 0.05 + 0.9 * r()]); }
    return P;
  }
  const DSETS = [['blobs', L('vier Gruppen', 'four groups')], ['moons', L('Halbmonde', 'half moons')], ['ringe', L('Ringe', 'rings')],
    ['ungleich', L('ungleich groß', 'unequal size')], ['rauschen', L('Gruppen + Rauschen', 'groups + noise')]];
  function achsen(c) { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); return g; }
  const S = 300, OX = 10, OY = 10;                  // Zeichenfläche 300 × 300 px für [0, 1]²
  const px = x => OX + x * S, py = y => OY + (1 - y) * S;

  // ======================================================================= 1) k-Means
  function kmeans(root) {
    const dSel = sel(DSETS, root.dataset.daten || 'blobs');
    const kIn = el('input', { type: 'range', min: 1, max: 8, step: 1, value: root.dataset.k || 4 });
    const iSel = sel([['zufall', L('zufällige Punkte', 'random points')], ['pp', 'k-Means++']], 'zufall');
    const seedIn = el('input', { type: 'hidden', value: 1 }), stepIn = el('input', { type: 'hidden', value: 0 });
    const kOut = el('b'), b1 = btn(L('1 Schritt', '1 step')), bRun = btn(L('bis zum Ende', 'run to end')), bNeu = btn(L('neue Startpunkte', 'new start points'));
    const [cV, lV] = (() => { const i = el('input', { type: 'checkbox' }); i.checked = true; return [i, el('label', { class: 'lw-cb' }, [i, ' ' + L('Voronoi-Flächen', 'Voronoi regions')])]; })();
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Daten', 'data'), dSel), lab(el('span', {}, ['k = ', kOut]), kIn), lab(L('Start', 'initialisation'), iSel), lV,
      el('span', { class: 'lw-btns' }, [b1, bRun, bNeu]), seedIn, stepIn]));
    const can = el('canvas', { width: 320, height: 320, class: 'mf-can' }), ell = el('canvas', { width: 330, height: 320, class: 'mf-can' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'mf-box' }, [can, ell]), info);
    let P = [], timer = null, elbow = null;
    function init(k, seed, art) {
      const r = rand(1000 + seed * 7 + k);
      if (art === 'zufall') { const idx = new Set(); while (idx.size < k) idx.add(Math.floor(r() * P.length)); return [...idx].map(i => P[i].slice()); }
      const C = [P[Math.floor(r() * P.length)].slice()];
      while (C.length < k) { const D = P.map(p => Math.min(...C.map(c => d2(p, c)))); let u = r() * D.reduce((a, b) => a + b, 0), i = 0;
        while (i < P.length - 1 && u > D[i]) { u -= D[i]; i++; } C.push(P[i].slice()); }
      return C;
    }
    const assign = C => P.map(p => { let b = 0, bd = 1e9; C.forEach((c, k) => { const d = d2(p, c); if (d < bd) { bd = d; b = k; } }); return b; });
    const update = (C, A) => C.map((c, k) => { const m = P.filter((p, i) => A[i] === k); return m.length ? [m.reduce((s, p) => s + p[0], 0) / m.length, m.reduce((s, p) => s + p[1], 0) / m.length] : c; });
    const wcss = (C, A) => P.reduce((s, p, i) => s + d2(p, C[A[i]]), 0);
    // Zustand nach n Halbschritten: gerade = Zentren frisch (vor Zuordnung bzw. nach Verschieben), ungerade = zugeordnet
    function zustand(n) {
      let C = init(+kIn.value, +seedIn.value, iSel.value), A = null, prev = null, conv = false;
      for (let s = 1; s <= n; s++) {
        if (s % 2) A = assign(C);
        else { const N = update(C, A); conv = N.every((c, k) => d2(c, C[k]) < 1e-14); prev = C; C = N; if (conv) { A = assign(C); break; } }
      }
      return { C, A, prev, conv };
    }
    function konvergiert(n) { const z = zustand(n + 2); return z.conv && n % 2 === 1; }
    function ellbogen() {
      const res = [];
      for (let k = 1; k <= 8; k++) { let best = 1e9; for (let t = 0; t < 5; t++) { let C = init(k, 50 + t, 'pp'), A;
        for (let it = 0; it < 40; it++) { A = assign(C); const N = update(C, A); if (N.every((c, j) => d2(c, C[j]) < 1e-14)) break; C = N; }
        best = Math.min(best, wcss(C, assign(C))); } res.push(best); }
      return res;
    }
    function draw() {
      kOut.textContent = kIn.value;
      const n = +stepIn.value, z = zustand(n), g = achsen(can);
      if (cV.checked) { const G = 60, cs = S / G; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
        const x = (i + 0.5) / G, y = 1 - (j + 0.5) / G; let b = 0, bd = 1e9; z.C.forEach((c, k) => { const d = d2([x, y], c); if (d < bd) { bd = d; b = k; } });
        g.fillStyle = LIGHT[b]; g.fillRect(OX + i * cs, OY + j * cs, cs + 0.6, cs + 0.6); } }
      g.strokeStyle = '#ccc'; g.strokeRect(OX, OY, S, S);
      P.forEach((p, i) => { g.fillStyle = z.A ? COL[z.A[i]] : '#999'; g.beginPath(); g.arc(px(p[0]), py(p[1]), 2.8, 0, 7); g.fill(); });
      if (z.prev && n % 2 === 0) z.prev.forEach((c, k) => { g.strokeStyle = '#222'; g.lineWidth = 1.5; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(px(c[0]), py(c[1])); g.lineTo(px(z.C[k][0]), py(z.C[k][1])); g.stroke(); g.setLineDash([]); });
      z.C.forEach((c, k) => { const X = px(c[0]), Y = py(c[1]); g.fillStyle = COL[k]; g.strokeStyle = '#111'; g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(X, Y - 10); g.lineTo(X + 9, Y + 6); g.lineTo(X - 9, Y + 6); g.closePath(); g.fill(); g.stroke(); });
      g.font = 'bold 13px Arial'; g.fillStyle = '#333';
      const phase = n === 0 ? L('Start: Zentren gesetzt', 'start: centres placed') : z.conv ? L('fertig: nichts ändert sich mehr', 'done: nothing changes any more')
        : n % 2 ? L('Schritt A: jedem Punkt das nächste Zentrum zuordnen', 'step A: assign each point to the nearest centre') : L('Schritt B: Zentren in die Mitte ihrer Punkte', 'step B: move centres to the mean of their points');
      g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(OX + 2, OY + S - 22, Math.min(S - 4, g.measureText(phase).width + 10), 20); g.fillStyle = '#222'; g.fillText(phase, OX + 6, OY + S - 7);
      // Ellbogen
      if (!elbow) elbow = ellbogen();
      const e = achsen(ell), W = ell.width, H = ell.height, mx = elbow[0], ex = k => 45 + (k - 1) / 7 * (W - 65), ey = v => H - 40 - v / mx * (H - 75);
      e.font = '12px Arial'; e.fillStyle = '#333'; e.fillText(L('Ellbogen: kleinste Streuung (WCSS) je k', 'elbow: smallest spread (WCSS) per k'), 10, 18);
      e.strokeStyle = '#999'; e.beginPath(); e.moveTo(45, 28); e.lineTo(45, H - 40); e.lineTo(W - 15, H - 40); e.stroke();
      for (let k = 1; k <= 8; k++) e.fillText(k, ex(k) - 3, H - 24); e.fillText('k', W / 2, H - 6);
      e.strokeStyle = '#2F6FDF'; e.lineWidth = 2; e.beginPath(); elbow.forEach((v, i) => (i ? e.lineTo(ex(i + 1), ey(v)) : e.moveTo(ex(1), ey(v)))); e.stroke();
      elbow.forEach((v, i) => { e.fillStyle = i + 1 === +kIn.value ? '#D62728' : '#2F6FDF'; e.beginPath(); e.arc(ex(i + 1), ey(v), i + 1 === +kIn.value ? 6 : 3.5, 0, 7); e.fill(); });
      const cur = z.A ? wcss(z.C, z.A) : null;
      if (cur !== null) { e.fillStyle = '#E67E22'; e.beginPath(); e.arc(ex(+kIn.value), ey(Math.min(cur, mx)), 5, 0, 7); e.fill(); e.fillText(L('aktueller Lauf', 'current run'), ex(+kIn.value) + 8, ey(Math.min(cur, mx)) - 6); }
      const it = Math.floor(n / 2);
      info.innerHTML = `<span>${L('Runden', 'rounds')}: <b>${it}</b></span><span>WCSS: <b>${cur === null ? '–' : fmt(cur, 3)}</b></span><span>${L('bestes bekanntes Ergebnis für k', 'best known result for k')} = ${kIn.value}: <b>${fmt(elbow[+kIn.value - 1], 3)}</b></span>`;
      root.setAttribute('data-ki-state', `k-Means: ${dSel.options[dSel.selectedIndex].text}, k = ${kIn.value}, Start ${iSel.options[iSel.selectedIndex].text}; ${it} ${L('Runden', 'rounds')}` +
        `${z.conv ? ' (' + L('konvergiert', 'converged') + ')' : ''}; WCSS ${cur === null ? '–' : fmt(cur, 3)} (${L('bestes bekanntes', 'best known')} ${fmt(elbow[+kIn.value - 1], 3)}); ` +
        `${L('Ellbogen-Kurve', 'elbow curve')}: ${elbow.map((v, i) => (i + 1) + ': ' + fmt(v, 2)).join(', ')}`);
    }
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    function reset() { stop(); stepIn.value = 0; draw(); }
    dSel.addEventListener('change', () => { P = daten(dSel.value); elbow = null; reset(); });
    kIn.addEventListener('input', reset); iSel.addEventListener('change', reset); cV.addEventListener('change', draw);
    seedIn.addEventListener('input', () => { stepIn.value = 0; draw(); }); stepIn.addEventListener('input', draw);
    b1.onclick = () => { stop(); if (!zustand(+stepIn.value).conv) { stepIn.value = +stepIn.value + 1; fire(stepIn); } };
    bRun.onclick = () => { stop(); timer = setInterval(() => { if (zustand(+stepIn.value).conv || +stepIn.value > 80) return stop(); stepIn.value = +stepIn.value + 1; fire(stepIn); }, 450); };
    bNeu.onclick = () => { stop(); seedIn.value = +seedIn.value + 1; fire(seedIn); };
    guard(root); P = daten(dSel.value); draw();
  }

  // ======================================================================= 2) Hierarchisches Clustering
  function hacPunkte(art) {
    const r = rand(art === 'kette' ? 9 : 5), P = [];
    if (art === 'gruppen') { [[0.2, 0.25, 6], [0.3, 0.75, 6], [0.72, 0.72, 7], [0.78, 0.22, 5]].forEach(([x, y, n]) => { for (let i = 0; i < n; i++) P.push([x + gauss(r) * 0.06, y + gauss(r) * 0.06]); }); P.push([0.52, 0.48]); }
    else { for (let i = 0; i < 12; i++) P.push([0.1 + i * 0.055, 0.5 + 0.04 * Math.sin(i) + gauss(r) * 0.01]); for (let i = 0; i < 8; i++) P.push([0.82 + gauss(r) * 0.05, 0.25 + gauss(r) * 0.05]); for (let i = 0; i < 5; i++) P.push([0.8 + gauss(r) * 0.04, 0.82 + gauss(r) * 0.04]); }
    return P;
  }
  function agglo(P, link) {
    // naive O(n³) – reicht für ~25 Punkte; liefert Liste der Zusammenführungen [a, b, Abstand, neueId]
    let cl = P.map((p, i) => ({ id: i, pts: [i] })); const merges = []; let nid = P.length;
    const dist = (A, B) => {
      if (link === 'ward') { const m = C => [C.reduce((s, i) => s + P[i][0], 0) / C.length, C.reduce((s, i) => s + P[i][1], 0) / C.length];
        return Math.sqrt(2 * A.length * B.length / (A.length + B.length) * d2(m(A), m(B))); }
      const ds = []; A.forEach(i => B.forEach(j => ds.push(Math.sqrt(d2(P[i], P[j])))));
      return link === 'single' ? Math.min(...ds) : link === 'complete' ? Math.max(...ds) : ds.reduce((s, v) => s + v, 0) / ds.length;
    };
    while (cl.length > 1) {
      let best = null;
      for (let a = 0; a < cl.length; a++) for (let b = a + 1; b < cl.length; b++) { const d = dist(cl[a].pts, cl[b].pts); if (!best || d < best.d) best = { a, b, d }; }
      const A = cl[best.a], B = cl[best.b], N = { id: nid++, pts: A.pts.concat(B.pts) };
      merges.push([A.id, B.id, best.d, N.id]); cl = cl.filter((c, i) => i !== best.a && i !== best.b); cl.push(N);
    }
    return merges;
  }
  function hac(root) {
    const dSel = sel([['gruppen', L('vier Gruppen + Einzelpunkt', 'four groups + single point')], ['kette', L('Kette + zwei Gruppen', 'chain + two groups')]], root.dataset.daten || 'gruppen');
    const lSel = sel([['single', 'Single'], ['complete', 'Complete'], ['average', 'Average'], ['ward', 'Ward']], root.dataset.linkage || 'average');
    const kIn = el('input', { type: 'range', min: 1, max: 25, step: 1, value: 4 });
    const kOut = el('b'), bAni = btn(L('▶ Zusammenführen abspielen', '▶ play merging'));
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Daten', 'data'), dSel), lab('Linkage', lSel), lab(el('span', {}, [L('Anzahl Cluster: ', 'number of clusters: '), kOut]), kIn), el('span', { class: 'lw-btns' }, [bAni])]));
    const can = el('canvas', { width: 320, height: 320, class: 'mf-can' }), den = el('canvas', { width: 420, height: 320, class: 'mf-can' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'mf-box' }, [can, den]), info);
    let P = [], M = [], timer = null;
    function berechnen() { P = hacPunkte(dSel.value); M = agglo(P, lSel.value); kIn.max = P.length; if (+kIn.value > P.length) kIn.value = P.length; }
    function draw() {
      const n = P.length, k = +kIn.value, done = n - k; kOut.textContent = k;
      // Clusterzugehörigkeit nach 'done' Zusammenführungen
      const par = {}; const find = x => (par[x] === undefined ? x : (par[x] = find(par[x])));
      for (let m = 0; m < done; m++) { par[M[m][0]] = M[m][3]; par[M[m][1]] = M[m][3]; }
      const roots = [...new Set(P.map((p, i) => find(i)))], gross = roots.map(r0 => [r0, P.filter((p, i) => find(i) === r0).length]).sort((a, b) => b[1] - a[1]);
      const farbe = {}; gross.forEach(([r0, c], j) => { farbe[r0] = c > 1 ? COL[j % COL.length] : '#999'; });
      const g = achsen(can); g.strokeStyle = '#ccc'; g.strokeRect(OX, OY, S, S);
      // Verbindungslinien der bisherigen Zusammenführungen (Schwerpunkte)
      const cen = {}; P.forEach((p, i) => { cen[i] = { x: p[0], y: p[1], n: 1 }; });
      for (let m = 0; m < done; m++) { const [a, b, , id] = M[m], A = cen[a], B = cen[b];
        g.strokeStyle = farbe[find(id)]; g.globalAlpha = 0.6; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px(A.x), py(A.y)); g.lineTo(px(B.x), py(B.y)); g.stroke(); g.globalAlpha = 1;
        cen[id] = { x: (A.x * A.n + B.x * B.n) / (A.n + B.n), y: (A.y * A.n + B.y * B.n) / (A.n + B.n), n: A.n + B.n }; }
      P.forEach((p, i) => { g.fillStyle = farbe[find(i)]; g.beginPath(); g.arc(px(p[0]), py(p[1]), 5, 0, 7); g.fill(); });
      if (done > 0 && done < n) { const [a, b] = M[done - 1], A = cen[a], B = cen[b]; g.strokeStyle = '#111'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(px(A.x), py(A.y)); g.lineTo(px(B.x), py(B.y)); g.stroke(); }
      // Dendrogramm
      const e = achsen(den), W = den.width, H = den.height, hmax = M[M.length - 1][2] * 1.05, top = 20, bot = H - 30;
      const ord = []; const kids = {}; M.forEach(([a, b, , id]) => { kids[id] = [a, b]; });
      (function walk(x) { if (x < n) ord.push(x); else { walk(kids[x][0]); walk(kids[x][1]); } })(M[M.length - 1][3]);
      const xpos = {}, hpos = {}; ord.forEach((i, j) => { xpos[i] = 30 + (j + 0.5) * (W - 45) / n; hpos[i] = 0; });
      const yh = h => bot - h / hmax * (bot - top);
      e.font = '12px Arial'; e.fillStyle = '#333'; e.fillText(L('Dendrogramm', 'dendrogram'), 34, 14);
      e.strokeStyle = '#999'; e.lineWidth = 1; e.beginPath(); e.moveTo(28, top); e.lineTo(28, bot); e.stroke();
      M.forEach(([a, b, h, id], m) => { xpos[id] = (xpos[a] + xpos[b]) / 2; hpos[id] = h;
        e.strokeStyle = m < done ? farbe[find(id)] : '#ccc'; e.lineWidth = m < done ? 2 : 1.2;
        e.beginPath(); e.moveTo(xpos[a], yh(hpos[a])); e.lineTo(xpos[a], yh(h)); e.lineTo(xpos[b], yh(h)); e.lineTo(xpos[b], yh(hpos[b])); e.stroke(); });
      ord.forEach(i => { e.fillStyle = farbe[find(i)]; e.beginPath(); e.arc(xpos[i], bot + 6, 3.5, 0, 7); e.fill(); });
      if (done > 0 && done < n) { const cut = (M[done - 1][2] + (done < M.length ? M[done][2] : hmax)) / 2;
        e.strokeStyle = '#D62728'; e.setLineDash([6, 4]); e.lineWidth = 1.5; e.beginPath(); e.moveTo(28, yh(cut)); e.lineTo(W - 8, yh(cut)); e.stroke(); e.setLineDash([]);
        e.fillStyle = '#D62728'; e.fillText(L('Schnitt', 'cut') + ` → ${k}`, W - 90, yh(cut) - 5); }
      e.fillStyle = '#666'; e.save(); e.translate(12, H / 2 + 40); e.rotate(-Math.PI / 2); e.fillText(L('Abstand beim Zusammenführen', 'distance at merge'), 0, 0); e.restore();
      const echt = gross.filter(([, c]) => c > 1).length, einzel = gross.filter(([, c]) => c === 1).length;
      info.innerHTML = `<span>${L('Zusammenführungen', 'merges')}: <b>${done}</b> / ${n - 1}</span><span>${L('Cluster mit ≥ 2 Punkten', 'clusters with ≥ 2 points')}: <b>${echt}</b></span><span>${L('Einzelpunkte', 'single points')}: <b>${einzel}</b></span>` +
        (done ? `<span>${L('letzter Abstand', 'last distance')}: <b>${fmt(M[done - 1][2], 3)}</b></span>` : '');
      root.setAttribute('data-ki-state', `HAC ${lSel.value} linkage, ${dSel.options[dSel.selectedIndex].text}: ${k} ${L('Cluster', 'clusters')} (${echt} ${L('mit ≥ 2 Punkten', 'with ≥ 2 points')}, ${einzel} ${L('Einzelpunkte', 'single points')}); ` +
        `${L('Abstände der letzten 5 Zusammenführungen', 'distances of the last 5 merges')}: ${M.slice(-5).map(m => fmt(m[2], 2)).join(', ')}`);
    }
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    dSel.addEventListener('change', () => { stop(); berechnen(); draw(); });
    lSel.addEventListener('change', () => { stop(); berechnen(); draw(); });
    kIn.addEventListener('input', e => { if (e.isTrusted) stop(); draw(); });
    bAni.onclick = () => { stop(); kIn.value = P.length; fire(kIn); timer = setInterval(() => { if (+kIn.value <= 1) return stop(); kIn.value = +kIn.value - 1; fire(kIn); }, 500); };
    guard(root); berechnen(); draw();
  }

  // ======================================================================= 3) DBSCAN
  function dbscanLauf(P, eps, mp) {
    const n = P.length, e2 = eps * eps, N = P.map(p => P.map((q, j) => j).filter(j => d2(p, P[j]) <= e2));
    const core = N.map(a => a.length >= mp), lab = new Array(n).fill(-2), events = []; let c = -1;   // -2 unbesucht, -1 Rauschen
    for (let i = 0; i < n; i++) {
      if (lab[i] !== -2) continue;
      if (!core[i]) { lab[i] = -1; continue; }
      c++; lab[i] = c; events.push([i, c]); const queue = [...N[i]];
      while (queue.length) { const j = queue.shift();
        if (lab[j] === -1) { lab[j] = c; events.push([j, c]); }
        if (lab[j] !== -2) continue;
        lab[j] = c; events.push([j, c]); if (core[j]) queue.push(...N[j]); }
    }
    return { lab, core, events, nCl: c + 1 };
  }
  function dbscan(root) {
    const dSel = sel(DSETS, root.dataset.daten || 'moons');
    const eIn = el('input', { type: 'range', min: 0.01, max: 0.2, step: 0.005, value: root.dataset.eps || 0.05 }), mIn = el('input', { type: 'range', min: 2, max: 15, step: 1, value: root.dataset.minpts || 5 });
    const eOut = el('b'), mOut = el('b'), bAni = btn(L('▶ Ablauf zeigen', '▶ show process'));
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Daten', 'data'), dSel), lab(el('span', {}, ['ε = ', eOut]), eIn), lab(el('span', {}, ['minPts = ', mOut]), mIn), el('span', { class: 'lw-btns' }, [bAni])]));
    const can = el('canvas', { width: 320, height: 320, class: 'mf-can' }), kd = el('canvas', { width: 330, height: 320, class: 'mf-can' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'mf-box' }, [can, kd]), info);
    let P = [], timer = null, shown = null;
    function draw() {
      const eps = +eIn.value, mp = +mIn.value; eOut.textContent = fmt(eps, 3); mOut.textContent = mp;
      const R = dbscanLauf(P, eps, mp), g = achsen(can); g.strokeStyle = '#ccc'; g.strokeRect(OX, OY, S, S);
      let labs = R.lab, cur = null;
      if (shown !== null) { labs = new Array(P.length).fill(-2); R.events.slice(0, shown).forEach(([i, c]) => { labs[i] = c; }); cur = shown > 0 ? R.events[shown - 1][0] : null; }
      if (cur !== null && R.core[cur]) { g.fillStyle = 'rgba(47,111,223,0.12)'; g.strokeStyle = '#2F6FDF'; g.beginPath(); g.arc(px(P[cur][0]), py(P[cur][1]), eps * S, 0, 7); g.fill(); g.stroke(); }
      P.forEach((p, i) => { const l = labs[i], X = px(p[0]), Y = py(p[1]);
        if (l === -1 || (shown === null && l < 0)) { g.strokeStyle = '#999'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(X - 3, Y - 3); g.lineTo(X + 3, Y + 3); g.moveTo(X + 3, Y - 3); g.lineTo(X - 3, Y + 3); g.stroke(); return; }
        if (l === -2) { g.fillStyle = '#ccc'; g.beginPath(); g.arc(X, Y, 2.5, 0, 7); g.fill(); return; }
        g.fillStyle = COL[l % COL.length]; g.beginPath(); g.arc(X, Y, R.core[i] ? 3.6 : 2.6, 0, 7); g.fill();
        if (!R.core[i]) { g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); } });
      // ε-Kreis als Maßstab
      g.strokeStyle = '#D62728'; g.lineWidth = 1.2; g.beginPath(); g.arc(OX + S - 8 - eps * S, OY + 8 + eps * S, eps * S, 0, 7); g.stroke();
      g.fillStyle = '#D62728'; g.font = '12px Arial'; g.fillText('ε', OX + S - 12 - eps * S, OY + 12 + eps * S);
      // k-Distanz-Diagramm
      const kdist = P.map(p => P.map(q => Math.sqrt(d2(p, q))).sort((a, b) => a - b)[Math.min(mp - 1, P.length - 1)]).sort((a, b) => a - b);
      const e = achsen(kd), W = kd.width, H = kd.height, mx = Math.max(0.2, kdist[kdist.length - 1]), kx = i => 45 + i / (kdist.length - 1) * (W - 60), ky = v => H - 40 - Math.min(v, mx) / mx * (H - 75);
      e.font = '12px Arial'; e.fillStyle = '#333'; e.fillText(L(`k-Distanz: Abstand zum ${mp}. Punkt (inkl. selbst)`, `k-distance: distance to point no. ${mp} (incl. itself)`), 8, 18);
      e.strokeStyle = '#999'; e.beginPath(); e.moveTo(45, 28); e.lineTo(45, H - 40); e.lineTo(W - 15, H - 40); e.stroke();
      e.fillText(L('Punkte, sortiert', 'points, sorted'), W / 2 - 40, H - 14);
      [0, mx / 2, mx].forEach(v => e.fillText(fmt(v, 2), 6, ky(v) + 4));
      e.strokeStyle = '#2F6FDF'; e.lineWidth = 2; e.beginPath(); kdist.forEach((v, i) => (i ? e.lineTo(kx(i), ky(v)) : e.moveTo(kx(i), ky(v)))); e.stroke();
      e.strokeStyle = '#D62728'; e.setLineDash([5, 4]); e.beginPath(); e.moveTo(45, ky(eps)); e.lineTo(W - 15, ky(eps)); e.stroke(); e.setLineDash([]);
      e.fillStyle = '#D62728'; e.fillText('ε', W - 26, ky(eps) - 5);
      const nNoise = R.lab.filter(l => l < 0).length, nCore = R.core.filter(Boolean).length;
      info.innerHTML = `<span>${L('Cluster', 'clusters')}: <b>${R.nCl}</b></span><span>${L('Kernpunkte', 'core points')}: <b>${nCore}</b></span><span>${L('Rauschen', 'noise')}: <b>${nNoise}</b> / ${P.length}</span>` +
        (shown !== null ? `<span>${L('Ablauf', 'process')}: <b>${shown}</b> / ${R.events.length}</span>` : '');
      root.setAttribute('data-ki-state', `DBSCAN ${dSel.options[dSel.selectedIndex].text}, ε = ${fmt(eps, 3)}, minPts = ${mp}: ${R.nCl} ${L('Cluster', 'clusters')}, ${nCore} ${L('Kernpunkte', 'core points')}, ${nNoise} ${L('Rauschpunkte', 'noise points')} ${L('von', 'of')} ${P.length}`);
      return R;
    }
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } shown = null; };
    dSel.addEventListener('change', () => { stop(); P = daten(dSel.value); draw(); });
    [eIn, mIn].forEach(i => i.addEventListener('input', () => { stop(); draw(); }));
    bAni.onclick = () => { stop(); shown = 0; const R = draw(), step = Math.max(1, Math.round(R.events.length / 120));
      timer = setInterval(() => { shown = Math.min(R.events.length, shown + step); draw(); if (shown >= R.events.length) { clearInterval(timer); timer = null; setTimeout(() => { if (!timer) { shown = null; draw(); } }, 900); } }, 60); };
    guard(root); P = daten(dSel.value); draw();
  }

  // ======================================================================= 4) PCA: Richtung drehen
  function pcaDaten(art) {
    const r = rand(art === 'schwach' ? 8 : art === 'gruppen' ? 12 : 4), P = [];
    for (let i = 0; i < 120; i++) {
      if (art === 'gruppen') { const g = i % 2 ? 1 : -1, t = gauss(r); P.push([t * 1.1 - g * 0.3 + gauss(r) * 0.07, t * 0.66 + g * 0.5 + gauss(r) * 0.07, g]); }
      else { const t = gauss(r), s = art === 'schwach' ? 0.75 : 0.28; P.push([t * 1.1 + gauss(r) * s * 0.6, t * 0.7 + gauss(r) * s]); }
    }
    const m = [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
    return P.map(p => [p[0] - m[0], p[1] - m[1], p[2]]);
  }
  function pca(root) {
    const dSel = sel([['stark', L('stark korreliert', 'strongly correlated')], ['schwach', L('schwach korreliert', 'weakly correlated')], ['gruppen', L('zwei Gruppen', 'two groups')]], root.dataset.daten || 'stark');
    const aIn = el('input', { type: 'range', min: 0, max: 179, step: 1, value: 90 }), aOut = el('b');
    const bPca = btn(L('PCA berechnen', 'compute PCA')), bP2 = btn('PC2');
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Daten', 'data'), dSel), lab(el('span', {}, [L('Richtung: ', 'direction: '), aOut]), aIn), el('span', { class: 'lw-btns' }, [bPca, bP2])]));
    const can = el('canvas', { width: 340, height: 320, class: 'mf-can' }), cur = el('canvas', { width: 330, height: 320, class: 'mf-can' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'mf-box' }, [can, cur]), info);
    let P = [], timer = null;
    const varAt = deg => { const a = deg * Math.PI / 180, u = [Math.cos(a), Math.sin(a)]; return P.reduce((s, p) => s + (p[0] * u[0] + p[1] * u[1]) ** 2, 0) / P.length; };
    function opt() { const sxx = P.reduce((s, p) => s + p[0] * p[0], 0), syy = P.reduce((s, p) => s + p[1] * p[1], 0), sxy = P.reduce((s, p) => s + p[0] * p[1], 0);
      let a = 0.5 * Math.atan2(2 * sxy, sxx - syy) * 180 / Math.PI; return (a + 180) % 180; }
    function draw() {
      const deg = +aIn.value, a = deg * Math.PI / 180, u = [Math.cos(a), Math.sin(a)]; aOut.textContent = deg + '°';
      const tot = P.reduce((s, p) => s + p[0] ** 2 + p[1] ** 2, 0) / P.length, v = varAt(deg), best = opt(), vb = varAt(best);
      const g = achsen(can), W = can.width, H = can.height, sc = 62, cx = W / 2, cy = H / 2, X = x => cx + x * sc, Y = y => cy - y * sc;
      g.strokeStyle = '#eee'; g.beginPath(); g.moveTo(10, cy); g.lineTo(W - 10, cy); g.moveTo(cx, 10); g.lineTo(cx, H - 10); g.stroke();
      P.forEach(p => { const z = p[0] * u[0] + p[1] * u[1], q = [z * u[0], z * u[1]];
        g.strokeStyle = 'rgba(214,39,40,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); g.lineTo(X(q[0]), Y(q[1])); g.stroke(); });
      g.strokeStyle = '#E67E22'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(-3 * u[0]), Y(-3 * u[1])); g.lineTo(X(3 * u[0]), Y(3 * u[1])); g.stroke();
      P.forEach(p => { g.fillStyle = p[2] === undefined ? '#555' : p[2] > 0 ? '#2F6FDF' : '#1f9d6b'; g.beginPath(); g.arc(X(p[0]), Y(p[1]), 3, 0, 7); g.fill();
        const z = p[0] * u[0] + p[1] * u[1]; g.fillStyle = '#E67E22'; g.beginPath(); g.arc(X(z * u[0]), Y(z * u[1]), 2.4, 0, 7); g.fill(); });
      g.font = '12px Arial'; g.fillStyle = '#333'; g.fillText(L('Merkmal 1', 'feature 1'), W - 70, cy + 16);
      g.save(); g.translate(cx - 6, 74); g.rotate(-Math.PI / 2); g.fillText(L('Merkmal 2', 'feature 2'), 0, 0); g.restore();
      // Kurve: erhaltene Varianz über dem Winkel
      const e = achsen(cur), w = cur.width, h = cur.height, ex = d => 45 + d / 180 * (w - 60), ey = p => h - 40 - p * (h - 75);
      e.font = '12px Arial'; e.fillStyle = '#333'; e.fillText(L('erhaltene Varianz je Richtung', 'variance kept per direction'), 10, 18);
      e.strokeStyle = '#999'; e.beginPath(); e.moveTo(45, 28); e.lineTo(45, h - 40); e.lineTo(w - 15, h - 40); e.stroke();
      [0, 0.25, 0.5, 0.75, 1].forEach(p => { e.fillText(Math.round(p * 100) + ' %', 6, ey(p) + 4); });
      [0, 45, 90, 135, 180].forEach(d => e.fillText(d + '°', ex(d) - 8, h - 24));
      e.strokeStyle = '#2F6FDF'; e.lineWidth = 2; e.beginPath(); for (let d = 0; d <= 180; d += 2) { const y = ey(varAt(d) / tot); d ? e.lineTo(ex(d), y) : e.moveTo(ex(d), y); } e.stroke();
      e.fillStyle = '#E67E22'; e.beginPath(); e.arc(ex(deg), ey(v / tot), 6, 0, 7); e.fill();
      e.strokeStyle = '#1f9d6b'; e.setLineDash([4, 3]); e.beginPath(); e.moveTo(ex(best), 28); e.lineTo(ex(best), h - 40); e.stroke(); e.setLineDash([]);
      e.fillStyle = '#1f9d6b'; e.fillText('PC1', ex(best) + 4, 40);
      info.innerHTML = `<span>${L('erhaltene Varianz', 'variance kept')}: <b>${Math.round(100 * v / tot)} %</b></span><span>${L('Rekonstruktionsfehler', 'reconstruction error')}: <b>${Math.round(100 * (1 - v / tot))} %</b></span>` +
        `<span>PC1: <b>${Math.round(best)}°</b>, <b>${Math.round(100 * vb / tot)} %</b></span>`;
      root.setAttribute('data-ki-state', `PCA ${dSel.options[dSel.selectedIndex].text}: ${L('Richtung', 'direction')} ${deg}°, ${L('erhaltene Varianz', 'variance kept')} ${Math.round(100 * v / tot)} %; ` +
        `PC1 ${L('bei', 'at')} ${Math.round(best)}° ${L('mit', 'with')} ${Math.round(100 * vb / tot)} %, PC2 ${Math.round(100 * (1 - vb / tot))} %`);
    }
    const stop = () => { if (timer) { clearInterval(timer); timer = null; } };
    function dreheZu(z) { stop(); let cur0 = +aIn.value; let diff = ((z - cur0 + 270) % 180) - 90;
      timer = setInterval(() => { const st = Math.sign(diff) * Math.min(3, Math.abs(diff)); diff -= st; aIn.value = (Math.round(+aIn.value + st) + 180) % 180; fire(aIn); if (Math.abs(diff) < 0.5) { aIn.value = Math.round(z) % 180; fire(aIn); stop(); } }, 30); }
    dSel.addEventListener('change', () => { stop(); P = pcaDaten(dSel.value); draw(); });
    aIn.addEventListener('input', e => { if (e.isTrusted) stop(); draw(); });
    bPca.onclick = () => dreheZu(opt()); bP2.onclick = () => dreheZu((opt() + 90) % 180);
    guard(root); P = pcaDaten(dSel.value); draw();
  }

  window.UNSUPWIDGETS = { kmeans, hac, dbscan, pca };
  Object.assign(window.NN_WIDGETS = window.NN_WIDGETS || {}, window.UNSUPWIDGETS);   // bei widgets.js anmelden
})();
