/* Interaktive Bausteine für die Vorlesungsfolien – reines JavaScript, läuft offline und auf GitHub Pages.
 * Verwendung im Markdown:   ::: {.nn-widget data-widget="aktivierung"}
 *                           :::
 * Verfügbare Widgets: aktivierung, perceptron, optimierer, nnlab (nnlab_mini.js)
 */
(function () {
  const LANG = (document.documentElement.lang || 'de').slice(0, 2);
  const TXT = {
    de: { func: 'Funktion', deriv: 'Ableitung zeigen' },
    en: { func: 'Function', deriv: 'Show derivative' },
  }[LANG] || { func: 'Function', deriv: 'Show derivative' };

  const el = (tag, attrs = {}, kids = []) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === 'style' ? (e.style.cssText = v) : e.setAttribute(k, v);
    kids.forEach(c => e.append(c)); return e;
  };
  const SVGNS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  function slider(label, min, max, step, value, onInput) {
    const out = el('output', {}, [String(value)]);
    const inp = el('input', { type: 'range', min, max, step, value, style: 'width:14em;vertical-align:middle' });
    inp.addEventListener('input', () => { out.textContent = Number(inp.value).toFixed(1); onInput(); });
    const row = el('div', { style: 'margin:.25em 0;white-space:nowrap' }, [el('span', { style: 'display:inline-block;width:5.5em' }, [label]), inp, ' ', out]);
    row.value = () => Number(inp.value);
    return row;
  }

  // ---------------------------------------------------------------- Aktivierungsfunktion + Ableitung + Steckbrief
  const gelu = z => 0.5 * z * (1 + Math.tanh(Math.sqrt(2 / Math.PI) * (z + 0.044715 * z ** 3)));
  const ACTS = {
    Sigmoid: [z => 1 / (1 + Math.exp(-z)), z => { const s = 1 / (1 + Math.exp(-z)); return s * (1 - s); }],
    Tanh: [z => Math.tanh(z), z => 1 - Math.tanh(z) ** 2],
    ReLU: [z => Math.max(0, z), z => (z > 0 ? 1 : 0)],
    'Leaky ReLU': [z => (z > 0 ? z : 0.1 * z), z => (z > 0 ? 1 : 0.1)],
    GELU: [gelu, z => (gelu(z + 1e-4) - gelu(z - 1e-4)) / 2e-4],
    Linear: [z => z, () => 1],
  };
  const INFO = {
    de: {
      Sigmoid: { f: 'g(z) = 1 / (1 + e^(−z))', r: 'Wertebereich (0, 1) · max. Ableitung 0,25 bei z = 0', pt: 'nn.Sigmoid()',
        pro: ['Ausgang als Wahrscheinlichkeit lesbar', 'glatt und überall differenzierbar'],
        con: ['Ableitung ≈ 0 für |z| > 5 → auslaufende Gradienten', 'nicht nullzentriert → Zickzack beim Training', 'Exponentialfunktion relativ teuer'],
        use: 'Ausgang bei Ja/Nein-Klassifikation (steckt in nn.BCEWithLogitsLoss), Gates in LSTM' },
      Tanh: { f: 'g(z) = tanh(z)', r: 'Wertebereich (−1, 1) · max. Ableitung 1 bei z = 0', pt: 'nn.Tanh()',
        pro: ['nullzentriert → stabilere Updates als Sigmoid', 'stärkere Ableitung als Sigmoid'],
        con: ['sättigt ebenfalls → auslaufende Gradienten in tiefen Netzen'],
        use: 'RNN/LSTM, kleine Netze; selten in tiefen Hidden Layern' },
      ReLU: { f: 'g(z) = max(0, z)', r: 'Wertebereich [0, ∞) · Ableitung 0 oder 1', pt: 'nn.ReLU()',
        pro: ['extrem billig (Vergleich mit 0)', 'kein Sättigen für z > 0 → schnelles Training', 'erzeugt viele Nullen (dünn besetzte Aktivierungen)'],
        con: ['„sterbende“ Neuronen: für z ≤ 0 ist der Gradient 0', 'nicht nullzentriert, nicht differenzierbar bei 0'],
        use: 'Standard für Hidden Layer in MLPs und CNNs' },
      'Leaky ReLU': { f: 'g(z) = z für z > 0, sonst 0,1·z', r: 'Wertebereich (−∞, ∞) · Ableitung 1 oder 0,1', pt: 'nn.LeakyReLU(0.1)',
        pro: ['wie ReLU, aber kleiner Gradient auch für z < 0 → keine toten Neuronen'],
        con: ['zusätzlicher Hyperparameter (Steigung)', 'in der Praxis oft nur wenig besser als ReLU'],
        use: 'wenn viele Neuronen „tot“ sind; GANs' },
      GELU: { f: 'g(z) = z · Φ(z)  (Φ: Normalverteilung)', r: 'Wertebereich ≈ [−0,17; ∞) · glatt', pt: 'nn.GELU()',
        pro: ['glatte Version von ReLU, kleine Werte für z < 0', 'etwas bessere Ergebnisse in großen Modellen'],
        con: ['teurer zu berechnen als ReLU'],
        use: 'Standard in Transformern (BERT, GPT) und modernen CNNs' },
      Linear: { f: 'g(z) = z  (keine Aktivierung)', r: 'Wertebereich (−∞, ∞) · Ableitung 1', pt: '– (einfach weglassen)',
        pro: ['beliebige Zahlen als Ausgabe'],
        con: ['in Hidden Layern nutzlos: mehrere lineare Layer = ein linearer Layer'],
        use: 'Ausgang bei Regression; Logits vor CrossEntropyLoss' },
    },
    en: {
      Sigmoid: { f: 'g(z) = 1 / (1 + e^(−z))', r: 'range (0, 1) · max. derivative 0.25 at z = 0', pt: 'nn.Sigmoid()',
        pro: ['output readable as a probability', 'smooth, differentiable everywhere'],
        con: ['derivative ≈ 0 for |z| > 5 → vanishing gradients', 'not zero-centred → zig-zag training', 'exponential is relatively expensive'],
        use: 'output for yes/no classification (inside nn.BCEWithLogitsLoss), LSTM gates' },
      Tanh: { f: 'g(z) = tanh(z)', r: 'range (−1, 1) · max. derivative 1 at z = 0', pt: 'nn.Tanh()',
        pro: ['zero-centred → more stable updates than sigmoid', 'larger derivative than sigmoid'],
        con: ['also saturates → vanishing gradients in deep networks'],
        use: 'RNN/LSTM, small networks; rarely in deep hidden layers' },
      ReLU: { f: 'g(z) = max(0, z)', r: 'range [0, ∞) · derivative 0 or 1', pt: 'nn.ReLU()',
        pro: ['extremely cheap (comparison with 0)', 'no saturation for z > 0 → fast training', 'produces many zeros (sparse activations)'],
        con: ['"dying" neurons: gradient 0 for z ≤ 0', 'not zero-centred, not differentiable at 0'],
        use: 'standard for hidden layers in MLPs and CNNs' },
      'Leaky ReLU': { f: 'g(z) = z for z > 0, else 0.1·z', r: 'range (−∞, ∞) · derivative 1 or 0.1', pt: 'nn.LeakyReLU(0.1)',
        pro: ['like ReLU, but small gradient also for z < 0 → no dead neurons'],
        con: ['additional hyperparameter (slope)', 'in practice often only slightly better than ReLU'],
        use: 'when many neurons are "dead"; GANs' },
      GELU: { f: 'g(z) = z · Φ(z)  (Φ: normal distribution)', r: 'range ≈ [−0.17, ∞) · smooth', pt: 'nn.GELU()',
        pro: ['smooth version of ReLU, small values for z < 0', 'slightly better results in large models'],
        con: ['more expensive to compute than ReLU'],
        use: 'standard in transformers (BERT, GPT) and modern CNNs' },
      Linear: { f: 'g(z) = z  (no activation)', r: 'range (−∞, ∞) · derivative 1', pt: '– (simply omit)',
        pro: ['arbitrary numbers as output'],
        con: ['useless in hidden layers: several linear layers = one linear layer'],
        use: 'output for regression; logits before CrossEntropyLoss' },
    },
  }[LANG === 'de' ? 'de' : 'en'];
  const IL = LANG === 'de' ? { pro: 'Vorteile', con: 'Nachteile', use: 'Typischer Einsatz' } : { pro: 'Advantages', con: 'Disadvantages', use: 'Typical use' };

  function aktivierung(root) {
    let name = root.dataset.start || 'Sigmoid', showD = true;
    const W = 620, H = 380, X = z => (z + 5) / 10 * W, Y = v => H / 2 - v * 112;
    const svg = svgEl('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, style: 'background:#fff;border:1px solid #ddd;max-width:100%;height:auto' });
    const group = 'act' + Math.random().toString(36).slice(2);          // ein Name für alle Radiobuttons → schließen sich gegenseitig aus
    const radios = el('div', { style: 'display:flex;flex-wrap:wrap;gap:.2em 1em;align-items:center' }, [el('span', {}, [TXT.func + ':'])]);
    Object.keys(ACTS).forEach(n => {
      const r = el('input', { type: 'radio', name: group, value: n });
      r.checked = n === name;
      r.addEventListener('change', () => { if (r.checked) { name = n; draw(); } });
      radios.append(el('label', { style: 'white-space:nowrap;cursor:pointer' }, [r, ' ' + n]));
    });
    const cb = el('input', { type: 'checkbox' }); cb.checked = true; cb.addEventListener('change', () => { showD = cb.checked; draw(); });
    const info = el('div', { class: 'act-info' });
    root.append(radios, el('label', { style: 'cursor:pointer' }, [cb, ' ' + TXT.deriv]),
      el('div', { style: 'display:flex;gap:1em;align-items:flex-start;flex-wrap:wrap;margin-top:.4em' }, [svg, info]));
    root.addEventListener('keydown', e => { if (e.target.matches('input')) e.stopPropagation(); });
    function line(f, color, width, dash) {
      const pts = []; for (let z = -5; z <= 5.001; z += 0.05) pts.push(`${X(z)},${Math.max(-50, Math.min(H + 50, Y(f(z))))}`);
      return svgEl('polyline', { points: pts.join(' '), fill: 'none', stroke: color, 'stroke-width': width, 'stroke-dasharray': dash || '' });
    }
    const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
    function draw() {
      svg.replaceChildren(
        svgEl('line', { x1: 0, x2: W, y1: Y(0), y2: Y(0), stroke: '#000' }),
        svgEl('line', { x1: X(0), x2: X(0), y1: 0, y2: H, stroke: '#000' }));
      [-1, 1].forEach(v => { const t = svgEl('text', { x: X(0) + 6, y: Y(v) + 5, 'font-size': 14 }); t.textContent = v; svg.append(t, svgEl('line', { x1: X(0) - 4, x2: X(0) + 4, y1: Y(v), y2: Y(v), stroke: '#000' })); });
      [-5, 5].forEach(v => { const t = svgEl('text', { x: X(v) + (v < 0 ? 4 : -18), y: Y(0) + 18, 'font-size': 14 }); t.textContent = v; svg.append(t); });
      const [f, d] = ACTS[name];
      svg.append(line(f, '#2F6FDF', 4));
      const lg = svgEl('text', { x: 14, y: 24, fill: '#2F6FDF', 'font-size': 16 }); lg.textContent = 'g(z)'; svg.append(lg);
      if (showD) {
        svg.append(line(d, '#D62728', 2.5, '7 5'));
        const ld = svgEl('text', { x: 14, y: 46, fill: '#D62728', 'font-size': 16 }); ld.textContent = "g'(z)"; svg.append(ld);
      }
      const I = INFO[name];
      info.innerHTML = `<div class="act-name">${esc(name)}</div><div class="act-f">${esc(I.f)}</div><div class="act-r">${esc(I.r)}</div>` +
        `<div class="act-h act-pro">✅ ${IL.pro}</div><ul>${I.pro.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` +
        `<div class="act-h act-con">⚠️ ${IL.con}</div><ul>${I.con.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` +
        `<div class="act-h">${IL.use}</div><div>${esc(I.use)}</div><div class="act-pt"><code>${esc(I.pt)}</code></div>`;
    }
    draw();
  }

  // ---------------------------------------------------------------- Perceptron-Spielplatz
  function perceptron(root) {
    const S = 380, N = 76;
    const canvas = el('canvas', { width: S, height: S, style: 'border:1px solid #ddd' });
    const info = el('div', { style: 'margin-top:.6em;font-size:1.05em;line-height:1.6' });
    const upd = () => draw();
    const s = {
      w0: slider('w₀ (Bias)', -5, 5, 0.1, 1, upd), w1: slider('w₁', -5, 5, 0.1, 3, upd), w2: slider('w₂', -5, 5, 0.1, -2, upd),
      x1: slider('x₁', -4, 4, 0.1, -1, upd), x2: slider('x₂', -4, 4, 0.1, 2, upd),
    };
    root.append(el('div', { style: 'display:flex;gap:2em;align-items:flex-start' }, [
      el('div', {}, [s.w0, s.w1, s.w2, el('hr'), s.x1, s.x2, info]), canvas]));
    function draw() {
      const w0 = s.w0.value(), w1 = s.w1.value(), w2 = s.w2.value(), x1 = s.x1.value(), x2 = s.x2.value();
      const ctx = canvas.getContext('2d');
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const a = -4 + 8 * (i + .5) / N, b = 4 - 8 * (j + .5) / N, p = 1 / (1 + Math.exp(-(w0 + w1 * a + w2 * b)));
        ctx.fillStyle = p > .5 ? `rgba(47,111,223,${.1 + .55 * (p - .5)})` : `rgba(214,39,40,${.1 + .55 * (.5 - p)})`;
        ctx.clearRect(i * S / N, j * S / N, S / N + 1, S / N + 1); ctx.fillRect(i * S / N, j * S / N, S / N + 1, S / N + 1);
      }
      const X = a => (a + 4) / 8 * S, Y = b => (4 - b) / 8 * S;
      ctx.strokeStyle = '#000'; ctx.lineWidth = 1; ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(S, Y(0)); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), S); ctx.stroke();
      if (Math.abs(w2) > 1e-6) {
        ctx.strokeStyle = '#2F6FDF'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]); ctx.beginPath();
        ctx.moveTo(X(-4), Y((w0 - 4 * w1) / -w2)); ctx.lineTo(X(4), Y((w0 + 4 * w1) / -w2)); ctx.stroke(); ctx.setLineDash([]);
      }
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(X(x1), Y(x2), 8, 0, 7); ctx.fill();
      const z = w0 + w1 * x1 + w2 * x2, y = 1 / (1 + Math.exp(-z));
      info.innerHTML = `z = ${w0.toFixed(1)} + ${w1.toFixed(1)}·${x1.toFixed(1)} + ${w2.toFixed(1)}·${x2.toFixed(1)} = <b>${z.toFixed(2)}</b><br>` +
        `ŷ = σ(z) = <b style="color:${y > .5 ? '#2F6FDF' : '#D62728'}">${y.toFixed(3)}</b>`;
    }
    draw();
  }


  // ---------------------------------------------------------------- Optimierer im Vergleich (SGD, Momentum, Adam)
  function optimierer(root) {
    const T = LANG === 'de'
      ? { land: 'Verlustlandschaft', tal: 'Schmales Tal', zwei: 'Zwei Mulden', steps: 'Schritte', play: '▶ Abspielen', lr: 'Lernrate η',
          hint: 'Klicken Sie in die Landschaft, um den Startpunkt zu setzen.', loss: 'Loss je Schritt (log)', div: 'divergiert!' }
      : { land: 'Loss landscape', tal: 'Narrow valley', zwei: 'Two basins', steps: 'Steps', play: '▶ Play', lr: 'Learning rate η',
          hint: 'Click into the landscape to set the starting point.', loss: 'Loss per step (log)', div: 'diverges!' };
    const LANDS = {
      tal: { f: (x, y) => 0.05 * x * x + y * y, g: (x, y) => [0.1 * x, 2 * y], start: [-3.6, 1.6] },
      zwei: { f: (x, y) => 0.08 * (x * x - 5) ** 2 + 0.6 * y * y + 0.3 * x + 0.75, g: (x, y) => [0.32 * x * (x * x - 5) + 0.3, 1.2 * y], start: [3.6, 2.2] },
    };
    const OPT = [
      { id: 'sgd', name: 'SGD', color: '#D62728', lr: 0.9, on: true },
      { id: 'mom', name: 'Momentum (β=0,9)', color: '#E67E22', lr: 0.05, on: true },
      { id: 'adam', name: 'Adam', color: '#1f9d6b', lr: 0.3, on: true },
    ];
    if (LANG !== 'de') OPT[1].name = 'Momentum (β=0.9)';
    let land = 'tal', start = LANDS.tal.start.slice(), nSteps = 60, shown = Infinity, timer = null;
    const W = 520, H = 360, X0 = -4.5, X1 = 4.5, Y0 = -3, Y1 = 3;
    const cv = el('canvas', { width: W, height: H, style: 'border:1px solid #ddd;cursor:crosshair;max-width:100%' });
    const lc = el('canvas', { width: 300, height: 190, style: 'border:1px solid #ddd' });
    const px = x => (x - X0) / (X1 - X0) * W, py = y => (Y1 - y) / (Y1 - Y0) * H;
    // Steuerung
    const sel = el('select', {}, Object.keys(LANDS).map(k => { const o = el('option', { value: k }, [T[k]]); return o; }));
    sel.addEventListener('change', () => { land = sel.value; start = LANDS[land].start.slice(); bg = null; run(); });
    const rows = OPT.map(o => {
      const cb = el('input', { type: 'checkbox' }); cb.checked = o.on; cb.addEventListener('change', () => { o.on = cb.checked; run(); });
      const s = el('input', { type: 'range', min: -3, max: 0.3, step: 0.05, value: Math.log10(o.lr), style: 'width:9em;vertical-align:middle' });
      const out = el('output', {}, [String(o.lr)]);
      s.addEventListener('input', () => { o.lr = +(10 ** +s.value).toPrecision(2); out.textContent = o.lr; run(); });
      return el('div', { style: 'white-space:nowrap;margin:.15em 0' }, [el('label', { style: `display:inline-block;width:11.5em;color:${o.color};font-weight:bold` }, [cb, ' ' + o.name]), s, ' ', out]);
    });
    const st = el('input', { type: 'range', min: 5, max: 200, step: 5, value: nSteps, style: 'width:9em;vertical-align:middle' });
    const sto = el('output', {}, [String(nSteps)]);
    st.addEventListener('input', () => { nSteps = +st.value; sto.textContent = nSteps; run(); });
    const play = el('button', { type: 'button', style: 'font-size:.95em;padding:.15em .7em;cursor:pointer' }, [T.play]);
    play.addEventListener('click', () => { clearInterval(timer); shown = 0; timer = setInterval(() => { shown++; draw(); if (shown >= nSteps) clearInterval(timer); }, 60); });
    const status = el('div', { style: 'font-size:.9em;margin-top:.3em;min-height:1.3em' });
    root.append(el('div', { style: 'display:flex;flex-wrap:wrap;gap:1.2em;align-items:flex-start' }, [
      el('div', {}, [cv, el('div', { style: 'font-size:.8em;color:#777' }, [T.hint])]),
      el('div', {}, [el('div', {}, [T.land + ': ', sel]), el('div', { style: 'margin:.4em 0 .1em;font-weight:bold' }, [T.lr]), ...rows,
        el('div', { style: 'white-space:nowrap;margin:.3em 0' }, [el('span', { style: 'display:inline-block;width:11.5em' }, [T.steps]), st, ' ', sto]),
        play, status, el('div', { style: 'font-size:.85em;margin-top:.4em' }, [T.loss]), lc])]));
    cv.addEventListener('click', e => {
      const r = cv.getBoundingClientRect();
      start = [X0 + (e.clientX - r.left) / r.width * (X1 - X0), Y1 - (e.clientY - r.top) / r.height * (Y1 - Y0)]; run();
    });
    let bg = null, paths = {};
    function background() {
      const { f } = LANDS[land], img = cv.getContext('2d').createImageData(W, H);
      let mn = Infinity; const vals = new Float32Array(W * H);
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = f(X0 + (i + .5) / W * (X1 - X0), Y1 - (j + .5) / H * (Y1 - Y0)); vals[j * W + i] = v; mn = Math.min(mn, v); }
      for (let k = 0; k < W * H; k++) {
        const l = Math.log(vals[k] - mn + 0.02), band = Math.floor(l * 3), t = Math.min(1, Math.max(0, (l + 4) / 7.5));
        const shade = band % 2 ? 0 : 10;
        img.data[4 * k] = 235 - 120 * t + shade; img.data[4 * k + 1] = 242 - 70 * t + shade; img.data[4 * k + 2] = 255 - 20 * t; img.data[4 * k + 3] = 255;
      }
      return img;
    }
    function simulate(o) {
      const { f, g } = LANDS[land]; let [x, y] = start, vx = 0, vy = 0, mx = 0, my = 0, sx = 0, sy = 0;
      const P = [[x, y, f(x, y)]];
      for (let t = 1; t <= nSteps; t++) {
        const [gx, gy] = g(x, y);
        if (o.id === 'sgd') { x -= o.lr * gx; y -= o.lr * gy; }
        else if (o.id === 'mom') { vx = 0.9 * vx + gx; vy = 0.9 * vy + gy; x -= o.lr * vx; y -= o.lr * vy; }
        else {
          mx = 0.9 * mx + 0.1 * gx; my = 0.9 * my + 0.1 * gy; sx = 0.999 * sx + 0.001 * gx * gx; sy = 0.999 * sy + 0.001 * gy * gy;
          const c1 = 1 - 0.9 ** t, c2 = 1 - 0.999 ** t;
          x -= o.lr * (mx / c1) / (Math.sqrt(sx / c2) + 1e-8); y -= o.lr * (my / c1) / (Math.sqrt(sy / c2) + 1e-8);
        }
        if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 1e4 || Math.abs(y) > 1e4) { P.div = true; break; }
        P.push([x, y, f(x, y)]);
      }
      return P;
    }
    function run() { clearInterval(timer); shown = Infinity; paths = {}; OPT.forEach(o => { if (o.on) paths[o.id] = simulate(o); }); draw(); }
    function draw() {
      const ctx = cv.getContext('2d'); if (!bg) bg = background(); ctx.putImageData(bg, 0, 0);
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(px(start[0]), py(start[1]), 6, 0, 7); ctx.fill();
      const msgs = [];
      const fmin = Math.min(...Object.values(paths).flatMap(P => P.map(p => p[2])), 1e-6);
      const L = lc.getContext('2d'); L.clearRect(0, 0, lc.width, lc.height);
      const all = Object.values(paths).flatMap(P => P.map(p => p[2]));
      const lmax = Math.log10(Math.max(...all, 1e-3) + 1e-9), lmin = Math.log10(Math.max(Math.min(...all), 1e-6));
      const ly = v => 8 + (lmax - Math.log10(Math.max(v, 1e-6))) / Math.max(lmax - lmin, 1e-3) * (lc.height - 16);
      OPT.forEach(o => {
        const P = paths[o.id]; if (!P) return; const n = Math.min(P.length, shown + 1);
        ctx.strokeStyle = o.color; ctx.fillStyle = o.color; ctx.lineWidth = 2.2; ctx.beginPath();
        for (let k = 0; k < n; k++) { const [x, y] = P[k]; k ? ctx.lineTo(px(x), py(y)) : ctx.moveTo(px(x), py(y)); }
        ctx.stroke();
        for (let k = 1; k < n; k++) { ctx.beginPath(); ctx.arc(px(P[k][0]), py(P[k][1]), 2.4, 0, 7); ctx.fill(); }
        L.strokeStyle = o.color; L.lineWidth = 2; L.beginPath();
        for (let k = 0; k < n; k++) { const xx = 6 + k / nSteps * (lc.width - 12); k ? L.lineTo(xx, ly(P[k][2])) : L.moveTo(xx, ly(P[k][2])); }
        L.stroke();
        const last = P[n - 1];
        msgs.push(`<span style="color:${o.color};font-weight:bold">${o.name.split(' ')[0]}</span>: ` + (P.div && n === P.length ? `<b>${T.div}</b>` : `J = ${last[2].toFixed(3)}`));
      });
      status.innerHTML = msgs.join(' · ');
    }
    run();
  }

  const nnlab = r => window.NNLAB_MINI && window.NNLAB_MINI(r);
  const REG = { aktivierung, perceptron, optimierer, nnlab };
  function mount() {
    document.querySelectorAll('.nn-widget[data-widget]').forEach(d => {
      if (d.dataset.mounted) return; d.dataset.mounted = '1';
      const f = REG[d.dataset.widget]; if (f) f(d);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();

/* Unterkapitel ohne vertikale Folien:
 * - jede Folie mit Klasse .unterkapitel beginnt ein Unterkapitel
 * - dort wird automatisch eine Inhaltsliste der folgenden Folien eingefügt
 * - oben links zeigt eine Plakette "7.3 Beispiel · 2/5" (Klick = zurück zum Unterkapitel-Anfang)
 */
(function () {
  function setup() {
    if (!document.querySelector('.reveal')) return;          // HTML-Skript: keine Folien
    if (!window.Reveal || !Reveal.isReady()) return setTimeout(setup, 100);
    const slides = Reveal.getSlides();
    const groups = []; let cur = null;
    slides.forEach((s, i) => {
      if (s.classList.contains('unterkapitel')) { cur = { head: s, idx: i, title: (s.querySelector('h2') || {}).textContent || '', items: [] }; groups.push(cur); }
      else if (cur && !s.id.startsWith('quellen') && !s.id.startsWith('references')) cur.items.push(s);
      s._uk = s.classList.contains('unterkapitel') ? cur : (cur && !s.id.match(/^(quellen|references)/) ? cur : null);
    });
    groups.forEach(g => {
      if (g.head.querySelector('.uk-inhalt') || !g.items.length) return;
      const ul = document.createElement('ul'); ul.className = 'uk-inhalt';
      g.items.forEach(s => {
        const h = s.querySelector('h2'), t = (h && h.textContent.trim()) || s.getAttribute('data-menu-title'); if (!t) return;
        const li = document.createElement('li'), a = document.createElement('a');
        a.href = '#/' + s.id; a.textContent = t; li.append(a); ul.append(li);
      });
      g.head.append(ul);
    });
    const crumb = document.createElement('div'); crumb.className = 'crumb';
    document.querySelector('.reveal').append(crumb);
    function upd() {
      const s = Reveal.getCurrentSlide(), g = s && s._uk;
      // Vollbild-Animationen (background-iframe): Logo, Footer und Plakette ausblenden
      const isFrame = !!(s && s.hasAttribute('data-background-iframe'));
      document.querySelector('.reveal').classList.toggle('iframe-folie', isFrame);
      // Fokus aus der Animation zurückholen, damit Pfeiltasten wieder die Folien steuern
      if (!isFrame && document.activeElement && document.activeElement.tagName === 'IFRAME') { document.activeElement.blur(); window.focus(); }
      if (!g) { crumb.style.display = 'none'; return; }
      crumb.style.display = '';
      const num = (g.title.match(/^\s*([\d.]+)/) || [, ''])[1];
      const pos = g.items.indexOf(s);
      crumb.textContent = pos < 0 ? g.title : `${num} · ${pos + 1}/${g.items.length}`;
      crumb.title = g.title;
      crumb.onclick = () => Reveal.slide(Reveal.getIndices(g.head).h, Reveal.getIndices(g.head).v);
    }
    Reveal.on('slidechanged', upd); upd();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();

/* Folienmenü (Taste M): Unterkapitel hervorheben, Folien darunter einrücken */
(function () {
  function mark() {
    const items = document.querySelectorAll('.slide-menu-items li[data-slide-h]');
    if (!items.length || !window.Reveal) return false;
    const slides = Reveal.getSlides();
    let inUk = false;
    items.forEach(li => {
      const s = slides[Number(li.dataset.slideH)];
      if (!s) return;
      if (s.classList.contains('unterkapitel')) { li.classList.add('menu-uk'); inUk = true; }
      else if (/^(quellen|references|lernziele|learning)/.test(s.id) || s.id === 'title-slide') { inUk = false; }
      else if (inUk) li.classList.add('menu-sub');
    });
    return true;
  }
  if (!document.querySelector('.reveal')) return;
  const t = setInterval(() => { if (mark()) clearInterval(t); }, 300);
})();


/* Vertiefung pro Folie: Inhalt aus ::: {.vertiefung} wird in den Folien ausgeblendet und
 * über den Knopf "📖 Mehr dazu" bzw. Taste I in einem Seitenpanel angezeigt. */
(function () {
  if (!document.querySelector('.reveal')) return;
  const DE = (document.documentElement.lang || 'de').startsWith('de');
  const TX = DE ? { btn: '📖 Mehr dazu', skript: 'Im Lernskript weiterlesen →', close: 'Schließen (I / Esc)' }
                : { btn: '📖 Learn more', skript: 'Continue in the study script →', close: 'Close (I / Esc)' };
  const skriptUrl = location.pathname.split('/').pop().replace(/\.html$/, '-skript.html');
  function init() {
    if (!window.Reveal || !Reveal.isReady()) return setTimeout(init, 100);
    const btn = document.createElement('button'); btn.className = 'vt-btn'; btn.textContent = TX.btn; btn.dataset.icon = '📖'; btn.title = TX.btn;
    const panel = document.createElement('aside'); panel.className = 'vt-panel';
    panel.innerHTML = '<button class="vt-x" title="' + TX.close + '">✕</button><h3></h3><div class="vt-body"></div><a class="vt-skript" target="_blank"></a>';
    document.body.append(btn, panel);
    const body = panel.querySelector('.vt-body');
    function current() { const s = Reveal.getCurrentSlide(); return s && s.querySelector('.vertiefung'); }
    function title(s) { const h = s.querySelector('h2'); return (h && h.textContent.trim()) || s.getAttribute('data-menu-title') || ''; }
    function fill() {
      const s = Reveal.getCurrentSlide(), v = current();
      btn.style.display = v ? '' : 'none';
      if (!v) { panel.classList.remove('open'); return; }
      panel.querySelector('h3').textContent = title(s);
      body.innerHTML = v.innerHTML;
      body.querySelectorAll('a').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
      const a = panel.querySelector('.vt-skript'); a.href = skriptUrl + '#' + s.id; a.textContent = TX.skript;
      if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([body]).catch(() => {});
    }
    const toggle = () => { if (current()) panel.classList.toggle('open'); };
    btn.onclick = toggle; panel.querySelector('.vt-x').onclick = () => panel.classList.remove('open');
    Reveal.addKeyBinding({ keyCode: 73, key: 'I', description: TX.btn }, toggle);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) { panel.classList.remove('open'); e.stopPropagation(); } }, true);
    Reveal.on('slidechanged', fill); fill();
  }
  init();
})();

/* ----------------------------------------------------------------------------------------------
 * 🤖 KI fragen – Tutor-Chat mit Folienkontext über eine OpenAI-kompatible Schnittstelle
 * (z. B. Ollama lokal: http://localhost:11434/v1, LM Studio: http://localhost:1234/v1,
 *  oder ein Hochschul-Server). Einstellungen über ⚙ im Panel, gespeichert im Browser.
 * ---------------------------------------------------------------------------------------------- */
(function () {
  if (!document.querySelector('.reveal')) return;
  const DE = (document.documentElement.lang || 'de').startsWith('de');
  const TX = DE ? {
    btn: '🤖 KI fragen', title: 'KI-Tutor', ctx: 'Kontext', ph: 'Frage zu dieser Folie …', send: 'Fragen', reset: 'Neues Gespräch',
    copy: '📋 Prompt kopieren', copied: 'Kopiert – in ein KI-Werkzeug Ihrer Wahl einfügen.', settings: 'Einstellungen',
    endpoint: 'Server (OpenAI-kompatibel)', model: 'Modell', save: 'Speichern', note: 'KI kann Fehler machen – prüfen Sie Antworten mit der Folie und den verlinkten Quellen.',
    quick: ['Erklär mir diese Folie einfacher.', 'Gib mir ein Beispiel aus der Landwirtschaft.', 'Stell mir drei Kontrollfragen zu dieser Folie (ohne Lösungen).', 'Wie hängt das mit dem Rest des Kapitels zusammen?'],
    err: (e) => `Keine Verbindung zum KI-Server (${e}).<br>Für die Demo lokal: <b>Ollama</b> mit <code>OLLAMA_ORIGINS=*</code> starten oder in <b>LM Studio</b> den Server mit CORS aktivieren – oder den Prompt kopieren.`,
    sys: 'Du bist ein geduldiger KI-Tutor für die Vorlesung „Grundlagen der Künstlichen Intelligenz“ (Prof. Dr. Stefan Stiene, Hochschule Osnabrück, Studiengang mit Agrar-Bezug). ' +
         'Beantworte Fragen auf Grundlage der aktuellen Folie und des Kapitelkontexts unten. Erkläre anschaulich und schrittweise, auf Bachelor-Niveau, auf Deutsch. ' +
         'Verweise auf Folien bzw. die verlinkten Quellen, wenn es passt. Bei Übungs- oder Prüfungsaufgaben gib gestufte Hinweise statt fertiger Lösungen. ' +
         'Wenn eine Frage nichts mit dem Kursinhalt zu tun hat, sag das freundlich. Erfinde keine Quellen. Formeln in LaTeX zwischen $…$.'
  } : {
    btn: '🤖 Ask AI', title: 'AI tutor', ctx: 'Context', ph: 'Question about this slide …', send: 'Ask', reset: 'New conversation',
    copy: '📋 Copy prompt', copied: 'Copied – paste it into an AI tool of your choice.', settings: 'Settings',
    endpoint: 'Server (OpenAI-compatible)', model: 'Model', save: 'Save', note: 'AI can make mistakes – check answers against the slide and the linked sources.',
    quick: ['Explain this slide in simpler terms.', 'Give me an example from agriculture.', 'Ask me three check questions about this slide (no solutions).', 'How does this relate to the rest of the chapter?'],
    err: (e) => `No connection to the AI server (${e}).<br>For a local demo: start <b>Ollama</b> with <code>OLLAMA_ORIGINS=*</code> or enable the server with CORS in <b>LM Studio</b> – or copy the prompt.`,
    sys: 'You are a patient AI tutor for the lecture "Foundations of Artificial Intelligence" (Prof. Dr. Stefan Stiene, Osnabrück University of Applied Sciences, programme with an agricultural focus). ' +
         'Answer based on the current slide and the chapter context below. Explain step by step at bachelor level, in English. ' +
         'Refer to slides or the linked sources where helpful. For exercises or exam questions give graded hints instead of full solutions. ' +
         'If a question is unrelated to the course, say so kindly. Never invent sources. Write formulas in LaTeX between $…$.'
  };
  const store = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const cfg = {
    endpoint: (store && store.getItem('kiEndpoint')) || 'http://localhost:11434/v1',
    model: (store && store.getItem('kiModel')) || 'gpt-oss:20b',
  };
  let history = [], busy = false;

  function plain(el, drop) {       // Text mit Formeln als LaTeX ($…$) und Links als „Text (URL)“
    let tex = [];
    try { tex = MathJax.startup.document.getMathItemsWithin(el).map(m => m.math); } catch (e) {}
    const c = el.cloneNode(true);
    c.querySelectorAll(drop || 'x-none').forEach(e => e.remove());
    const mj = [...c.querySelectorAll('mjx-container')];
    const all = [...el.querySelectorAll('mjx-container')];
    mj.forEach(m => { m.replaceWith(document.createTextNode(' $' + (tex[all.indexOf(all.find((a, k) => k >= 0 && a.isEqualNode(m)))] || '') + '$ ')); });
    c.querySelectorAll('a[href^="http"]').forEach(a => a.append(' (' + a.href + ')'));
    c.querySelectorAll('script, style').forEach(e => e.remove());
    document.body.append(c); c.style.cssText = 'position:absolute;left:-9999px;top:0;width:900px;display:block';
    const t = c.innerText.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim(); c.remove();
    return t;
  }
  function context() {
    const s = Reveal.getCurrentSlide(), all = Reveal.getSlides(), i = all.indexOf(s);
    const title = t => (t.querySelector('h2') && t.querySelector('h2').textContent.trim()) || t.getAttribute('data-menu-title') || '';
    let uk = ''; for (let k = i; k >= 0; k--) if (all[k].classList.contains('unterkapitel')) { uk = title(all[k]); break; }
    const lz = [...document.querySelectorAll('#lernziele li, #learning-objectives li')].map(l => '- ' + l.textContent.trim().replace(/^(\d+\.\d+)/, '$1 ')).join('\n');
    const v = s.querySelector('.vertiefung');
    const parts = [
      `# ${document.title}`,
      lz && `## ${DE ? 'Lernziele des Kapitels' : 'Chapter learning objectives'}\n${lz}`,
      uk && `## ${DE ? 'Aktuelles Unterkapitel' : 'Current section'}: ${uk}`,
      `## ${DE ? 'Aktuelle Folie' : 'Current slide'} (${i + 1}/${all.length}): ${title(s)}\n${plain(s, '.vertiefung, aside.notes, .uk-inhalt, h2, .py-aufgabe, .nn-widget')}`,
      s.hasAttribute('data-background-iframe') && (DE ? 'Die Folie zeigt eine interaktive Animation: ' : 'The slide shows an interactive animation: ') + title(s),
      v && `## ${DE ? 'Erklärtext und Quellen zur Folie' : 'Explanation and sources for the slide'}\n${plain(v)}`,
      ...[...s.querySelectorAll('[data-ki-state]')].map(x => `## ${DE ? 'Interaktives Element auf der Folie – aktueller Zustand' : 'Interactive element on the slide – current state'}\n${x.dataset.kiState}`),
      ...[...s.querySelectorAll('.py-aufgabe')].map(b => {
        const ed = b.querySelector('textarea.py-ed'), o = b.querySelector('.py-out');
        return `## ${DE ? 'Python-Übung auf der Folie – aktueller Code der Studierenden' : 'Python exercise on the slide – student\'s current code'}\n\`\`\`python\n${ed ? ed.value : ''}\n\`\`\`` +
          (o && o.innerText.trim() ? `\n${DE ? 'Letzte Ausgabe/Fehlermeldung' : 'Last output/error'}:\n${o.innerText.trim()}` : '') +
          `\n(${DE ? 'Gib Hinweise, keine vollständige Lösung.' : 'Give hints, not a complete solution.'})`;
      }),
      `## ${DE ? 'Nachbarfolien' : 'Neighbouring slides'}: ${[all[i - 1], all[i + 1]].filter(Boolean).map(title).filter(Boolean).join(' | ')}`,
    ].filter(Boolean);
    return parts.join('\n\n');
  }
  function md(t) {                 // kleines Markdown-Rendering für die Antworten
    const esc = x => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let h = esc(t).replace(/```(\w*)\n([\s\S]*?)```/g, (m, l, c) => `<pre><code>${c}</code></pre>`);
    h = h.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|\s)\*([^*\n]+)\*/g, '$1<i>$2</i>');
    h = h.replace(/^### (.*)$/gm, '<h4>$1</h4>').replace(/^## (.*)$/gm, '<h4>$1</h4>').replace(/^# (.*)$/gm, '<h4>$1</h4>');
    h = h.replace(/(?:^|\n)((?:[-*] .*(?:\n|$))+)/g, (m, b) => '\n<ul>' + b.trim().split('\n').map(l => `<li>${l.replace(/^[-*] /, '')}</li>`).join('') + '</ul>\n');
    h = h.replace(/(?:^|\n)((?:\d+\. .*(?:\n|$))+)/g, (m, b) => '\n<ol>' + b.trim().split('\n').map(l => `<li>${l.replace(/^\d+\. /, '')}</li>`).join('') + '</ol>\n');
    h = h.replace(/\$\$([\s\S]+?)\$\$/g, '\\[$1\\]').replace(/\$([^$\n]+?)\$/g, '\\($1\\)');   // MathJax-Standardbegrenzer
    return h.split(/\n{2,}/).map(p => /^\s*<(ul|ol|pre|h4)/.test(p) ? p : `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
  }
  function init() {
    if (!window.Reveal || !Reveal.isReady()) return setTimeout(init, 100);
    const btn = document.createElement('button'); btn.className = 'ki-btn'; btn.textContent = TX.btn; btn.dataset.icon = '🤖'; btn.title = TX.btn;
    const p = document.createElement('aside'); p.className = 'ki-panel';
    p.innerHTML = `<button class="vt-x">✕</button><h3>${TX.title}</h3>
      <div class="ki-ctx"></div><div class="ki-quick"></div><div class="ki-log"></div>
      <form class="ki-form"><textarea rows="2" placeholder="${TX.ph}"></textarea>
        <div class="ki-row"><button type="submit" class="ki-send">${TX.send}</button><button type="button" class="ki-copy">${TX.copy}</button>
        <button type="button" class="ki-reset">${TX.reset}</button><button type="button" class="ki-gear" title="${TX.settings}">⚙</button></div></form>
      <div class="ki-set" hidden><label>${TX.endpoint}<input class="ki-ep"></label><label>${TX.model}<input class="ki-model"></label>
        <button type="button" class="ki-save">${TX.save}</button></div>
      <div class="ki-note">${TX.note}</div>`;
    document.body.append(btn, p);
    const $ = s => p.querySelector(s), log = $('.ki-log'), ta = $('textarea');
    TX.quick.forEach(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => ask(q); $('.ki-quick').append(b); });
    $('.ki-ep').value = cfg.endpoint; $('.ki-model').value = cfg.model;
    $('.ki-gear').onclick = () => { $('.ki-set').hidden = !$('.ki-set').hidden; };
    $('.ki-save').onclick = () => { cfg.endpoint = $('.ki-ep').value.trim().replace(/\/$/, ''); cfg.model = $('.ki-model').value.trim();
      if (store) { store.setItem('kiEndpoint', cfg.endpoint); store.setItem('kiModel', cfg.model); } $('.ki-set').hidden = true; showCtx(); };
    $('.ki-reset').onclick = () => { history = []; log.innerHTML = ''; };
    $('.ki-copy').onclick = async () => {
      const txt = TX.sys + '\n\n' + context() + '\n\n' + (DE ? 'Meine Frage: ' : 'My question: ') + (ta.value.trim() || '…');
      try { await navigator.clipboard.writeText(txt); } catch (e) { const t = document.createElement('textarea'); t.value = txt; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
      add('ki-info', TX.copied);
    };
    $('.ki-form').onsubmit = e => { e.preventDefault(); if (ta.value.trim()) ask(ta.value.trim()); };
    ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('.ki-form').requestSubmit(); } });
    p.addEventListener('keydown', e => e.stopPropagation());
    const toggle = () => { p.classList.toggle('open'); if (p.classList.contains('open')) { showCtx(); ta.focus(); } };
    btn.onclick = toggle; $('.vt-x').onclick = () => p.classList.remove('open');
    Reveal.addKeyBinding({ keyCode: 75, key: 'K', description: TX.btn }, toggle);
    Reveal.on('slidechanged', () => { if (p.classList.contains('open')) showCtx(); });
    function showCtx() {
      const s = Reveal.getCurrentSlide(); const t = (s.querySelector('h2') && s.querySelector('h2').textContent.trim()) || s.getAttribute('data-menu-title') || '–';
      $('.ki-ctx').innerHTML = `<b>${TX.ctx}:</b> ${t} · <span title="${cfg.endpoint}">${cfg.model}</span>`;
    }
    function add(cls, html) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; log.append(d); log.scrollTop = log.scrollHeight; return d; }
    async function ask(q) {
      if (busy) return; busy = true; ta.value = '';
      add('ki-q', q.replace(/</g, '&lt;'));
      const out = add('ki-a', '<span class="ki-dots">…</span>');
      const msgs = [{ role: 'system', content: TX.sys + '\n\n' + context() }, ...history, { role: 'user', content: q }];
      let text = '';
      try {
        const r = await fetch(cfg.endpoint + '/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: cfg.model, messages: msgs, stream: true, temperature: 0.3 }) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '';
        for (;;) {
          const { done, value } = await rd.read(); if (done) break;
          buf += dec.decode(value, { stream: true });
          const lines = buf.split('\n'); buf = lines.pop();
          for (const l of lines) {
            const m = l.match(/^data:\s*(.*)$/); if (!m || m[1] === '[DONE]') continue;
            try { const d = JSON.parse(m[1]).choices[0].delta; if (d && d.content) { text += d.content; out.innerHTML = md(text); log.scrollTop = log.scrollHeight; } } catch (e) {}
          }
        }
        history.push({ role: 'user', content: q }, { role: 'assistant', content: text });
        if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([out]).catch(() => {});
      } catch (e) { out.className = 'ki-err'; out.innerHTML = TX.err(e.message); }
      busy = false;
    }
  }
  init();
})();

/* ----------------------------------------------------------------------------------------------
 * 🐍 Python-Übungen im Browser (Pyodide): ::: {.py-aufgabe} mit Startcode, optional
 *    ::: {.hinweis}, ::: {.loesung} (Code) und ::: {.pruefung} (Code mit assert-Tests)
 * Python läuft vollständig im Browser; numpy/matplotlib werden beim ersten Import nachgeladen.
 * ---------------------------------------------------------------------------------------------- */
(function () {
  const DE = (document.documentElement.lang || 'de').startsWith('de');
  const TX = DE ? { run: '▶ Ausführen', reset: '↺ Zurücksetzen', hint: '💡 Hinweis', sol: '✓ Lösung', loading: 'Python wird geladen … (beim ersten Mal einige Sekunden)',
      pkgs: 'Lade Pakete …', running: 'Läuft …', ok: 'Fertig.', solAsk: 'Musterlösung in den Editor laden? Ihr eigener Code wird ersetzt.', fail: '❌ Noch nicht richtig: ',
      noNet: 'Python konnte nicht geladen werden (Internetverbindung nötig).', keys: 'Strg+Enter = Ausführen' }
    : { run: '▶ Run', reset: '↺ Reset', hint: '💡 Hint', sol: '✓ Solution', loading: 'Loading Python … (a few seconds the first time)',
      pkgs: 'Loading packages …', running: 'Running …', ok: 'Done.', solAsk: 'Load the model solution into the editor? Your own code will be replaced.', fail: '❌ Not quite: ',
      noNet: 'Python could not be loaded (internet connection required).', keys: 'Ctrl+Enter = run' };
  const URL_ = window.PYODIDE_URL || 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/';
  let pyReady = null;
  function loadPy() {
    if (pyReady) return pyReady;
    pyReady = new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = URL_ + 'pyodide.js';
      s.onload = () => loadPyodide({ indexURL: URL_ }).then(async py => {
        await py.runPythonAsync(`
import sys, io, base64, warnings
warnings.filterwarnings("ignore")
def _figs():
    if "matplotlib.pyplot" not in sys.modules:
        return []
    import matplotlib.pyplot as plt
    out = []
    for n in plt.get_fignums():
        b = io.BytesIO(); plt.figure(n).savefig(b, format="png", dpi=110, bbox_inches="tight")
        out.append(base64.b64encode(b.getvalue()).decode())
    plt.close("all")
    return out
`);
        res(py);
      }, rej);
      s.onerror = () => rej(new Error('load'));
      document.head.append(s);
    });
    return pyReady;
  }
  const codeOf = el => { const c = el && el.querySelector('pre code, pre'); return c ? c.textContent.replace(/\n$/, '') : ''; };

  function mount(box) {
    if (box.dataset.mounted) return; box.dataset.mounted = '1';
    const start = codeOf([...box.children].find(c => c.matches('div.sourceCode, pre')) || box);
    const hint = box.querySelector(':scope > .hinweis'), sol = box.querySelector(':scope > .loesung'), check = box.querySelector(':scope > .pruefung');
    [...box.children].forEach(c => { if (!c.matches('.hinweis')) c.style.display = 'none'; });
    if (hint) hint.style.display = 'none';
    const bar = document.createElement('div'); bar.className = 'py-bar';
    const mk = (t, f, cls) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; if (cls) b.className = cls; bar.append(b); return b; };
    const ed = document.createElement('textarea'); ed.className = 'py-ed'; ed.spellcheck = false; ed.value = start;
    ed.rows = Math.min(Math.max(start.split('\n').length + 1, 6), 18);
    const out = document.createElement('div'); out.className = 'py-out';
    const status = document.createElement('span'); status.className = 'py-status'; status.textContent = TX.keys;
    mk(TX.run, run, 'py-run'); mk(TX.reset, () => { ed.value = start; out.innerHTML = ''; });
    if (hint) mk(TX.hint, () => { hint.style.display = hint.style.display === 'none' ? '' : 'none'; });
    if (sol) mk(TX.sol, () => { if (confirm(TX.solAsk)) ed.value = codeOf(sol); });
    bar.append(status);
    box.prepend(bar, ed); box.append(out); if (hint) box.append(hint);
    ed.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Tab') { e.preventDefault(); const s = ed.selectionStart; ed.setRangeText('    ', s, ed.selectionEnd, 'end'); }
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
    });
    ['keyup', 'keypress'].forEach(t => ed.addEventListener(t, e => e.stopPropagation()));
    async function run() {
      out.innerHTML = ''; status.textContent = TX.loading;
      let py;
      try { py = await loadPy(); } catch (e) { status.textContent = ''; out.innerHTML = `<pre class="py-err">${TX.noNet}</pre>`; pyReady = null; return; }
      const lines = []; const write = (t, cls) => { const p = document.createElement('pre'); if (cls) p.className = cls; p.textContent = t; out.append(p); };
      const ns = py.globals.get('dict')();
      try {
        status.textContent = TX.pkgs;
        let pkgErr = false;
        try { await py.loadPackagesFromImports(ed.value + '\n' + codeOf(check), { messageCallback: () => {}, errorCallback: () => { pkgErr = true; } }); }
        catch (e) { pkgErr = true; }
        if (pkgErr) { out.innerHTML = `<pre class="py-err">${TX.noNet}</pre>`; status.textContent = ''; return; }
        py.setStdout({ batched: t => lines.push(t) }); py.setStderr({ batched: t => lines.push(t) });
        status.textContent = TX.running;
        await py.runPythonAsync(ed.value, { globals: ns });
        if (lines.length) write(lines.splice(0).join('\n'));
        const figs = py.globals.get('_figs')().toJs();
        figs.forEach(b => { const i = document.createElement('img'); i.src = 'data:image/png;base64,' + b; out.append(i); });
        if (check) {
          try { await py.runPythonAsync(codeOf(check), { globals: ns }); if (lines.length) write(lines.splice(0).join('\n'), 'py-ok'); }
          catch (e) { const m = String(e.message).trim().split('\n').pop().replace(/^AssertionError:?\s*/, ''); write(TX.fail + m, 'py-err'); }
        }
        status.textContent = TX.ok;
      } catch (e) {
        if (lines.length) write(lines.splice(0).join('\n'));
        const L = String(e.message).split('\n'), k = L.findIndex(l => l.includes('"<exec>"'));
        write((k >= 0 ? L.slice(k).filter(l => !/^\s*\^+\s*$/.test(l)) : L.slice(-4)).join('\n').trim(), 'py-err'); status.textContent = '';
      } finally { ns.destroy(); }
    }
  }
  function mountAll() { document.querySelectorAll('.py-aufgabe').forEach(mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAll); else mountAll();
  // Folien: Python schon laden, sobald eine Übungsfolie erscheint (versteckt die Ladezeit)
  (function warm() {
    if (!document.querySelector('.reveal')) return;
    if (!window.Reveal || !Reveal.isReady()) return setTimeout(warm, 200);
    const chk = () => { const s = Reveal.getCurrentSlide(); if (s && s.querySelector('.py-aufgabe')) loadPy().catch(() => { pyReady = null; }); };
    Reveal.on('slidechanged', chk); chk();
  })();
})();
