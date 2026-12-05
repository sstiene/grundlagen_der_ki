/* Widgets für Kapitel 5 (Überwachtes Lernen). Reines JavaScript, läuft offline.
 *  regression    – Polynom-Regression mit Grad und Ridge-Regularisierung λ: Unter- und Überanpassung, Trainings- und Testfehler
 *                  ::: {.nn-widget data-widget="regression"}
 *  klassifikator – Spielwiese: logistische Regression, k-NN, Entscheidungsbaum, Random Forest, SVM auf 2D-Daten
 *                  ::: {.nn-widget data-widget="klassifikator" data-modell="knn" data-daten="moons"}
 *  baum          – Entscheidungsbaum wächst Schritt für Schritt: Teilung des Merkmalsraums und Baumdiagramm mit Gini/Entropie
 *                  ::: {.nn-widget data-widget="baum"}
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
  const pct = x => Math.round(100 * x) + ' %';
  function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  const RED = '#D62728', GREEN = '#1f9d6b', LRED = '#F8D9D9', LGREEN = '#DFF2E7';
  function solve(A, b) {   // Gauß-Elimination mit Pivotsuche
    const n = b.length, M = A.map((r, i) => [...r, b[i]]);
    for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
      [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c] || 1e-12; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / d; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
    return M.map((r, i) => r[n] / (r[i] || 1e-12));
  }

  // ======================================================================= 1) Polynom-Regression
  const wahr = t => 120 / (1 + Math.exp(-(t - 50) / 11));
  function regression(root) {
    const gIn = el('input', { type: 'range', min: 0, max: 12, step: 1, value: root.dataset.grad || 1 });
    const lSel = sel([['0', '0'], ['0.000001', DE ? '0,000001' : '0.000001'], ['0.00001', DE ? '0,00001' : '0.00001'], ['0.0001', DE ? '0,0001' : '0.0001'], ['0.001', DE ? '0,001' : '0.001'], ['0.01', DE ? '0,01' : '0.01'], ['1', '1']], '0');
    const seedIn = el('input', { type: 'hidden', value: 1 }), gOut = el('b'), bNeu = btn(L('neue Messung', 'new measurement'));
    root.append(el('div', { class: 'lw-ctrl' }, [lab(el('span', {}, [L('Polynomgrad: ', 'polynomial degree: '), gOut]), gIn), lab(L('Regularisierung λ', 'regularisation λ'), lSel), el('span', { class: 'lw-btns' }, [bNeu]), seedIn]));
    const can = el('canvas', { width: 420, height: 300, class: 'mf-can' }), err = el('canvas', { width: 330, height: 300, class: 'mf-can' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'mf-box' }, [can, err]), info);
    const testR = rand(99), TEST = []; for (let i = 0; i < 60; i++) { const t = 2 + 96 * testR(); TEST.push([t, wahr(t) + gauss(testR) * 4]); }
    function train(seed) { const r = rand(seed * 13 + 5), P = []; for (let i = 0; i < 14; i++) { const t = 3 + i * 94 / 13 + (r() - 0.5) * 6; P.push([t, wahr(t) + gauss(r) * 4]); } return P; }
    const z = t => (t - 50) / 50, feats = (t, d) => { const f = []; for (let k = 0; k <= d; k++) f.push(z(t) ** k); return f; };
    function fit(P, d, lam) {
      const X = P.map(p => feats(p[0], d)), n = d + 1, A = [], b = [];
      for (let i = 0; i < n; i++) { A.push([]); for (let j = 0; j < n; j++) A[i].push(X.reduce((s, x) => s + x[i] * x[j], 0) + (i === j && i > 0 ? lam * P.length : 0)); b.push(X.reduce((s, x, k) => s + x[i] * P[k][1], 0)); }
      return solve(A, b);
    }
    const pred = (w, t) => feats(t, w.length - 1).reduce((s, f, i) => s + f * w[i], 0);
    const mse = (w, D) => D.reduce((s, p) => s + (pred(w, p[0]) - p[1]) ** 2, 0) / D.length;
    function draw() {
      const d = +gIn.value, lam = +lSel.value, P = train(+seedIn.value), w = fit(P, d, lam); gOut.textContent = d;
      const g = can.getContext('2d'), W = can.width, H = can.height, px = t => 44 + t / 100 * (W - 60), py = h => H - 34 - (h + 20) / 180 * (H - 50);
      g.clearRect(0, 0, W, H); g.font = '12px Arial'; g.strokeStyle = '#999'; g.beginPath(); g.moveTo(44, 10); g.lineTo(44, H - 34); g.lineTo(W - 10, H - 34); g.stroke();
      [0, 50, 100, 150].forEach(v => { g.fillStyle = '#333'; g.fillText(v, 16, py(v) + 4); g.strokeStyle = '#eee'; g.beginPath(); g.moveTo(45, py(v)); g.lineTo(W - 10, py(v)); g.stroke(); });
      [0, 25, 50, 75, 100].forEach(v => g.fillText(v, px(v) - 6, H - 18)); g.fillText(L('Tage nach Aussaat', 'days after sowing'), W / 2 - 50, H - 3);
      g.save(); g.translate(12, H / 2 + 40); g.rotate(-Math.PI / 2); g.fillText(L('Wuchshöhe (cm)', 'height (cm)'), 0, 0); g.restore();
      g.strokeStyle = '#bbb'; g.setLineDash([4, 4]); g.beginPath(); for (let t = 0; t <= 100; t += 1) { const y = py(wahr(t)); t ? g.lineTo(px(t), y) : g.moveTo(px(t), y); } g.stroke(); g.setLineDash([]);
      TEST.forEach(p => { g.strokeStyle = '#999'; g.beginPath(); g.arc(px(p[0]), py(p[1]), 3, 0, 7); g.stroke(); });
      g.save(); g.beginPath(); g.rect(44, 8, W - 52, H - 42); g.clip();
      g.strokeStyle = '#E67E22'; g.lineWidth = 2.5; g.beginPath(); for (let t = 0; t <= 100; t += 0.5) { const y = py(pred(w, t)); t ? g.lineTo(px(t), y) : g.moveTo(px(t), y); } g.stroke(); g.restore();
      P.forEach(p => { g.fillStyle = '#2F6FDF'; g.beginPath(); g.arc(px(p[0]), py(p[1]), 4.5, 0, 7); g.fill(); });
      g.fillStyle = '#2F6FDF'; g.fillText(L('● Training (14)', '● training (14)'), 52, 22); g.fillStyle = '#888'; g.fillText(L('○ Test (60)', '○ test (60)'), 52, 38); g.fillText(L('- - wahre Kurve', '- - true curve'), 52, 54);
      // Fehler über dem Grad
      const e = err.getContext('2d'), w2 = err.width, h2 = err.height; e.clearRect(0, 0, w2, h2); e.font = '12px Arial';
      const res = []; for (let k = 0; k <= 12; k++) { const wk = fit(P, k, lam); res.push([mse(wk, P), mse(wk, TEST)]); }
      const lo = Math.log10(1), hi = Math.log10(5000), ex = k => 44 + k / 12 * (w2 - 60), ey = v => h2 - 34 - (Math.log10(Math.min(Math.max(v, 1), 5000)) - lo) / (hi - lo) * (h2 - 60);
      e.strokeStyle = '#999'; e.beginPath(); e.moveTo(44, 24); e.lineTo(44, h2 - 34); e.lineTo(w2 - 10, h2 - 34); e.stroke();
      [1, 10, 100, 1000].forEach(v => { e.fillStyle = '#333'; e.fillText(v, 8, ey(v) + 4); });
      for (let k = 0; k <= 12; k += 2) e.fillText(k, ex(k) - 4, h2 - 18); e.fillText(L('Polynomgrad', 'polynomial degree'), w2 / 2 - 40, h2 - 3);
      e.fillStyle = '#333'; e.fillText(L('mittlerer quadr. Fehler (log)', 'mean squared error (log)'), 48, 14);
      [[0, '#2F6FDF', L('Training', 'training')], [1, '#E67E22', 'Test']].forEach(([j, c, t], q) => {
        e.strokeStyle = c; e.lineWidth = 2; e.beginPath(); res.forEach((r, k) => (k ? e.lineTo(ex(k), ey(r[j])) : e.moveTo(ex(k), ey(r[j])))); e.stroke();
        res.forEach((r, k) => { e.fillStyle = c; e.beginPath(); e.arc(ex(k), ey(r[j]), k === d ? 6 : 2.5, 0, 7); e.fill(); });
        e.fillStyle = c; e.fillText(t, w2 - 70, 40 + q * 16); });
      const [tr, te] = res[d], best = res.reduce((b, r, k) => (r[1] < res[b][1] ? k : b), 0);
      info.innerHTML = `<span>${L('Trainingsfehler', 'training error')}: <b>${fmt(tr, 1)}</b></span><span>${L('Testfehler', 'test error')}: <b>${fmt(te, 1)}</b></span><span>${L('bester Grad (Test)', 'best degree (test)')}: <b>${best}</b></span>`;
      root.setAttribute('data-ki-state', `${L('Polynom-Regression', 'polynomial regression')}: ${L('Grad', 'degree')} ${d}, λ = ${lSel.value}; MSE ${L('Training', 'training')} ${fmt(tr, 1)}, Test ${fmt(te, 1)}; ` +
        `${L('bester Grad auf Testdaten', 'best degree on test data')}: ${best} (MSE ${fmt(res[best][1], 1)}); ${L('Rauschen der Messung: Std. 4 cm, also MSE ≈ 16 bestenfalls', 'measurement noise: std 4 cm, so MSE ≈ 16 at best')}`);
    }
    [gIn, seedIn].forEach(i => i.addEventListener('input', draw)); lSel.addEventListener('change', draw);
    bNeu.onclick = () => { seedIn.value = +seedIn.value + 1; fire(seedIn); };
    guard(root); draw();
  }

  // ======================================================================= gemeinsame Bausteine: Daten, Baum
  function daten2d(art, rausch, seed, n = 160) {
    const r = rand(seed), P = [], s = [0.12, 0.25, 0.4][rausch];
    for (let i = 0; i < n; i++) {
      let x, y, c;
      if (art === 'blobs') { c = i % 2; x = (c ? 0.8 : -0.8) + gauss(r) * (0.5 + s); y = (c ? 0.5 : -0.5) + gauss(r) * (0.5 + s); }
      else if (art === 'moons') { c = i % 2; const t = Math.PI * r(); x = c ? 1 - Math.cos(t) - 0.5 : Math.cos(t) - 0.5; y = c ? 0.25 - Math.sin(t) : Math.sin(t) - 0.25; x = x * 1.3 + gauss(r) * s; y = y * 1.3 + gauss(r) * s; }
      else if (art === 'kreise') { c = i % 2; const t = 2 * Math.PI * r(), R = c ? 0.7 : 1.7; x = R * Math.cos(t) + gauss(r) * s; y = R * Math.sin(t) + gauss(r) * s; }
      else { x = (r() - 0.5) * 4; y = (r() - 0.5) * 4; c = (x * y > 0) ? 1 : 0; x += gauss(r) * s * 0.6; y += gauss(r) * s * 0.6; }
      P.push([Math.max(-2.4, Math.min(2.4, x)), Math.max(-2.4, Math.min(2.4, y)), c]);
    }
    return P;
  }
  function gini(ps) { const n = ps.length; if (!n) return 0; const p = ps.filter(q => q[2] === 1).length / n; return 2 * p * (1 - p); }
  function entropie(ps) { const n = ps.length; if (!n) return 0; const p = ps.filter(q => q[2] === 1).length / n; return p <= 0 || p >= 1 ? 0 : -p * Math.log2(p) - (1 - p) * Math.log2(1 - p); }
  function baueBaum(P, tiefe, opt = {}) {   // CART; opt: crit, minSplit, r (Zufall für Merkmalsauswahl im Random Forest)
    const crit = opt.crit === 'entropie' ? entropie : gini, minSplit = opt.minSplit || 2;
    function node(ps, d) {
      const n1 = ps.filter(p => p[2] === 1).length, nd = { n: ps.length, n1, imp: crit(ps), d };
      if (d >= tiefe || ps.length < minSplit || n1 === 0 || n1 === ps.length) return nd;
      let best = null; const feats = opt.r ? [opt.r() < 0.5 ? 0 : 1] : [0, 1];
      for (const f of feats) {
        const vals = [...new Set(ps.map(p => p[f]))].sort((a, b) => a - b);
        const step = Math.max(1, Math.floor(vals.length / 40));
        for (let i = 0; i < vals.length - 1; i += step) {
          const t = (vals[i] + vals[i + 1]) / 2, A = ps.filter(p => p[f] <= t), B = ps.filter(p => p[f] > t);
          if (!A.length || !B.length) continue;
          const g = nd.imp - (A.length * crit(A) + B.length * crit(B)) / ps.length;
          if (!best || g > best.g) best = { f, t, g, A, B };
        }
      }
      if (!best || best.g <= 1e-9) return nd;
      Object.assign(nd, { f: best.f, t: best.t, gain: best.g, l: node(best.A, d + 1), r: node(best.B, d + 1) });
      return nd;
    }
    return node(P, 0);
  }
  const baumPred = (nd, x) => { while (nd.l) nd = x[nd.f] <= nd.t ? nd.l : nd.r; return nd.n1 * 2 >= nd.n ? 1 : 0; };
  const baumProb = (nd, x) => { while (nd.l) nd = x[nd.f] <= nd.t ? nd.l : nd.r; return nd.n ? nd.n1 / nd.n : 0.5; };

  // ======================================================================= 2) Klassifikator-Spielwiese
  const MODELLE = {
    logreg: { name: L('logistische Regression', 'logistic regression'), par: L('Polynomgrad der Merkmale', 'polynomial degree of features'), werte: [1, 2, 3, 4, 5], start: 0 },
    knn: { name: L('k-nächste Nachbarn', 'k nearest neighbours'), par: 'k', werte: [1, 3, 5, 9, 15, 25, 51], start: 3 },
    baum: { name: L('Entscheidungsbaum', 'decision tree'), par: L('maximale Tiefe', 'maximum depth'), werte: [1, 2, 3, 4, 6, 8, 12], start: 3 },
    forest: { name: 'Random Forest', par: L('Anzahl Bäume (Tiefe 8)', 'number of trees (depth 8)'), werte: [1, 3, 10, 30, 100], start: 2 },
    svm: { name: 'SVM (RBF-Kernel)', par: 'γ (C = 1)', werte: [0.05, 0.2, 1, 3, 10, 30], start: 2 },
  };
  function trainiere(modell, wert, P) {
    if (modell === 'knn') return x => { const d = P.map(p => [(p[0] - x[0]) ** 2 + (p[1] - x[1]) ** 2, p[2]]).sort((a, b) => a[0] - b[0]); let s = 0; for (let i = 0; i < wert; i++) s += d[i][1]; return s * 2 > wert ? 1 : 0; };
    if (modell === 'baum') { const T = baueBaum(P, wert); return x => baumPred(T, x); }
    if (modell === 'forest') { const r = rand(17), F = []; for (let b = 0; b < wert; b++) { const S = P.map(() => P[Math.floor(r() * P.length)]); F.push(baueBaum(S, 8, { r })); }
      return x => (F.reduce((s, T) => s + baumProb(T, x), 0) / F.length >= 0.5 ? 1 : 0); }
    if (modell === 'logreg') {
      const fe = x => { const f = [1]; for (let d = 1; d <= wert; d++) for (let i = 0; i <= d; i++) f.push(x[0] ** (d - i) * x[1] ** i / 2 ** (d - 1)); return f; };
      const X = P.map(fe), m = X[0].length; let w = new Array(m).fill(0); const lr = 0.5, lam = 1e-3;
      for (let it = 0; it < 600; it++) { const g = new Array(m).fill(0);
        X.forEach((x, k) => { const z = x.reduce((s, v, j) => s + v * w[j], 0), p = 1 / (1 + Math.exp(-z)), e = p - P[k][2]; for (let j = 0; j < m; j++) g[j] += e * x[j] / P.length; });
        w = w.map((v, j) => v - lr * (g[j] + (j ? lam * v : 0))); }
      return x => (fe(x).reduce((s, v, j) => s + v * w[j], 0) >= 0 ? 1 : 0);
    }
    // SVM mit RBF-Kernel, vereinfachtes SMO (C = 1)
    const C = 1, tol = 1e-3, n = P.length, y = P.map(p => (p[2] ? 1 : -1)), K = (a, b) => Math.exp(-wert * ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2));
    const KM = P.map(a => P.map(b => K(a, b))), al = new Array(n).fill(0); let b0 = 0; const r = rand(3);
    const f = i => { let s = b0; for (let j = 0; j < n; j++) if (al[j]) s += al[j] * y[j] * KM[j][i]; return s; };
    let passes = 0, iter = 0;
    while (passes < 5 && iter < 60) { iter++; let changed = 0;
      for (let i = 0; i < n; i++) { const Ei = f(i) - y[i];
        if ((y[i] * Ei < -tol && al[i] < C) || (y[i] * Ei > tol && al[i] > 0)) {
          let j = Math.floor(r() * (n - 1)); if (j >= i) j++; const Ej = f(j) - y[j], ai = al[i], aj = al[j];
          let Lo, Hi; if (y[i] !== y[j]) { Lo = Math.max(0, aj - ai); Hi = Math.min(C, C + aj - ai); } else { Lo = Math.max(0, ai + aj - C); Hi = Math.min(C, ai + aj); }
          if (Lo === Hi) continue; const eta = 2 * KM[i][j] - KM[i][i] - KM[j][j]; if (eta >= 0) continue;
          al[j] = Math.min(Hi, Math.max(Lo, aj - y[j] * (Ei - Ej) / eta)); if (Math.abs(al[j] - aj) < 1e-5) continue;
          al[i] = ai + y[i] * y[j] * (aj - al[j]);
          const b1 = b0 - Ei - y[i] * (al[i] - ai) * KM[i][i] - y[j] * (al[j] - aj) * KM[i][j], b2 = b0 - Ej - y[i] * (al[i] - ai) * KM[i][j] - y[j] * (al[j] - aj) * KM[j][j];
          b0 = al[i] > 0 && al[i] < C ? b1 : al[j] > 0 && al[j] < C ? b2 : (b1 + b2) / 2; changed++; } }
      passes = changed ? 0 : passes + 1; }
    const SV = P.map((p, i) => [p, al[i] * y[i]]).filter(s => Math.abs(s[1]) > 1e-6);
    const pr = x => (SV.reduce((s, [p, a]) => s + a * K(p, x), b0) >= 0 ? 1 : 0); pr.sv = SV.map(s => s[0]); return pr;
  }
  function klassifikator(root) {
    const dSel = sel([['blobs', L('zwei Wolken', 'two clouds')], ['moons', L('Halbmonde', 'half moons')], ['kreise', L('Kreise', 'circles')], ['xor', 'XOR']], root.dataset.daten || 'moons');
    const rSel = sel([[0, L('gering', 'low')], [1, L('mittel', 'medium')], [2, L('hoch', 'high')]], 1);
    const mSel = sel(Object.entries(MODELLE).map(([k, m]) => [k, m.name]), root.dataset.modell || 'knn');
    const pIn = el('input', { type: 'range', min: 0, max: 6, step: 1, value: 3 }), pName = el('span'), pOut = el('b');
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Daten', 'data'), dSel), lab(L('Rauschen', 'noise'), rSel), lab(L('Modell', 'model'), mSel), lab(el('span', {}, [pName, ': ', pOut]), pIn)]));
    const can = el('canvas', { width: 330, height: 330, class: 'mf-can' }), side = el('canvas', { width: 300, height: 330, class: 'mf-can' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'mf-box' }, [can, side]), info);
    let cache = {};
    function setzeRegler(neu) { const M = MODELLE[mSel.value]; pIn.max = M.werte.length - 1; if (neu) pIn.value = M.start; if (+pIn.value > M.werte.length - 1) pIn.value = M.werte.length - 1; pName.textContent = M.par; }
    function draw() {
      const M = MODELLE[mSel.value], wert = M.werte[+pIn.value]; pOut.textContent = DE ? String(wert).replace('.', ',') : wert;
      const TR = daten2d(dSel.value, +rSel.value, 7), TE = daten2d(dSel.value, +rSel.value, 8, 300);
      const key = [dSel.value, rSel.value, mSel.value, wert].join('|');
      const pr = cache[key] || (cache[key] = trainiere(mSel.value, wert, TR));
      const g = can.getContext('2d'), S = 310, o = 10, X = x => o + (x + 2.5) / 5 * S, Y = y => o + (2.5 - y) / 5 * S, G = 62, cs = S / G;
      g.clearRect(0, 0, can.width, can.height);
      for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const x = -2.5 + (i + 0.5) / G * 5, y = 2.5 - (j + 0.5) / G * 5; g.fillStyle = pr([x, y]) ? LGREEN : LRED; g.fillRect(o + i * cs, o + j * cs, cs + 0.6, cs + 0.6); }
      TR.forEach(p => { g.fillStyle = p[2] ? GREEN : RED; g.beginPath(); g.arc(X(p[0]), Y(p[1]), 3.4, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 0.6; g.stroke(); });
      if (pr.sv) pr.sv.forEach(p => { g.strokeStyle = '#111'; g.lineWidth = 1.2; g.beginPath(); g.arc(X(p[0]), Y(p[1]), 6, 0, 7); g.stroke(); });
      g.strokeStyle = '#ccc'; g.strokeRect(o, o, S, S);
      const acc = D => D.filter(p => pr([p[0], p[1]]) === p[2]).length / D.length, aTr = acc(TR), aTe = acc(TE);
      // Seitenleiste: Genauigkeit für alle Parameterwerte dieses Modells
      const e = side.getContext('2d'), W = side.width, H = side.height; e.clearRect(0, 0, W, H); e.font = '12px Arial';
      const res = M.werte.map(v => { const k = [dSel.value, rSel.value, mSel.value, v].join('|'); const p = cache[k] || (cache[k] = trainiere(mSel.value, v, TR));
        return [TR.filter(q => p([q[0], q[1]]) === q[2]).length / TR.length, TE.filter(q => p([q[0], q[1]]) === q[2]).length / TE.length]; });
      const ex = i => 50 + i / Math.max(1, M.werte.length - 1) * (W - 70), ey = a => H - 50 - (a - 0.5) / 0.5 * (H - 90);
      e.fillStyle = '#333'; e.fillText(L('Genauigkeit je Einstellung', 'accuracy per setting'), 10, 16);
      e.strokeStyle = '#999'; e.beginPath(); e.moveTo(50, 26); e.lineTo(50, H - 50); e.lineTo(W - 15, H - 50); e.stroke();
      [0.5, 0.75, 1].forEach(a => { e.fillStyle = '#333'; e.fillText(pct(a), 12, ey(a) + 4); e.strokeStyle = '#eee'; e.beginPath(); e.moveTo(51, ey(a)); e.lineTo(W - 15, ey(a)); e.stroke(); });
      M.werte.forEach((v, i) => { e.fillStyle = '#333'; e.fillText(DE ? String(v).replace('.', ',') : String(v), ex(i) - 6, H - 34); });
      e.fillText(M.par, 50, H - 14);
      [[0, '#8E44AD', L('Training', 'training')], [1, '#2F6FDF', 'Test']].forEach(([j, c, t], q) => {
        e.strokeStyle = c; e.lineWidth = 2; e.beginPath(); res.forEach((r, i) => (i ? e.lineTo(ex(i), ey(r[j])) : e.moveTo(ex(i), ey(r[j])))); e.stroke();
        res.forEach((r, i) => { e.fillStyle = c; e.beginPath(); e.arc(ex(i), ey(r[j]), i === +pIn.value ? 6 : 3, 0, 7); e.fill(); });
        e.fillStyle = c; e.fillText(t, W - 80, H - 80 + q * 16); });
      info.innerHTML = `<span>${L('Trainingsgenauigkeit', 'training accuracy')}: <b>${pct(aTr)}</b></span><span>${L('Testgenauigkeit', 'test accuracy')}: <b>${pct(aTe)}</b></span>` +
        (pr.sv ? `<span>${L('Stützvektoren', 'support vectors')}: <b>${pr.sv.length}</b></span>` : '');
      root.setAttribute('data-ki-state', `${M.name} (${M.par} = ${wert}) ${L('auf', 'on')} ${dSel.options[dSel.selectedIndex].text}, ${L('Rauschen', 'noise')} ${rSel.options[rSel.selectedIndex].text}: ` +
        `${L('Training', 'training')} ${pct(aTr)}, Test ${pct(aTe)}${pr.sv ? `, ${pr.sv.length} ${L('Stützvektoren', 'support vectors')}` : ''}; ${L('Test je Einstellung', 'test per setting')}: ${M.werte.map((v, i) => v + ': ' + pct(res[i][1])).join(', ')}`);
    }
    mSel.addEventListener('change', e => { setzeRegler(e.isTrusted); draw(); });
    [dSel, rSel].forEach(s => s.addEventListener('change', draw)); pIn.addEventListener('input', draw);
    guard(root); setzeRegler(true); draw();
  }

  // ======================================================================= 3) Entscheidungsbaum Schritt für Schritt
  function baumDaten() {   // Blattnässe (h) und Temperatur (°C) → Befall ja/nein (fiktiv)
    const r = rand(5), P = [];
    for (let i = 0; i < 70; i++) { const nass = r() * 24, temp = 4 + r() * 24; const risk = (nass > 11 && temp > 13 && temp < 25) || (nass > 18 && temp > 9);
      const c = r() < 0.1 ? !risk : risk; P.push([nass / 24 * 4 - 2, (temp - 4) / 24 * 4 - 2, c ? 1 : 0]); }
    return P;
  }
  function baum(root) {
    const tIn = el('input', { type: 'range', min: 0, max: 5, step: 1, value: 1 }), tOut = el('b');
    const kSel = sel([['gini', 'Gini'], ['entropie', L('Entropie', 'entropy')]], 'gini');
    root.append(el('div', { class: 'lw-ctrl' }, [lab(el('span', {}, [L('Tiefe: ', 'depth: '), tOut]), tIn), lab(L('Kriterium', 'criterion'), kSel)]));
    const can = el('canvas', { width: 300, height: 300, class: 'mf-can' }), dia = el('canvas', { width: 470, height: 300, class: 'mf-can' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'mf-box' }, [can, dia]), info);
    const P = baumDaten(), TE = (() => { const r = rand(77), Q = []; for (let i = 0; i < 300; i++) { const nass = r() * 24, temp = 4 + r() * 24; const risk = (nass > 11 && temp > 13 && temp < 25) || (nass > 18 && temp > 9); Q.push([nass / 24 * 4 - 2, (temp - 4) / 24 * 4 - 2, (r() < 0.1 ? !risk : risk) ? 1 : 0]); } return Q; })();
    const nass = v => (v + 2) / 4 * 24, temp = v => 4 + (v + 2) / 4 * 24;
    function draw() {
      const d = +tIn.value; tOut.textContent = d;
      const T = baueBaum(P, d, { crit: kSel.value, minSplit: 4 });
      const g = can.getContext('2d'), S = 260, ox = 30, oy = 10, X = x => ox + (x + 2) / 4 * S, Y = y => oy + (2 - y) / 4 * S;
      g.clearRect(0, 0, can.width, can.height); g.font = '12px Arial';
      (function part(nd, x0, x1, y0, y1) {
        if (!nd.l) { g.fillStyle = nd.n1 * 2 >= nd.n ? LRED : LGREEN; g.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); return; }
        if (nd.f === 0) { part(nd.l, x0, nd.t, y0, y1); part(nd.r, nd.t, x1, y0, y1); } else { part(nd.l, x0, x1, y0, nd.t); part(nd.r, x0, x1, nd.t, y1); }
        g.strokeStyle = '#111'; g.lineWidth = Math.max(1, 3 - nd.d); g.beginPath();
        if (nd.f === 0) { g.moveTo(X(nd.t), Y(y0)); g.lineTo(X(nd.t), Y(y1)); } else { g.moveTo(X(x0), Y(nd.t)); g.lineTo(X(x1), Y(nd.t)); } g.stroke();
      })(T, -2, 2, -2, 2);
      P.forEach(p => { g.fillStyle = p[2] ? RED : GREEN; g.beginPath(); g.arc(X(p[0]), Y(p[1]), 3.8, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 0.7; g.stroke(); });
      g.strokeStyle = '#999'; g.lineWidth = 1; g.strokeRect(ox, oy, S, S); g.fillStyle = '#333';
      g.fillText(L('Blattnässe (h)', 'leaf wetness (h)'), ox + S / 2 - 40, oy + S + 26); [0, 12, 24].forEach(v => g.fillText(v, X(v / 24 * 4 - 2) - 6, oy + S + 13));
      g.save(); g.translate(12, oy + S / 2 + 40); g.rotate(-Math.PI / 2); g.fillText(L('Temperatur (°C)', 'temperature (°C)'), 0, 0); g.restore();
      // Baumdiagramm
      const e = dia.getContext('2d'), W = dia.width, H = dia.height; e.clearRect(0, 0, W, H); e.font = '11px Arial';
      const blaetter = []; (function walk(nd) { if (!nd.l) blaetter.push(nd); else { walk(nd.l); walk(nd.r); } })(T);
      const tief = Math.max(1, ...blaetter.map(b => b.d)), dy = (H - 72) / Math.max(1, tief);
      let k = 0; const pos = new Map();
      (function lay(nd) { if (!nd.l) { pos.set(nd, [20 + (k + 0.5) * (W - 40) / blaetter.length, 22 + nd.d * dy]); k++; return; }
        lay(nd.l); lay(nd.r); pos.set(nd, [(pos.get(nd.l)[0] + pos.get(nd.r)[0]) / 2, 22 + nd.d * dy]); })(T);
      (function edges(nd) { if (!nd.l) return; const [x, y] = pos.get(nd); [nd.l, nd.r].forEach(c => { const [cx, cy] = pos.get(c); e.strokeStyle = '#999'; e.lineWidth = 1.2; e.beginPath(); e.moveTo(x, y); e.lineTo(cx, cy); e.stroke(); }); edges(nd.l); edges(nd.r); })(T);
      const fmtW = nd => nd.f === 0 ? `${L('Nässe', 'wet')} ≤ ${fmt(nass(nd.t), 1)}` : `T ≤ ${fmt(temp(nd.t), 1)}`;
      pos.forEach(([x, y], nd) => {
        const r0 = nd.l ? 0 : 0; e.fillStyle = nd.l ? '#8E44AD' : nd.n1 * 2 >= nd.n ? RED : GREEN; e.beginPath(); e.arc(x, y, nd.l ? 6 : 7, 0, 7); e.fill();
        e.fillStyle = '#222'; e.textAlign = 'center';
        if (nd.l && blaetter.length <= 12) { e.fillText(fmtW(nd), x, y - 10); }
        if (!nd.l && blaetter.length <= 12) e.fillText(`${nd.n1}:${nd.n - nd.n1}`, x, y + 20);
        e.textAlign = 'left';
      });
      e.fillStyle = '#555'; e.fillText(L('links = ja, rechts = nein · Blätter: Befall : kein Befall', 'left = yes, right = no · leaves: infected : not infected'), 10, H - 8);
      const acc = D => D.filter(p => baumPred(T, p) === p[2]).length / D.length;
      const wurzel = T.l ? `${fmtW(T)} (${L('Gewinn', 'gain')} ${fmt(T.gain, 3)})` : '–';
      info.innerHTML = `<span>${L('Blätter', 'leaves')}: <b>${blaetter.length}</b></span><span>${L('Training', 'training')}: <b>${pct(acc(P))}</b></span><span>Test: <b>${pct(acc(TE))}</b></span>` +
        `<span>${L('erste Frage', 'first question')}: <b>${wurzel}</b></span>`;
      root.setAttribute('data-ki-state', `${L('Entscheidungsbaum', 'decision tree')} ${L('Tiefe', 'depth')} ${d}, ${kSel.value}: ${blaetter.length} ${L('Blätter', 'leaves')}, ${L('Training', 'training')} ${pct(acc(P))}, Test ${pct(acc(TE))}; ` +
        `${L('Wurzel', 'root')}: ${wurzel}; ${L('Unreinheit der Wurzel', 'root impurity')} ${fmt(T.imp, 3)}`);
    }
    tIn.addEventListener('input', draw); kSel.addEventListener('change', draw);
    guard(root); draw();
  }

  window.SUPWIDGETS = { regression, klassifikator, baum };
  Object.assign(window.NN_WIDGETS = window.NN_WIDGETS || {}, window.SUPWIDGETS);   // bei widgets.js anmelden
})();
