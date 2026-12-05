/* Widgets für Kapitel 3 (Daten und Training). Reines JavaScript, läuft offline.
 *  ertragskarte – Rohdaten eines Ertragsmonitors bereinigen: Wendevorgänge, Füllzeiten, Ausreißer, GPS-Fehler, Duplikate
 *                 ::: {.nn-widget data-widget="ertragskarte"}
 *  skalierung   – Merkmale skalieren (keine, Min-Max, z-Score) und sehen, was k-Means daraus macht
 *                 ::: {.nn-widget data-widget="skalierung" data-skala="keine"}
 *  lernkurve    – Wie viele Daten? Lernkurve eines k-NN-Klassifikators bei wachsender Datenmenge und Labelrauschen
 *                 ::: {.nn-widget data-widget="lernkurve"}
 * Alle Daten sind synthetisch (Beispielwerte, keine Messergebnisse).
 */
(function () {
  const DE = (document.documentElement.lang || 'de').slice(0, 2) === 'de';
  const L = (de, en) => (DE ? de : en);
  const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === 'class' ? (e.className = v) : e.setAttribute(k, v); kids.forEach(c => e.append(c)); return e; };
  const sel = (opts, val) => { const s = el('select'); opts.forEach(([v, t]) => { const o = el('option', { value: v }, [t]); if (String(v) === String(val)) o.selected = true; s.append(o); }); return s; };
  const lab = (t, inp, cls = 'lw-sl') => el('label', { class: cls }, [t, inp]);
  const cb = (t, on) => { const i = el('input', { type: 'checkbox' }); i.checked = on; return [i, el('label', { class: 'lw-cb' }, [i, ' ' + t])]; };
  const guard = root => root.addEventListener('keydown', e => e.stopPropagation());
  const fmt = (x, d = 2) => (DE ? x.toFixed(d).replace('.', ',') : x.toFixed(d));
  const pct = x => fmt(100 * x, 0) + ' %';
  function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  // Farbskala gelb → grün → blau (ähnlich viridis, umgekehrt)
  const STOPS = [[253, 231, 37], [94, 201, 98], [33, 145, 140], [59, 82, 139], [68, 1, 84]];
  function farbe(t) { t = Math.max(0, Math.min(1, t)) * (STOPS.length - 1); const i = Math.min(STOPS.length - 2, Math.floor(t)), f = t - i;
    const c = STOPS[i].map((v, k) => Math.round(v + (STOPS[i + 1][k] - v) * f)); return `rgb(${c})`; }

  // ======================================================================= 1) Ertragskarte bereinigen
  function ertragsdaten() {
    const r = rand(21), P = [];
    const wahr = (x, y) => 8.8 + 1.3 * Math.sin(x / 70) * Math.cos(y / 55) - 3.6 * Math.exp(-((x - 210) ** 2 + (y - 60) ** 2) / 2600) + 0.8 * (y / 200);
    let t = 0;
    for (let b = 0; b < 22; b++) {               // 22 Bahnen à 9 m Arbeitsbreite, abwechselnd hin und zurück
      const y = 4.5 + 9 * b, dir = b % 2 ? -1 : 1, n = 96;
      for (let k = 0; k < n; k++) {
        const x = dir > 0 ? 3 + k * 3.1 : 297 - k * 3.1;
        const yt = wahr(x, y), p = { x: x + gauss(r) * 0.3, y: y + gauss(r) * 0.3, t: t++, v: 6.5 + gauss(r) * 0.3, wahr: yt, typ: 'ok' };
        p.m = yt + gauss(r) * 0.35;
        if (k < 7) { p.m = yt * (k / 7) ** 1.6 + gauss(r) * 0.2; p.typ = 'fuell'; }             // Füllzeit am Bahnanfang
        else if (k > n - 4) { p.m = yt * ((n - k) / 4) + gauss(r) * 0.2; p.typ = 'fuell'; }    // Schneidwerk hebt aus
        else if (r() < 0.018) { p.m = yt * (2 + r() * 1.5); p.typ = 'spitze'; }                 // Sensorspitze
        else if (r() < 0.012) { p.m = yt * (0.2 + 0.3 * r()); p.typ = 'spitze'; }               // Einbruch (Verstopfung)
        if (r() < 0.006) { p.y = r() < 0.5 ? -6 - r() * 8 : 207 + r() * 10; p.x += (r() - 0.5) * 60; p.typ = 'gps'; }  // GPS-Sprung
        P.push(p);
        if (r() < 0.012) P.push({ ...p, typ: 'dup' });                                          // doppelt gespeicherter Datensatz
      }
      // Wendevorgang am Vorgewende: langsam, kein Ertrag
      for (let k = 0; k < 6; k++) {
        const xe = dir > 0 ? 300 + 4 * Math.sin(k / 5 * Math.PI) : -4 * Math.sin(k / 5 * Math.PI);
        P.push({ x: xe, y: y + 1.5 * k, t: t++, v: 1 + r() * 0.8, m: Math.max(0, r() * 0.6), wahr: NaN, typ: 'wende' });
      }
    }
    P.forEach(p => { p.m = Math.max(0, p.m); });
    return P;
  }
  function ertragskarte(root) {
    const [cW, lW] = cb(L('Wendevorgänge (< 3 km/h)', 'headland turns (< 3 km/h)'), false);
    const [cD, lD] = cb(L('Duplikate', 'duplicates'), false);
    const [cG, lG] = cb(L('Position außerhalb des Schlags', 'position outside the field'), false);
    const fIn = el('input', { type: 'range', min: 0, max: 10, step: 1, value: 0 });
    const zIn = el('input', { type: 'range', min: 1.5, max: 6, step: 0.5, value: 6 });
    const [cZ, lZ] = cb('', false);
    const [cS, lS] = cb(L('entfernte Punkte zeigen', 'show removed points'), true);
    const fOut = el('b'), zOut = el('b');
    root.append(el('div', { class: 'lw-ctrl' }, [lW, lD, lG,
      lab(el('span', {}, [L('Bahnanfang/-ende kürzen: ', 'trim start/end of pass: '), fOut]), fIn),
      el('span', { class: 'lw-sl' }, [el('span', {}, [L('Ausreißer: |z| > ', 'outliers: |z| > '), zOut]), el('span', {}, [cZ, zIn])]), lS]));
    const can = el('canvas', { width: 540, height: 330, class: 'mf-can' }), hist = el('canvas', { width: 250, height: 330, class: 'mf-can' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'mf-box' }, [can, hist]), info);
    const P = ertragsdaten();
    function filtern() {
      const nf = +fIn.value, seen = new Set(), keep = [];
      // Position je Bahn bestimmen, um Anfang/Ende zu kürzen
      const bahn = new Map();
      P.forEach(p => { if (p.typ === 'wende') return; const b = Math.round((p.y - 4.5) / 9); if (!bahn.has(b)) bahn.set(b, []); bahn.get(b).push(p); });
      const pos = new Map();
      bahn.forEach(arr => { const s = arr.filter(p => p.typ !== 'dup').sort((a, b) => a.t - b.t); s.forEach((p, i) => pos.set(p, [i, s.length - 1 - i])); });
      for (const p of P) {
        let ok = true;
        if (cW.checked && p.v < 3) ok = false;
        if (cD.checked) { const key = p.t; if (seen.has(key)) ok = false; seen.add(key); }
        if (cG.checked && (p.x < -6 || p.x > 306 || p.y < -2 || p.y > 202)) ok = false;
        if (nf && pos.has(p)) { const [a, b] = pos.get(p); if (a < nf || b < Math.round(nf / 2)) ok = false; }
        if (nf && p.typ === 'dup') { const q = P.find(o => o.t === p.t && o !== p); if (q && pos.has(q)) { const [a, b] = pos.get(q); if (a < nf || b < Math.round(nf / 2)) ok = false; } }
        keep.push(ok);
      }
      if (cZ.checked) for (let rep = 0; rep < 3; rep++) {   // iterativ (sigma clipping): Mittelwert und Std. nach jedem Durchgang neu
        const v = P.filter((p, i) => keep[i]).map(p => p.m), mu = v.reduce((s, x) => s + x, 0) / v.length,
          sd = Math.sqrt(v.reduce((s, x) => s + (x - mu) ** 2, 0) / v.length), z = +zIn.value;
        P.forEach((p, i) => { if (keep[i] && Math.abs(p.m - mu) > z * sd) keep[i] = false; });
      }
      return keep;
    }
    function draw() {
      fOut.textContent = fIn.value + ' ' + L('Punkte', 'points'); zOut.textContent = cZ.checked ? fmt(+zIn.value, 1) : L('aus', 'off');
      zIn.disabled = !cZ.checked;
      const keep = filtern(), K = P.filter((p, i) => keep[i]);
      const g = can.getContext('2d'), W = can.width, H = can.height;
      g.clearRect(0, 0, W, H);
      const s = 1.25, sx = x => 25 + (x + 15) * s, sy = y => H - 15 - (y + 15) * s;
      g.strokeStyle = '#999'; g.setLineDash([4, 3]); g.strokeRect(sx(0), sy(200), sx(300) - sx(0), sy(0) - sy(200)); g.setLineDash([]);
      g.fillStyle = '#666'; g.font = '11px Arial'; g.fillText(L('Schlaggrenze 300 × 200 m', 'field boundary 300 × 200 m'), sx(0), sy(200) - 5);
      P.forEach((p, i) => {
        if (!keep[i]) { if (cS.checked) { g.strokeStyle = '#c33'; g.lineWidth = 1; const X = sx(p.x), Y = sy(p.y); g.beginPath(); g.moveTo(X - 2.5, Y - 2.5); g.lineTo(X + 2.5, Y + 2.5); g.moveTo(X + 2.5, Y - 2.5); g.lineTo(X - 2.5, Y + 2.5); g.stroke(); } return; }
        g.fillStyle = farbe((p.m - 4) / 8); g.fillRect(sx(p.x) - 2, sy(p.y) - 2, 4, 4);
      });
      // Farblegende
      for (let k = 0; k < 100; k++) { g.fillStyle = farbe(k / 100); g.fillRect(W - 40, H - 40 - k * 2.4, 14, 2.5); }
      g.fillStyle = '#333'; g.font = '11px Arial'; g.fillText('12', W - 22, H - 276); g.fillText('8', W - 22, H - 158); g.fillText('4', W - 22, H - 40);
      g.fillText('t/ha', W - 42, H - 290);
      // Histogramm
      const h = hist.getContext('2d'), hw = hist.width, hh = hist.height; h.clearRect(0, 0, hw, hh);
      const bins = new Array(30).fill(0), bx = v => Math.min(29, Math.max(0, Math.floor(v / 20 * 30)));
      K.forEach(p => bins[bx(p.m)]++);
      const mx = Math.max(...bins, 1);
      h.font = '12px Arial'; h.fillStyle = '#333'; h.fillText(L('Verteilung (behalten)', 'distribution (kept)'), 10, 16);
      bins.forEach((c, k) => { h.fillStyle = farbe((k / 30 * 20 - 4) / 8); const bh = c / mx * (hh - 70); h.fillRect(14 + k * 7.4, hh - 30 - bh, 6.6, bh); });
      h.strokeStyle = '#999'; h.beginPath(); h.moveTo(12, hh - 30); h.lineTo(hw - 8, hh - 30); h.stroke();
      h.fillStyle = '#333'; [0, 5, 10, 15, 20].forEach(v => h.fillText(v, 10 + v / 20 * 222, hh - 15)); h.fillText('t/ha', hw - 34, hh - 3);
      // Kennzahlen
      const echt = K.filter(p => !isNaN(p.wahr)), mean = K.reduce((s, p) => s + p.m, 0) / Math.max(1, K.length),
        rmse = Math.sqrt(echt.reduce((s, p) => s + (p.m - p.wahr) ** 2, 0) / Math.max(1, echt.length) + (K.length - echt.length) * 0),
        wende = K.filter(p => isNaN(p.wahr)).length, falsch = K.filter(p => p.typ !== 'ok').length,
        gutWeg = P.filter((p, i) => !keep[i] && p.typ === 'ok').length, nOk = P.filter(p => p.typ === 'ok').length;
      const wm = P.filter(p => p.typ === 'ok').reduce((s, p) => s + p.wahr, 0) / nOk;
      info.innerHTML = `<span>${L('behalten', 'kept')}: <b>${K.length}</b> / ${P.length}</span><span>${L('fehlerhafte Punkte übrig', 'faulty points left')}: <b>${falsch}</b></span>` +
        `<span>${L('gute Punkte entfernt', 'good points removed')}: <b>${gutWeg}</b> (${pct(gutWeg / nOk)})</span><span>${L('mittlerer Ertrag', 'mean yield')}: <b>${fmt(mean, 2)}</b> t/ha (${L('wahr', 'true')} ${fmt(wm, 2)})</span>`;
      root.setAttribute('data-ki-state', `${L('Filter', 'filters')}: ${L('Wende', 'turns')} ${cW.checked ? L('an', 'on') : L('aus', 'off')}, ${L('Duplikate', 'duplicates')} ${cD.checked ? L('an', 'on') : L('aus', 'off')}, ` +
        `GPS ${cG.checked ? L('an', 'on') : L('aus', 'off')}, ${L('Bahnanfang kürzen', 'trim pass start')} ${fIn.value}, z ${cZ.checked ? zIn.value : L('aus', 'off')}; ` +
        `${L('behalten', 'kept')} ${K.length}/${P.length}, ${L('fehlerhafte übrig', 'faulty left')} ${falsch}, ${L('gute entfernt', 'good removed')} ${gutWeg}, ` +
        `${L('mittlerer Ertrag', 'mean yield')} ${fmt(mean, 2)} t/ha (${L('wahr', 'true')} ${fmt(wm, 2)}), RMSE ${fmt(rmse, 2)}`);
    }
    [cW, cD, cG, cZ, cS].forEach(i => i.addEventListener('change', draw));
    [fIn, zIn].forEach(i => i.addEventListener('input', draw));
    guard(root); draw();
  }

  // ======================================================================= 2) Skalierung und k-Means
  function bodendaten(ausreisser) {
    const r = rand(7), X = [], g = [];
    for (let k = 0; k < 50; k++) { const grp = k < 25 ? 0 : 1; X.push([500 + r() * 300, (grp ? 7.1 : 5.5) + gauss(r) * 0.2]); g.push(grp); }
    if (ausreisser) { X.push([650, 12.0]); g.push(-1); }   // Messfehler im Labor
    return [X, g];
  }
  function skalierung(root) {
    const sSel = sel([['keine', L('keine', 'none')], ['minmax', 'Min-Max [0, 1]'], ['z', L('z-Score (Standardisierung)', 'z-score (standardisation)')]], root.dataset.skala || 'keine');
    const [cA, lA] = cb(L('Ausreißer: Messfehler pH 12', 'outlier: measurement error pH 12'), false);
    const bK = el('button', { type: 'button' }, [L('k-Means neu starten', 'restart k-means')]);
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Skalierung', 'scaling'), sSel), lA, el('span', { class: 'lw-btns' }, [bK])]));
    const can = el('canvas', { width: 560, height: 320, class: 'mf-can' }), tab = el('canvas', { width: 230, height: 320, class: 'mf-can' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'mf-box' }, [can, tab]), info);
    let timer = null;
    function trafo(X, art) {
      const col = j => X.map(x => x[j]), st = j => { const c = col(j).slice().sort((a, b) => a - b), n = c.length, m = c.reduce((s, v) => s + v, 0) / n;
        const q = p => c[Math.min(n - 1, Math.max(0, Math.round(p * (n - 1))))];
        return { mn: c[0], mx: c[n - 1], m, sd: Math.sqrt(c.reduce((s, v) => s + (v - m) ** 2, 0) / n), med: q(0.5), iqr: q(0.75) - q(0.25) }; };
      const S = [st(0), st(1)];
      const f = (v, s) => art === 'minmax' ? (v - s.mn) / (s.mx - s.mn) : art === 'z' ? (v - s.m) / s.sd : v;
      return [X.map(x => [f(x[0], S[0]), f(x[1], S[1])]), S];
    }
    function kmeans(Z) {   // k-Means++-Start, 8 Neustarts mit festem Zufallsstartwert; der beste Lauf wird animiert
      const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2, r = rand(5);
      let best = null;
      for (let run = 0; run < 8; run++) {
        let c = [Z[Math.floor(r() * Z.length)].slice()];
        const D = Z.map(z => d2(z, c[0])); let u = r() * D.reduce((a, b) => a + b, 0), i = 0;
        while (i < Z.length - 1 && u > D[i]) { u -= D[i]; i++; }
        c.push(Z[i].slice());
        const hist = [];
        for (let it = 0; it < 15; it++) {
          const a = Z.map(z => (d2(z, c[0]) <= d2(z, c[1]) ? 0 : 1));
          hist.push({ c: c.map(v => v.slice()), a });
          const nc = [0, 1].map(k => { const m = Z.filter((z, j) => a[j] === k); return m.length ? [m.reduce((s, z) => s + z[0], 0) / m.length, m.reduce((s, z) => s + z[1], 0) / m.length] : c[k]; });
          if (nc.every((v, k) => d2(v, c[k]) < 1e-12)) break; c = nc;
        }
        const last = hist[hist.length - 1], w = Z.reduce((s, z, j) => s + d2(z, last.c[last.a[j]]), 0);
        if (!best || w < best.w) best = { hist, w };
      }
      return best.hist;
    }
    function zeichne(Z, X, g, step, S) {
      const a = step.a, c = step.c, ctx = can.getContext('2d'), W = can.width, H = can.height;
      ctx.clearRect(0, 0, W, H);
      const xs = Z.map(z => z[0]).concat(c.map(v => v[0])), ys = Z.map(z => z[1]).concat(c.map(v => v[1]));
      let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      // gleicher Maßstab auf beiden Achsen: so „sieht“ ein abstandsbasiertes Verfahren die Daten
      const pw = W - 70, ph = H - 60, sc = Math.min(pw / Math.max(1e-9, x1 - x0), ph / Math.max(1e-9, y1 - y0)) * 0.92;
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, px = x => 50 + pw / 2 + (x - cx) * sc, py = y => 20 + ph / 2 - (y - cy) * sc;
      ctx.strokeStyle = '#999'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(45, 15); ctx.lineTo(45, H - 38); ctx.lineTo(W - 10, H - 38); ctx.stroke();
      ctx.font = '12px Arial'; ctx.fillStyle = '#333';
      const art = sSel.value;
      ctx.fillText(art === 'keine' ? L('Niederschlag (mm)', 'precipitation (mm)') : L('Niederschlag (skaliert)', 'precipitation (scaled)'), W / 2 - 60, H - 8);
      ctx.save(); ctx.translate(14, H / 2 + 30); ctx.rotate(-Math.PI / 2); ctx.fillText(art === 'keine' ? 'pH' : L('pH (skaliert)', 'pH (scaled)'), 0, 0); ctx.restore();
      ctx.fillStyle = '#666'; ctx.font = '11px Arial'; ctx.fillText(L('beide Achsen im gleichen Maßstab', 'both axes on the same scale'), 52, 14);
      // Achsenbeschriftung: Minimum und Maximum
      ctx.fillText(fmt(x0, art === 'keine' ? 0 : 1), px(x0) - 6, H - 24); ctx.fillText(fmt(x1, art === 'keine' ? 0 : 1), px(x1) - 14, H - 24);
      const COL = ['#2F6FDF', '#E67E22'];
      Z.forEach((z, i) => {
        ctx.fillStyle = COL[a[i]]; ctx.beginPath();
        if (g[i] === 0) ctx.arc(px(z[0]), py(z[1]), 4.5, 0, 7); else ctx.rect(px(z[0]) - 4, py(z[1]) - 4, 8, 8);
        ctx.fill(); if (g[i] === -1) { ctx.strokeStyle = '#D62728'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px(z[0]), py(z[1]), 9, 0, 7); ctx.stroke(); }
      });
      c.forEach((v, k) => { ctx.fillStyle = COL[k]; ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5; ctx.beginPath(); const X0 = px(v[0]), Y0 = py(v[1]);
        ctx.moveTo(X0, Y0 - 9); ctx.lineTo(X0 + 8, Y0 + 6); ctx.lineTo(X0 - 8, Y0 + 6); ctx.closePath(); ctx.fill(); ctx.stroke(); });
      // Tabelle
      const t = tab.getContext('2d'), tw = tab.width; t.clearRect(0, 0, tw, tab.height); t.font = 'bold 12px Arial'; t.fillStyle = '#333';
      t.fillText(L('Kennzahlen je Merkmal', 'statistics per feature'), 10, 18); t.font = '12px Arial';
      const rows = [['', 'mm', 'pH'], [L('Min', 'min'), fmt(S[0].mn, 0), fmt(S[1].mn, 2)], [L('Max', 'max'), fmt(S[0].mx, 0), fmt(S[1].mx, 2)],
        [L('Mittel', 'mean'), fmt(S[0].m, 0), fmt(S[1].m, 2)], [L('Std.', 'std'), fmt(S[0].sd, 0), fmt(S[1].sd, 2)],
        ['Median', fmt(S[0].med, 0), fmt(S[1].med, 2)], ['IQR', fmt(S[0].iqr, 0), fmt(S[1].iqr, 2)]];
      rows.forEach((r, i) => r.forEach((v, j) => { t.fillStyle = i === 0 ? '#555' : '#222'; t.fillText(v, [10, 95, 165][j], 44 + i * 20); }));
      t.fillStyle = '#555'; t.font = '11.5px Arial';
      const leg = [[L('● Gruppe A (saurer Boden)', '● group A (acidic soil)'), '#444'], [L('■ Gruppe B (kalkhaltig)', '■ group B (calcareous)'), '#444'],
        [L('Farbe = k-Means-Cluster', 'colour = k-means cluster'), '#444'], [L('▲ = Clusterzentrum', '▲ = cluster centre'), '#444']];
      leg.forEach(([s, c], i) => { t.fillStyle = c; t.fillText(s, 10, 200 + i * 20); });
    }
    function run() {
      if (timer) { clearInterval(timer); timer = null; }
      const [X, g] = bodendaten(cA.checked), [Z, S] = trafo(X, sSel.value), H = kmeans(Z);
      let k = 0; zeichne(Z, X, g, H[0], S);
      const fin = () => {
        const a = H[H.length - 1].a, idx = g.map((v, i) => i).filter(i => g[i] >= 0);
        const agree = Math.max(idx.filter(i => a[i] === g[i]).length, idx.filter(i => a[i] !== g[i]).length) / idx.length;
        info.innerHTML = `<span>${L('k-Means-Iterationen', 'k-means iterations')}: <b>${H.length}</b></span><span>${L('Übereinstimmung mit den Bodengruppen', 'agreement with soil groups')}: <b>${pct(agree)}</b></span>`;
        root.setAttribute('data-ki-state', `${L('Skalierung', 'scaling')}: ${sSel.options[sSel.selectedIndex].text}; ${L('Ausreißer', 'outlier')} ${cA.checked ? L('ja', 'yes') : L('nein', 'no')}; ` +
          `${L('k-Means (k = 2) trennt die Bodengruppen zu', 'k-means (k = 2) matches the soil groups to')} ${pct(agree)}`);
      };
      fin();
      timer = setInterval(() => { k++; if (k >= H.length) { clearInterval(timer); timer = null; return; } zeichne(Z, X, g, H[k], S); }, 550);
    }
    sSel.addEventListener('change', run); cA.addEventListener('change', run); bK.onclick = run;
    guard(root); run();
  }

  // ======================================================================= 3) Lernkurve: Datenmenge und Labelrauschen
  function pool() {
    const r = rand(33), P = [];
    for (let i = 0; i < 1400; i++) {
      const x = r(), y = r(), f = y - (0.5 + 0.22 * Math.sin(2 * Math.PI * x * 1.2));
      const p1 = 1 / (1 + Math.exp(-f / 0.035));       // etwas Überlappung der Klassen (nicht perfekt trennbar)
      P.push({ x, y, c: r() < p1 ? 1 : 0, u: r() });
    }
    return P;
  }
  function lernkurve(root) {
    const nIn = el('input', { type: 'range', min: 0, max: 6, step: 1, value: 2 }), rIn = el('input', { type: 'range', min: 0, max: 40, step: 5, value: 0 });
    const kSel = sel([['1', 'k = 1'], ['5', 'k = 5'], ['15', 'k = 15'], ['45', 'k = 45']], root.dataset.k || '5');
    const nOut = el('b'), rOut = el('b');
    root.append(el('div', { class: 'lw-ctrl' }, [lab(el('span', {}, [L('Trainingsbeispiele: ', 'training examples: '), nOut]), nIn),
      lab(el('span', {}, [L('falsche Labels: ', 'wrong labels: '), rOut]), rIn), lab(L('Modell: k-nächste Nachbarn', 'model: k nearest neighbours'), kSel)]));
    const can = el('canvas', { width: 330, height: 300, class: 'mf-can' }), lc = el('canvas', { width: 440, height: 300, class: 'mf-can' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'mf-box' }, [can, lc]), info);
    const P = pool(), TEST = P.slice(800, 1400), NS = [10, 20, 40, 80, 160, 320, 640];
    const train = (n, rate) => P.slice(0, n).map(p => ({ x: p.x, y: p.y, c: p.u < rate ? 1 - p.c : p.c, flip: p.u < rate }));
    function knn(T, k, x, y) {
      const d = T.map(t => [(t.x - x) ** 2 + (t.y - y) ** 2, t.c]); d.sort((a, b) => a[0] - b[0]);
      let s = 0; const kk = Math.min(k, d.length); for (let i = 0; i < kk; i++) s += d[i][1]; return s * 2 > kk ? 1 : 0;
    }
    const acc = (T, k, D) => D.filter(p => knn(T, k, p.x, p.y) === p.c).length / D.length;
    const cache = new Map();
    function kurve(k, rate) {
      const key = k + '|' + rate; if (cache.has(key)) return cache.get(key);
      const res = NS.map(n => { const T = train(n, rate); return [acc(T, k, TEST), T.filter(t => knn(T, k, t.x, t.y) === t.c).length / T.length]; });
      cache.set(key, res); return res;
    }
    function draw() {
      const n = NS[+nIn.value], rate = +rIn.value / 100, k = +kSel.value;
      nOut.textContent = n; rOut.textContent = rIn.value + ' %';
      const T = train(n, rate), g = can.getContext('2d'), W = can.width, H = can.height, S = 290;
      const ox = (W - S) / 2, oy = 5;
      g.clearRect(0, 0, W, H);
      const G = 58, cs = S / G;
      for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
        const c = knn(T, k, (i + 0.5) / G, 1 - (j + 0.5) / G);
        g.fillStyle = c ? 'rgba(214,39,40,0.18)' : 'rgba(31,157,107,0.18)'; g.fillRect(ox + i * cs, oy + j * cs, cs + 0.5, cs + 0.5);
      }
      // wahre Grenze
      g.strokeStyle = '#333'; g.setLineDash([5, 4]); g.lineWidth = 1.5; g.beginPath();
      for (let i = 0; i <= 100; i++) { const x = i / 100, y = 0.5 + 0.22 * Math.sin(2 * Math.PI * x * 1.2); const X = ox + x * S, Y = oy + (1 - y) * S; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }
      g.stroke(); g.setLineDash([]);
      T.forEach(t => { g.fillStyle = t.c ? '#D62728' : '#1f9d6b'; g.beginPath(); g.arc(ox + t.x * S, oy + (1 - t.y) * S, n > 300 ? 2.4 : 3.5, 0, 7); g.fill();
        if (t.flip) { g.strokeStyle = '#111'; g.lineWidth = 1.3; g.beginPath(); g.arc(ox + t.x * S, oy + (1 - t.y) * S, 6, 0, 7); g.stroke(); } });
      g.strokeStyle = '#bbb'; g.lineWidth = 1; g.strokeRect(ox, oy, S, S);
      // Lernkurve
      const cur = kurve(k, rate), c2 = lc.getContext('2d'), w = lc.width, h = lc.height;
      c2.clearRect(0, 0, w, h); c2.font = '12px Arial';
      const px = i => 50 + i / (NS.length - 1) * (w - 70), py = a => h - 40 - (a - 0.5) / 0.5 * (h - 70);
      c2.strokeStyle = '#999'; c2.beginPath(); c2.moveTo(50, 15); c2.lineTo(50, h - 40); c2.lineTo(w - 15, h - 40); c2.stroke();
      [0.5, 0.6, 0.7, 0.8, 0.9, 1].forEach(a => { c2.fillStyle = '#333'; c2.fillText(pct(a), 12, py(a) + 4); c2.strokeStyle = '#eee'; c2.beginPath(); c2.moveTo(51, py(a)); c2.lineTo(w - 15, py(a)); c2.stroke(); });
      NS.forEach((v, i) => { c2.fillStyle = '#333'; c2.fillText(v, px(i) - 8, h - 24); });
      c2.fillText(L('Anzahl Trainingsbeispiele', 'number of training examples'), w / 2 - 70, h - 6);
      [[1, '#8E44AD', L('Training', 'training')], [0, '#2F6FDF', L('Test (saubere Labels)', 'test (clean labels)')]].forEach(([j, col, t], q) => {
        c2.strokeStyle = col; c2.lineWidth = 2.2; c2.beginPath(); cur.forEach((r, i) => (i ? c2.lineTo(px(i), py(r[j])) : c2.moveTo(px(i), py(r[j])))); c2.stroke();
        cur.forEach((r, i) => { c2.fillStyle = col; c2.beginPath(); c2.arc(px(i), py(r[j]), i === +nIn.value ? 6 : 3, 0, 7); c2.fill(); });
        c2.fillStyle = col; c2.fillText(t, w - 170, h - 70 + q * 16);
      });
      c2.fillStyle = '#666'; c2.fillText(L('Genauigkeit', 'accuracy'), 56, 14);
      const [ta, tr] = cur[+nIn.value];
      info.innerHTML = `<span>${L('Trainingsgenauigkeit', 'training accuracy')}: <b>${pct(tr)}</b></span><span>${L('Testgenauigkeit', 'test accuracy')}: <b>${pct(ta)}</b></span>` +
        `<span>${L('falsch gelabelt', 'mislabelled')}: <b>${T.filter(t => t.flip).length}</b> / ${n}</span>`;
      root.setAttribute('data-ki-state', `k-NN k = ${k}, ${n} ${L('Trainingsbeispiele', 'training examples')}, ${rIn.value} % ${L('falsche Labels', 'wrong labels')}; ` +
        `${L('Training', 'training')} ${pct(tr)}, Test ${pct(ta)}; ${L('Lernkurve (Test)', 'learning curve (test)')}: ${cur.map((r, i) => NS[i] + ': ' + pct(r[0])).join(', ')}`);
    }
    [nIn, rIn].forEach(i => i.addEventListener('input', draw)); kSel.addEventListener('change', draw);
    guard(root); draw();
  }

  window.DATWIDGETS = { ertragskarte, skalierung, lernkurve };
  Object.assign(window.NN_WIDGETS = window.NN_WIDGETS || {}, window.DATWIDGETS);   // bei widgets.js anmelden
})();
