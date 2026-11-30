/* NN Lab Mini – abgespeckte Browser-Variante des NN Lab (reines JavaScript, läuft offline und auf GitHub Pages).
 * Trainiert ein kleines MLP (wie torch.nn.Sequential aus nn.Linear + Aktivierung) auf 2D-Daten.
 * Verwendung im Markdown:
 *   ::: {.nn-widget data-widget="nnlab" data-dataset="circles" data-layers="" data-act="relu"
 *        data-opt="adam" data-lr="0.03" data-noise="0.1" data-batch="16" data-wd="0" data-train="0.7"}
 *   :::
 * Alle data-Attribute sind optional. data-layers: Neuronen je Hidden Layer, z. B. "4,4" ("" = keine Hidden Layer).
 */
(function () {
  const LANG = (document.documentElement.lang || 'de').slice(0, 2);
  const T = LANG === 'de' ? {
    data: 'Daten', noise: 'Rauschen', newData: '🎲 Neue Daten', layers: 'Hidden Layer', neurons: 'Neuronen',
    act: 'Aktivierung', opt: 'Optimierer', lr: 'Lernrate', batch: 'Batchgröße', wd: 'Weight Decay', all: 'alle',
    play: '▶ Trainieren', pause: '⏸ Pause', step: '⏭ 1 Epoche', reset: '↺ Neu initialisieren', epoch: 'Epoche',
    trainL: 'Train-Loss', testL: 'Test-Loss', acc: 'Genauigkeit', train: 'Training', test: 'Test', code: '{ } PyTorch-Code',
    copy: 'Kopieren', copied: 'Kopiert ✓', close: 'Schließen', input: 'Input', output: 'Output',
    hover: 'Fahren Sie über ein Neuron, um seine Aktivierung zu sehen.', neuron: (l, j) => `Neuron ${j + 1} in Layer ${l}`,
    cls: k => `Wahrscheinlichkeit Klasse ${k}`, legend: 'gefüllt = Training · Ring = Test',
    sets: { circles: 'Kreise', moons: 'Monde', xor: 'XOR', spiral: 'Spirale', gaussian: 'Zwei Wolken' },
    params: n => `${n} Parameter`, codeNote: 'Dieses PyTorch-Programm entspricht den aktuellen Einstellungen:',
  } : {
    data: 'Data', noise: 'Noise', newData: '🎲 New data', layers: 'Hidden layers', neurons: 'Neurons',
    act: 'Activation', opt: 'Optimiser', lr: 'Learning rate', batch: 'Batch size', wd: 'Weight decay', all: 'all',
    play: '▶ Train', pause: '⏸ Pause', step: '⏭ 1 epoch', reset: '↺ Re-initialise', epoch: 'Epoch',
    trainL: 'Train loss', testL: 'Test loss', acc: 'Accuracy', train: 'Training', test: 'Test', code: '{ } PyTorch code',
    copy: 'Copy', copied: 'Copied ✓', close: 'Close', input: 'Input', output: 'Output',
    hover: 'Hover over a neuron to see its activation.', neuron: (l, j) => `Neuron ${j + 1} in layer ${l}`,
    cls: k => `Probability of class ${k}`, legend: 'filled = training · ring = test',
    sets: { circles: 'Circles', moons: 'Moons', xor: 'XOR', spiral: 'Spiral', gaussian: 'Two clouds' },
    params: n => `${n} parameters`, codeNote: 'This PyTorch program corresponds to the current settings:',
  };
  const POS = [8, 119, 189], NEG = [245, 147, 34];          // Farben wie NN Lab / TF Playground
  const C0 = '#f59322', C1 = '#0877bd';

  // ------------------------------------------------------------------ Zufall (reproduzierbar)
  function rng(seed) {
    let a = seed >>> 0;
    const u = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const n = () => { let x = 0, y = 0; while (!x) x = u(); y = u(); return Math.sqrt(-2 * Math.log(x)) * Math.cos(2 * Math.PI * y); };
    return { u, n };
  }

  // ------------------------------------------------------------------ Datensätze (wie im NN Lab, je 300 Punkte)
  function makeData(name, noise, seed) {
    const R = rng(seed), X = [], y = [];
    const add = (a, b, c) => { X.push([a, b]); y.push(c); };
    if (name === 'moons') {           // wie sklearn.make_moons
      for (let i = 0; i < 150; i++) { const t = Math.PI * i / 149; add(Math.cos(t) + noise * R.n(), Math.sin(t) + noise * R.n(), 0); }
      for (let i = 0; i < 150; i++) { const t = Math.PI * i / 149; add(1 - Math.cos(t) + noise * R.n(), 0.5 - Math.sin(t) + noise * R.n(), 1); }
    } else if (name === 'circles') {  // wie sklearn.make_circles(factor=0.5)
      for (let i = 0; i < 150; i++) { const t = 2 * Math.PI * i / 150; add(Math.cos(t) + noise * R.n(), Math.sin(t) + noise * R.n(), 0); }
      for (let i = 0; i < 150; i++) { const t = 2 * Math.PI * i / 150; add(0.5 * Math.cos(t) + noise * R.n(), 0.5 * Math.sin(t) + noise * R.n(), 1); }
    } else if (name === 'xor') {
      for (let i = 0; i < 300; i++) {
        let a = 2 * R.u() - 1, b = 2 * R.u() - 1; a += Math.sign(a) * 0.05 + noise * R.n(); b += Math.sign(b) * 0.05 + noise * R.n();
        add(a, b, (a > 0) !== (b > 0) ? 1 : 0);
      }
    } else if (name === 'spiral') {
      for (const [off, c] of [[0, 0], [Math.PI, 1]]) for (let i = 0; i < 150; i++) {
        const t = Math.sqrt(R.u()) * 3 * Math.PI;
        add(t * Math.cos(t + off) / (3 * Math.PI) + noise * 0.5 * R.n(), t * Math.sin(t + off) / (3 * Math.PI) + noise * 0.5 * R.n(), c);
      }
    } else {                          // gaussian
      for (const [m, c] of [[-1, 0], [1, 1]]) for (let i = 0; i < 150; i++) add(m + (0.5 + 2 * noise) * R.n(), m + (0.5 + 2 * noise) * R.n(), c);
    }
    return { X, y };
  }

  // ------------------------------------------------------------------ Kleines MLP mit Backpropagation
  const ACT = {
    relu: [z => (z > 0 ? z : 0), (z, a) => (z > 0 ? 1 : 0)],
    tanh: [z => Math.tanh(z), (z, a) => 1 - a * a],
    sigmoid: [z => 1 / (1 + Math.exp(-z)), (z, a) => a * (1 - a)],
    linear: [z => z, () => 1],
  };
  function makeNet(sizes, seed) {           // Initialisierung wie torch.nn.Linear: U(-1/sqrt(fan_in), 1/sqrt(fan_in))
    const R = rng(seed), L = [];
    for (let l = 0; l < sizes.length - 1; l++) {
      const nin = sizes[l], nout = sizes[l + 1], k = 1 / Math.sqrt(nin);
      const W = Array.from({ length: nout }, () => Array.from({ length: nin }, () => (2 * R.u() - 1) * k));
      const b = Array.from({ length: nout }, () => (2 * R.u() - 1) * k);
      L.push({ W, b, nin, nout });
    }
    return L;
  }
  function forward(net, act, x, keep) {
    let a = x; const zs = [], as = [x];
    net.forEach((L, l) => {
      const last = l === net.length - 1, z = new Array(L.nout), out = new Array(L.nout);
      for (let i = 0; i < L.nout; i++) { let s = L.b[i]; const w = L.W[i]; for (let j = 0; j < L.nin; j++) s += w[j] * a[j]; z[i] = s; out[i] = last ? s : ACT[act][0](s); }
      if (keep) { zs.push(z); as.push(out); }
      a = out;
    });
    return keep ? { zs, as } : a;
  }
  const softmax = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = e.reduce((p, q) => p + q, 0); return e.map(v => v / s); };
  const ceLoss = (logits, c) => { const m = Math.max(...logits); return -(logits[c] - m - Math.log(logits.reduce((s, v) => s + Math.exp(v - m), 0))); };

  function gradBatch(net, act, Xb, yb) {   // mittlerer Gradient von nn.CrossEntropyLoss über den Batch
    const G = net.map(L => ({ W: L.W.map(r => r.map(() => 0)), b: L.b.map(() => 0) }));
    let loss = 0;
    Xb.forEach((x, n) => {
      const { zs, as } = forward(net, act, x, true);
      const logits = as[as.length - 1]; loss += ceLoss(logits, yb[n]);
      let d = softmax(logits); d[yb[n]] -= 1;                      // dL/dlogits
      for (let l = net.length - 1; l >= 0; l--) {
        const L = net[l], ain = as[l];
        for (let i = 0; i < L.nout; i++) { G[l].b[i] += d[i]; for (let j = 0; j < L.nin; j++) G[l].W[i][j] += d[i] * ain[j]; }
        if (l > 0) {
          const dn = new Array(L.nin).fill(0);
          for (let j = 0; j < L.nin; j++) { let s = 0; for (let i = 0; i < L.nout; i++) s += L.W[i][j] * d[i]; dn[j] = s * ACT[act][1](zs[l - 1][j], as[l][j]); }
          d = dn;
        }
      }
    });
    const k = 1 / Xb.length;
    G.forEach(g => { g.b = g.b.map(v => v * k); g.W = g.W.map(r => r.map(v => v * k)); });
    return { G, loss: loss * k };
  }

  function makeOpt(net, kind, lr, wd) {      // wie torch.optim.SGD / Adam / AdamW (Standardwerte)
    const st = net.map(L => ({ mW: L.W.map(r => r.map(() => 0)), vW: L.W.map(r => r.map(() => 0)), mb: L.b.map(() => 0), vb: L.b.map(() => 0) }));
    let t = 0;
    return function step(G) {
      t++;
      const b1 = 0.9, b2 = 0.999, eps = 1e-8, c1 = 1 - b1 ** t, c2 = 1 - b2 ** t;
      net.forEach((L, l) => {
        const upd = (p, g, m, v, isW) => {   // gibt neuen Parameter zurück, m/v sind Arrays mit [0]
          if (kind === 'adamw') p *= 1 - lr * wd;   // entkoppelt (AdamW)
          else g += wd * p;                       // L2 wie weight_decay in SGD/Adam (PyTorch: auch auf Bias)
          if (kind === 'sgd') return p - lr * g;
          if (kind === 'momentum') { m[0] = 0.9 * m[0] + g; return p - lr * m[0]; }
          m[0] = b1 * m[0] + (1 - b1) * g; v[0] = b2 * v[0] + (1 - b2) * g * g;
          return p - lr * (m[0] / c1) / (Math.sqrt(v[0] / c2) + eps);
        };
        for (let i = 0; i < L.nout; i++) {
          for (let j = 0; j < L.nin; j++) {
            const m = [st[l].mW[i][j]], v = [st[l].vW[i][j]];
            L.W[i][j] = upd(L.W[i][j], G[l].W[i][j], m, v, true); st[l].mW[i][j] = m[0]; st[l].vW[i][j] = v[0];
          }
          const m = [st[l].mb[i]], v = [st[l].vb[i]];
          L.b[i] = upd(L.b[i], G[l].b[i], m, v, false); st[l].mb[i] = m[0]; st[l].vb[i] = v[0];
        }
      });
    };
  }

  // ------------------------------------------------------------------ Widget
  function nnlab(root) {
    const ds = root.dataset;
    const cfg = {
      dataset: ds.dataset || 'circles', noise: +(ds.noise ?? 0.1), layers: (ds.layers ?? '4,4').split(',').filter(s => s.trim()).map(Number),
      act: ds.act || 'relu', opt: ds.opt || 'adam', lr: +(ds.lr ?? 0.03), batch: +(ds.batch ?? 16), wd: +(ds.wd ?? 0), train: +(ds.train ?? 0.7),
    };
    let speed = +(ds.speed || 1), dataSeed = 7, initSeed = 1, D, net, opt, epoch = 0, hist = [], running = false, raf = null, focus = null;
    const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) k === 'style' ? (e.style.cssText = v) : k.startsWith('on') ? (e[k] = v) : e.setAttribute(k, v); kids.forEach(c => e.append(c)); return e; };
    const sel = (opts, val, on) => { const s = el('select'); opts.forEach(([v, t]) => { const o = el('option', { value: v }, [t]); if (String(v) === String(val)) o.selected = true; s.append(o); }); s.onchange = () => on(s.value); return s; };
    const row = (label, ctrl) => el('div', { class: 'nl-row' }, [el('span', {}, [label]), ctrl]);

    // Steuerung
    const layerBox = el('div', { class: 'nl-layers' });
    function drawLayerBox() {
      layerBox.replaceChildren(
        el('div', { class: 'nl-row' }, [el('span', {}, [T.layers]), el('span', { class: 'nl-pm' }, [
          el('button', { type: 'button', onclick: () => { if (cfg.layers.length) { cfg.layers.pop(); rebuild(); } } }, ['−']),
          el('b', {}, [String(cfg.layers.length)]),
          el('button', { type: 'button', onclick: () => { if (cfg.layers.length < 4) { cfg.layers.push(4); rebuild(); } } }, ['+'])])]),
        ...cfg.layers.map((n, l) => el('div', { class: 'nl-row nl-sub' }, [el('span', {}, [`${T.neurons} L${l + 1}`]), el('span', { class: 'nl-pm' }, [
          el('button', { type: 'button', onclick: () => { if (cfg.layers[l] > 1) { cfg.layers[l]--; rebuild(); } } }, ['−']),
          el('b', {}, [String(n)]),
          el('button', { type: 'button', onclick: () => { if (cfg.layers[l] < 8) { cfg.layers[l]++; rebuild(); } } }, ['+'])])])));
    }
    const playBtn = el('button', { type: 'button', class: 'nl-play', onclick: () => (running ? stop() : start()) }, [T.play]);
    const epochOut = el('b', {}, ['0']);
    const controls = el('div', { class: 'nl-ctrl' }, [
      row(T.data, sel(Object.entries(T.sets), cfg.dataset, v => { cfg.dataset = v; newData(); })),
      row(T.noise, sel([[0, '0'], [0.05, '0,05'], [0.1, '0,1'], [0.2, '0,2'], [0.3, '0,3'], [0.4, '0,4']].map(([v, t]) => [v, LANG === 'de' ? t : t.replace(',', '.')]), cfg.noise, v => { cfg.noise = +v; newData(); })),
      el('button', { type: 'button', class: 'nl-small', onclick: () => { dataSeed++; newData(); } }, [T.newData]),
      el('hr'), layerBox,
      row(T.act, sel([['relu', 'ReLU'], ['tanh', 'Tanh'], ['sigmoid', 'Sigmoid'], ['linear', LANG === 'de' ? 'keine (linear)' : 'none (linear)']], cfg.act, v => { cfg.act = v; rebuild(); })),
      el('hr'),
      row(T.opt, sel([['sgd', 'SGD'], ['momentum', 'SGD + Momentum'], ['adam', 'Adam'], ['adamw', 'AdamW']], cfg.opt, v => { cfg.opt = v; opt = makeOpt(net, cfg.opt, cfg.lr, cfg.wd); code(); })),
      row(T.lr, sel([0.0001, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1, 3, 10].map(v => [v, String(v)]), cfg.lr, v => { cfg.lr = +v; opt = makeOpt(net, cfg.opt, cfg.lr, cfg.wd); code(); })),
      row(T.batch, sel([[1, '1'], [8, '8'], [16, '16'], [32, '32'], [0, T.all]], cfg.batch, v => { cfg.batch = +v; code(); })),
      row(T.wd, sel([0, 0.0001, 0.001, 0.01, 0.1].map(v => [v, String(v)]), cfg.wd, v => { cfg.wd = +v; opt = makeOpt(net, cfg.opt, cfg.lr, cfg.wd); code(); })),
      el('hr'),
      el('div', { class: 'nl-btns' }, [playBtn, el('button', { type: 'button', onclick: () => { stop(); trainEpoch(); draw(); } }, [T.step]),
        el('button', { type: 'button', onclick: () => { initSeed++; rebuild(); } }, [T.reset])]),
      el('div', { class: 'nl-row' }, [el('span', {}, [T.epoch]), epochOut]),
    ]);
    // Netz, Entscheidungsgrenze, Kurven
    const NW = 480, NH = 360, BW = 285, LH = 118, G = 40;
    const netCv = el('canvas', { width: NW * 2, height: NH * 2, class: 'nl-net', style: `width:${NW}px;height:${NH}px` });
    const netInfo = el('div', { class: 'nl-note' }, [T.hover]);
    const paramOut = el('div', { class: 'nl-note' });
    const bCv = el('canvas', { width: BW * 2, height: BW * 2, style: `width:${BW}px;height:${BW}px` });
    const bInfo = el('div', { class: 'nl-note' }, [T.legend]);
    const lCv = el('canvas', { width: BW * 2, height: LH * 2, style: `width:${BW}px;height:${LH}px` });
    const stats = el('div', { class: 'nl-stats' });
    const codeBtn = el('button', { type: 'button', class: 'nl-small', onclick: () => { codeBox.hidden = !codeBox.hidden; code(); } }, [T.code]);
    const codePre = el('pre', { class: 'nl-code' });
    const copyBtn = el('button', { type: 'button', class: 'nl-small', onclick: () => { navigator.clipboard?.writeText(codePre.textContent); copyBtn.textContent = T.copied; setTimeout(() => (copyBtn.textContent = T.copy), 1500); } }, [T.copy]);
    const codeBox = el('div', { class: 'nl-codebox', hidden: '' }, [el('div', { class: 'nl-note' }, [T.codeNote]), codePre,
      el('div', { class: 'nl-btns' }, [copyBtn, el('button', { type: 'button', class: 'nl-small', onclick: () => (codeBox.hidden = true) }, [T.close])])]);
    root.classList.add('nl');
    root.append(el('div', { class: 'nl-wrap' }, [controls,
      el('div', { class: 'nl-mid' }, [netCv, netInfo, el('div', { class: 'nl-btns' }, [paramOut, codeBtn])]),
      el('div', { class: 'nl-right' }, [bCv, bInfo, lCv, stats])]), codeBox);
    root.addEventListener('keydown', e => { if (e.target.matches('select, button')) e.stopPropagation(); });

    // Daten
    let lo, hi, mu, sd, gridX;
    function newData() {
      const { X, y } = makeData(cfg.dataset, cfg.noise, dataSeed), R = rng(dataSeed * 31 + 5);
      const idx = X.map((_, i) => i); for (let i = idx.length - 1; i > 0; i--) { const j = Math.floor(R.u() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      const nTr = Math.round(cfg.train * X.length);
      const tr = idx.slice(0, nTr), te = idx.slice(nTr);
      mu = [0, 1].map(k => tr.reduce((s, i) => s + X[i][k], 0) / tr.length);                       // StandardScaler (nur Trainingsdaten)
      sd = [0, 1].map(k => Math.sqrt(tr.reduce((s, i) => s + (X[i][k] - mu[k]) ** 2, 0) / tr.length) || 1);
      const sc = p => [(p[0] - mu[0]) / sd[0], (p[1] - mu[1]) / sd[1]];
      D = { Xtr: tr.map(i => sc(X[i])), ytr: tr.map(i => y[i]), Xte: te.map(i => sc(X[i])), yte: te.map(i => y[i]), raw: X, y, tr: new Set(tr) };
      const xs = X.map(p => p[0]), ys = X.map(p => p[1]), pad = 0.15;
      const ext = (a) => { const mn = Math.min(...a), mx = Math.max(...a), r = mx - mn; return [mn - pad * r, mx + pad * r]; };
      const ex = ext(xs), ey = ext(ys); lo = [ex[0], ey[0]]; hi = [ex[1], ey[1]];
      gridX = []; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) gridX.push(sc([lo[0] + (i + 0.5) / G * (hi[0] - lo[0]), hi[1] - (j + 0.5) / G * (hi[1] - lo[1])]));
      rebuild();
    }
    function rebuild() {
      net = makeNet([2, ...cfg.layers, 2], initSeed * 7919 + cfg.layers.length * 13);
      opt = makeOpt(net, cfg.opt, cfg.lr, cfg.wd); epoch = 0; hist = []; focus = null;
      drawLayerBox(); record(); code(); draw();
    }
    function evalSet(X, y) { let l = 0, c = 0; X.forEach((x, n) => { const o = forward(net, cfg.act, x); l += ceLoss(o, y[n]); if ((o[1] > o[0] ? 1 : 0) === y[n]) c++; }); return [l / X.length, c / X.length]; }
    function record() { const [a, b] = evalSet(D.Xtr, D.ytr), [c, d] = evalSet(D.Xte, D.yte); hist.push({ tr: a, te: c, atr: b, ate: d }); }
    function trainEpoch() {
      const n = D.Xtr.length, idx = D.Xtr.map((_, i) => i);
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }   // shuffle=True
      const B = cfg.batch || n;
      for (let s = 0; s < n; s += B) {
        const b = idx.slice(s, s + B), { G } = gradBatch(net, cfg.act, b.map(i => D.Xtr[i]), b.map(i => D.ytr[i]));
        opt(G);
      }
      epoch++; record();
      if (!isFinite(hist[hist.length - 1].tr)) stop();
    }
    // Animation (pausiert automatisch, wenn die Folie nicht sichtbar ist)
    const visible = () => root.getClientRects().length > 0 && !(window.Reveal && Reveal.getCurrentSlide && Reveal.getCurrentSlide() && !Reveal.getCurrentSlide().contains(root));
    function loop() {
      if (!running) return;
      if (!visible()) { stop(); return; }
      const t0 = performance.now(); let k = 0;
      do { trainEpoch(); k++; } while (running && performance.now() - t0 < 12 && k < speed);
      draw(); raf = requestAnimationFrame(loop);
    }
    function start() { running = true; playBtn.textContent = T.pause; playBtn.classList.add('on'); loop(); }
    function stop() { running = false; playBtn.textContent = T.play; playBtn.classList.remove('on'); if (raf) cancelAnimationFrame(raf); }

    // Zeichnen
    function gridActs() {                      // Aktivierungen aller Neuronen auf dem Gitter
      const A = net.map(L => Array.from({ length: L.nout }, () => new Float32Array(G * G)));
      const P = new Float32Array(G * G);
      gridX.forEach((x, k) => { const { as } = forward(net, cfg.act, x, true); for (let l = 1; l < as.length; l++) as[l].forEach((v, j) => (A[l - 1][j][k] = v)); P[k] = softmax(as[as.length - 1])[1]; });
      return { A, P };
    }
    function heat(vals, mode) {               // mode 'prob' (0..1) oder 'div' (um 0 zentriert)
      const c = document.createElement('canvas'); c.width = c.height = G; const ctx = c.getContext('2d'), img = ctx.createImageData(G, G);
      let m = 1; if (mode === 'div') { m = 1e-6; vals.forEach(v => (m = Math.max(m, Math.abs(v)))); }
      vals.forEach((v, k) => {
        const t = mode === 'prob' ? 2 * v - 1 : v / m, col = t > 0 ? POS : NEG, a = Math.min(1, Math.abs(t)) * (mode === 'prob' ? 0.75 : 0.9);
        img.data[4 * k] = 255 + (col[0] - 255) * a; img.data[4 * k + 1] = 255 + (col[1] - 255) * a; img.data[4 * k + 2] = 255 + (col[2] - 255) * a; img.data[4 * k + 3] = 255;
      });
      ctx.putImageData(img, 0, 0); return c;
    }
    let boxes = [];
    function draw() {
      const { A, P } = gridActs();
      const inMaps = [0, 1].map(d => heat(gridX.map(x => x[d]), 'div'));
      // --- Netz
      const ctx = netCv.getContext('2d'); ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, NW, NH);
      const sizes = [2, ...cfg.layers, 2], nc = sizes.length, S = 38;
      const xs = sizes.map((_, c) => 30 + c * (NW - 60 - S) / Math.max(nc - 1, 1));
      const ys = n => Array.from({ length: n }, (_, j) => NH / 2 - 12 + (j - (n - 1) / 2) * Math.min(44, (NH - 70) / Math.max(n - 1, 1)) - S / 2);
      const pos = sizes.map((n, c) => ys(n).map(y => [xs[c], y]));
      let wmax = 1e-6; net.forEach(L => L.W.forEach(r => r.forEach(w => (wmax = Math.max(wmax, Math.abs(w))))));
      net.forEach((L, l) => L.W.forEach((r, i) => r.forEach((w, j) => {
        const [x1, y1] = pos[l][j], [x2, y2] = pos[l + 1][i];
        ctx.strokeStyle = w > 0 ? C1 : C0; ctx.globalAlpha = 0.25 + 0.75 * Math.abs(w) / wmax; ctx.lineWidth = 0.5 + 4 * Math.abs(w) / wmax;
        ctx.beginPath(); ctx.moveTo(x1 + S, y1 + S / 2); ctx.bezierCurveTo(x1 + S + 25, y1 + S / 2, x2 - 25, y2 + S / 2, x2, y2 + S / 2); ctx.stroke();
      })));
      ctx.globalAlpha = 1; boxes = [];
      pos.forEach((P_, c) => P_.forEach(([x, y], j) => {
        const img = c === 0 ? inMaps[j] : c === nc - 1 ? heat(j === 1 ? P : P.map(v => 1 - v), 'prob') : heat(A[c - 1][j], 'div');
        ctx.imageSmoothingEnabled = false; ctx.drawImage(img, x, y, S, S);
        const f = focus && focus[0] === c && focus[1] === j;
        ctx.lineWidth = f ? 3 : 1; ctx.strokeStyle = f ? '#1d2330' : '#9aa1ad'; ctx.strokeRect(x, y, S, S);
        boxes.push([c, j, x, y]);
      }));
      ctx.fillStyle = '#69707d'; ctx.font = '12px Arial'; ctx.textAlign = 'center';
      sizes.forEach((n, c) => ctx.fillText(c === 0 ? T.input : c === nc - 1 ? T.output : `L${c} (${n})`, xs[c] + S / 2, NH - 8));
      [['x₁', 0], ['x₂', 1]].forEach(([t, j]) => { ctx.textAlign = 'right'; ctx.fillText(t, xs[0] - 4, pos[0][j][1] + S / 2 + 4); });
      // --- Entscheidungsgrenze bzw. fokussiertes Neuron
      const b = bCv.getContext('2d'); b.setTransform(2, 0, 0, 2, 0, 0); b.imageSmoothingEnabled = true;
      let map = heat(P, 'prob');
      if (focus) { const [c, j] = focus; map = c === 0 ? inMaps[j] : c === nc - 1 ? heat(j === 1 ? P : P.map(v => 1 - v), 'prob') : heat(A[c - 1][j], 'div'); }
      b.drawImage(map, 0, 0, BW, BW);
      const sx = x => (x - lo[0]) / (hi[0] - lo[0]) * BW, sy = y => (hi[1] - y) / (hi[1] - lo[1]) * BW;
      D.raw.forEach((p, i) => {
        const col = D.y[i] ? C1 : C0, test = !D.tr.has(i); b.beginPath(); b.arc(sx(p[0]), sy(p[1]), 3.2, 0, 7);
        if (test) { b.fillStyle = '#fff'; b.fill(); b.lineWidth = 1.8; b.strokeStyle = col; b.stroke(); } else { b.fillStyle = col; b.fill(); b.lineWidth = 0.8; b.strokeStyle = '#fff'; b.stroke(); }
      });
      bInfo.textContent = focus ? (focus[0] === 0 ? `${T.input} x${focus[1] + 1}` : focus[0] === nc - 1 ? T.cls(focus[1]) : T.neuron(focus[0], focus[1])) : T.legend;
      // --- Loss-Kurven
      const lc = lCv.getContext('2d'); lc.setTransform(2, 0, 0, 2, 0, 0); lc.clearRect(0, 0, BW, LH);
      const fin = hist.filter(h => isFinite(h.tr) && isFinite(h.te)), ymax = Math.max(0.75, ...fin.slice(0, 3).map(h => Math.max(h.tr, h.te)));
      const H = LH, px = i => 4 + i / Math.max(hist.length - 1, 1) * (BW - 8), py = v => H - 14 - Math.min(v, ymax) / ymax * (H - 22);
      lc.strokeStyle = '#e2e5ea'; lc.lineWidth = 1; lc.strokeRect(0.5, 0.5, BW - 1, H - 1);
      [['tr', '#1d2330'], ['te', '#c8333b']].forEach(([k, col]) => {
        lc.strokeStyle = col; lc.lineWidth = 1.6; lc.beginPath();
        const step = Math.max(1, Math.floor(hist.length / 400));
        for (let i = 0; i < hist.length; i += step) { const v = hist[i][k]; if (!isFinite(v)) break; i ? lc.lineTo(px(i), py(v)) : lc.moveTo(px(i), py(v)); }
        lc.stroke();
      });
      lc.font = '10px Arial'; lc.fillStyle = '#1d2330'; lc.textAlign = 'left'; lc.fillText('— ' + T.trainL, 6, H - 3); lc.fillStyle = '#c8333b'; lc.fillText('— ' + T.testL, 90, H - 3);
      const h = hist[hist.length - 1], f = v => (isFinite(v) ? v.toFixed(3) : 'nan');
      const pc = v => (100 * v).toFixed(0) + ' %';
      stats.innerHTML = `${T.trainL} <b>${f(h.tr)}</b> · ${T.testL} <b style="color:#c8333b">${f(h.te)}</b><br>${T.acc}: ${T.train} <b>${pc(h.atr)}</b> · ${T.test} <b>${pc(h.ate)}</b>`;
      epochOut.textContent = String(epoch);
      const np = net.reduce((s, L) => s + L.nout * (L.nin + 1), 0); paramOut.textContent = T.params(np);
      root.setAttribute('data-ki-state', `NN Lab Mini: ${T.data}=${T.sets[cfg.dataset]}, ${T.noise}=${cfg.noise}, ${T.layers}=[${cfg.layers.join(', ')}], ` +
        `${T.act}=${cfg.act}, ${T.opt}=${cfg.opt}, ${T.lr}=${cfg.lr}, ${T.batch}=${cfg.batch || T.all}, ${T.wd}=${cfg.wd}, ${T.params(np)}, ` +
        `${T.epoch} ${epoch}: ${T.trainL}=${f(h.tr)}, ${T.testL}=${f(h.te)}, ${T.acc} ${T.train}=${pc(h.atr)}, ${T.test}=${pc(h.ate)}`);
    }
    netCv.addEventListener('mousemove', e => {
      const r = netCv.getBoundingClientRect(), x = (e.clientX - r.left) * NW / r.width, y = (e.clientY - r.top) * NH / r.height;
      const hit = boxes.find(([, , bx, by]) => x >= bx && x <= bx + 38 && y >= by && y <= by + 38);
      const nf = hit ? [hit[0], hit[1]] : null;
      if (JSON.stringify(nf) !== JSON.stringify(focus)) { focus = nf; draw(); }
    });
    netCv.addEventListener('mouseleave', () => { if (focus) { focus = null; draw(); } });

    // PyTorch-Code passend zu den Einstellungen
    function code() {
      const A = { relu: 'nn.ReLU()', tanh: 'nn.Tanh()', sigmoid: 'nn.Sigmoid()' }[cfg.act];
      const sizes = [2, ...cfg.layers, 2], lines = [];
      for (let l = 0; l < sizes.length - 1; l++) lines.push(`    nn.Linear(${sizes[l]}, ${sizes[l + 1]}),` + (l < sizes.length - 2 && A ? ` ${A},` : ''));
      const O = { sgd: `torch.optim.SGD(model.parameters(), lr=${cfg.lr}`, momentum: `torch.optim.SGD(model.parameters(), lr=${cfg.lr}, momentum=0.9`,
        adam: `torch.optim.Adam(model.parameters(), lr=${cfg.lr}`, adamw: `torch.optim.AdamW(model.parameters(), lr=${cfg.lr}` }[cfg.opt] + (cfg.wd || cfg.opt === 'adamw' ? `, weight_decay=${cfg.wd}` : '') + ')';
      const cm = LANG === 'de'
        ? ['# X_train: Tensor [N, 2] (standardisiert), y_train: Tensor [N] mit Klassen 0/1', '# Ausgang: 2 Logits, Softmax steckt in CrossEntropyLoss', 'Epochen']
        : ['# X_train: tensor [N, 2] (standardised), y_train: tensor [N] with classes 0/1', '# output: 2 logits, softmax is inside CrossEntropyLoss', 'epochs'];
      codePre.textContent =
`import torch
import torch.nn as nn
from torch.utils.data import TensorDataset, DataLoader
${cm[0]}

model = nn.Sequential(
${lines.join('\n')}
)                                   ${cm[1]}
loss_fn = nn.CrossEntropyLoss()
optimizer = ${O}
train_loader = DataLoader(TensorDataset(X_train, y_train),
                          batch_size=${cfg.batch || 'len(X_train)'}, shuffle=True)

for epoch in range(${Math.max(epoch, 100)}):              # ${cm[2]}
    for X, y in train_loader:
        loss = loss_fn(model(X), y)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()`;
    }
    newData();
  }
  window.NNLAB_MINI = nnlab;
})();
