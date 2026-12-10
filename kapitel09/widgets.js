/* Interaktive Bausteine für die Vorlesungsfolien – reines JavaScript, läuft offline und auf GitHub Pages.
 * Verwendung im Markdown:   ::: {.nn-widget data-widget="aktivierung"}
 *                           :::
 * Eingebaut: aktivierung, perceptron, optimierer, nnlab (nnlab_mini.js), lernkarten und selbsttest (Daten in lernen.js). Weitere Widgets melden sich in ihrer eigenen Datei an:
 *   (window.NN_WIDGETS = window.NN_WIDGETS || {}).meinwidget = root => { … };
 * Kursangaben (Titel, Repository, Tutor-Persona) stehen in ../kurs.js – diese Datei ist in allen Vorlesungen identisch.
 */
(function () {
  if (window.KI_KURSMODUS) return;   // Startseite: nur der KI-Tutor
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

  // ---------- Lernkarten und Selbsttest – Daten je Kapitel in lernen.js (window.LERNEN), DE/EN in einem Eintrag ----------
  // Karte: { folie: [idDE, idEN], f: [de, en], a: [de, en] } · Frage: { folie, f, o: [[de, en], …], r: Index der richtigen Option, e: [de, en] }
  const LX = LANG === 'de' ? 0 : 1;
  const LT = LANG === 'de' ? {
    zeigen: 'Antwort zeigen', gewusst: '✓ gewusst', nochmal: '✗ nochmal', folie: '📖 zur Folie', ki: '🤖 KI fragen', karte: 'Karte', fach: 'Fach',
    regel: 'gewusst → ein Fach weiter · nicht gewusst → zurück in Fach 1', fertig: 'Alle Karten liegen in Fach 3 – sehr gut!', neu: 'von vorn ↺',
    frage: 'Frage', weiter: 'weiter ▶', zurueck: '◀ zurück', auswertung: 'Auswertung ▶', richtig: 'Richtig.', falsch: 'Nicht ganz.', von: 'von', richtigAnz: 'richtig',
    ergebnis: n => `Ergebnis: ${n}`, nachlesen: 'Diese Folien sollten Sie sich noch einmal ansehen:', alleRichtig: 'Alle Fragen richtig beantwortet – sehr gut!',
    offen: 'noch nicht beantwortet', keine: 'Für dieses Kapitel gibt es noch keine Lernkarten oder Fragen (lernen.js).', kopiert: 'Frage für die KI in die Zwischenablage kopiert.',
    kiKarte: (f, a) => `Ich lerne mit einer Lernkarte. Frage: „${f}“ Antwort laut Folien: „${a}“ Erkläre mir das bitte genauer, mit einem Beispiel aus der Landwirtschaft.`,
    kiHinweis: (f, o) => `Gib mir einen Hinweis zu dieser Selbsttest-Frage, ohne die Lösung zu verraten: „${f}“ Antwortmöglichkeiten: ${o}`,
    kiFrage: (f, o, w) => `Im Selbsttest lautet eine Frage: „${f}“ Richtig ist „${o}“. ${w ? `Ich hatte „${w}“ gewählt. ` : ''}Erkläre mir bitte, warum.`,
  } : {
    zeigen: 'Show answer', gewusst: '✓ knew it', nochmal: '✗ again', folie: '📖 to the slide', ki: '🤖 Ask AI', karte: 'Card', fach: 'Box',
    regel: 'knew it → one box up · did not → back to box 1', fertig: 'All cards are in box 3 – well done!', neu: 'start over ↺',
    frage: 'Question', weiter: 'next ▶', zurueck: '◀ back', auswertung: 'Results ▶', richtig: 'Correct.', falsch: 'Not quite.', von: 'of', richtigAnz: 'correct',
    ergebnis: n => `Result: ${n}`, nachlesen: 'You should look at these slides again:', alleRichtig: 'All questions answered correctly – well done!',
    offen: 'not answered yet', keine: 'There are no flashcards or questions for this chapter yet (lernen.js).', kopiert: 'Question for the AI copied to the clipboard.',
    kiKarte: (f, a) => `I am studying with a flashcard. Question: “${f}” Answer according to the slides: “${a}” Please explain this in more detail, with an example from agriculture.`,
    kiHinweis: (f, o) => `Give me a hint for this self-test question without revealing the answer: “${f}” Options: ${o}`,
    kiFrage: (f, o, w) => `A self-test question reads: “${f}” The correct answer is “${o}”. ${w ? `I had chosen “${w}”. ` : ''}Please explain why.`,
  };
  const plain = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); };
  const setzen = r => { if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([r]).catch(() => {}); };
  const knopf = (t, f, cls) => { const b = el('button', { type: 'button', class: cls || '' }, [t]); b.onclick = e => { e.stopPropagation(); f(); }; return b; };
  function zurFolie(id) {                       // Folien: zur Folie springen · Lernskript: zum Abschnitt scrollen
    if (window.Reveal && document.querySelector('.reveal .slides')) {
      const s = Reveal.getSlides().find(x => x.id === id); if (s) Reveal.slide(Reveal.getIndices(s).h);
    } else { const t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth' }); }
  }
  function kiFragen(q, root) {
    if (window.KI_TUTOR_FRAGE) return window.KI_TUTOR_FRAGE(q);
    try { navigator.clipboard.writeText(q); const n = root.querySelector('.lk-meldung'); if (n) n.textContent = LT.kopiert; } catch (e) { }
  }

  function lernkarten(root) {
    const K = (window.LERNEN && window.LERNEN.karten) || [];
    if (!K.length) { root.textContent = LT.keine; return; }
    const stand = el('input', { type: 'hidden', value: '1'.repeat(K.length) });       // je Karte das Fach 1–3 (für die Lernsession)
    const info = el('div', { class: 'lk-info' }), karte = el('div', { class: 'lk-karte', tabindex: '0' }),
      leiste = el('div', { class: 'lk-knoepfe' }), meldung = el('div', { class: 'lk-meldung' });
    root.append(info, karte, leiste, meldung, stand);
    root.addEventListener('keydown', e => {
      e.stopPropagation();
      if ((e.key === ' ' || e.key === 'Enter') && !offen && cur >= 0 && e.target === karte) { e.preventDefault(); offen = true; zeige(); }
    });
    let cur = -1, offen = false, zug = 0; const zuletzt = K.map(() => -1);
    const faecher = () => stand.value.padEnd(K.length, '1').slice(0, K.length).split('').map(c => Math.min(3, Math.max(1, Number(c) || 1)));
    function waehle() {
      const f = faecher(), kand = K.map((_, i) => i).filter(i => f[i] < 3);
      if (!kand.length) return -1;
      const nach = a => a.sort((x, y) => f[x] - f[y] || zuletzt[x] - zuletzt[y]);
      const ohne = kand.filter(i => i !== cur), pool = ohne.length ? ohne : kand;
      const f2 = pool.filter(i => f[i] === 2);                // jede dritte Karte aus Fach 2, damit es nicht vergessen wird
      return (zug % 3 === 2 && f2.length ? nach(f2) : nach(pool))[0];
    }
    function zeige() {
      const f = faecher(), n = [1, 2, 3].map(x => f.filter(y => y === x).length);
      info.innerHTML = [1, 2, 3].map(x => `<span class="lk-fach f${x}">${LT.fach} ${x}: <b>${n[x - 1]}</b></span>`).join('') + `<span class="lk-regel">${LT.regel}</span>`;
      karte.innerHTML = ''; leiste.innerHTML = ''; meldung.textContent = '';
      if (cur < 0) {
        karte.append(el('div', { class: 'lk-f' }, [LT.fertig]));
        leiste.append(knopf(LT.neu, () => { stand.value = '1'.repeat(K.length); zuletzt.fill(-1); cur = waehle(); offen = false; los(); }));
        root.setAttribute('data-ki-state', LT.fertig); return;
      }
      const k = K[cur], fq = el('div', { class: 'lk-f' }); fq.innerHTML = k.f[LX];
      karte.append(el('div', { class: 'lk-nr' }, [`${LT.karte} ${cur + 1} / ${K.length} · ${LT.fach} ${f[cur]}`]), fq);
      if (offen) {
        const a = el('div', { class: 'lk-a' }); a.innerHTML = k.a[LX]; karte.append(a);
        leiste.append(knopf(LT.nochmal, () => bewerte(false), 'lk-nein'), knopf(LT.gewusst, () => bewerte(true), 'lk-ja'));
      } else leiste.append(knopf(LT.zeigen, () => { offen = true; zeige(); }, 'lk-zeigen'));
      leiste.append(el('span', { class: 'lk-sep' }), knopf(LT.folie, () => zurFolie(k.folie[LX])),
        knopf(LT.ki, () => kiFragen(LT.kiKarte(plain(k.f[LX]), plain(k.a[LX])), root)));
      root.setAttribute('data-ki-state', `${LT.karte} ${cur + 1}: ${plain(k.f[LX])}` + (offen ? ` → ${plain(k.a[LX])}` : '') + ` (${n.map((x, i) => `${LT.fach} ${i + 1}: ${x}`).join(', ')})`);
      setzen(karte);
    }
    function los() { stand.dispatchEvent(new Event('input', { bubbles: true })); }
    function bewerte(ok) {
      const f = faecher(); f[cur] = ok ? Math.min(3, f[cur] + 1) : 1;
      stand.value = f.join(''); zuletzt[cur] = zug++; offen = false; cur = waehle(); los();
    }
    karte.onclick = () => { if (!offen && cur >= 0) { offen = true; zeige(); } };
    stand.addEventListener('input', () => { if (cur < 0 || faecher()[cur] === 3) { cur = waehle(); offen = false; } zeige(); });   // auch beim Laden einer Lernsession
    cur = waehle(); zeige();
  }

  function selbsttest(root) {
    const Q = (window.LERNEN && window.LERNEN.fragen) || [];
    if (!Q.length) { root.textContent = LT.keine; return; }
    const stand = el('input', { type: 'hidden', value: '-'.repeat(Q.length) });       // je Frage die gewählte Option (0–9) oder '-'
    const kopf = el('div', { class: 'st-kopf' }), body = el('div', { class: 'st-body' }), leiste = el('div', { class: 'lk-knoepfe' }), meldung = el('div', { class: 'lk-meldung' });
    root.append(kopf, body, leiste, meldung, stand);
    root.addEventListener('keydown', e => e.stopPropagation());
    let cur = 0;
    const antw = () => stand.value.padEnd(Q.length, '-').slice(0, Q.length).split('').map(c => (c === '-' ? -1 : Number(c)));
    const los = () => stand.dispatchEvent(new Event('input', { bubbles: true }));
    function zeige() {
      const A = antw(), beantw = A.filter(x => x >= 0).length, ok = A.filter((x, i) => x === Q[i].r).length;
      kopf.innerHTML = ''; body.innerHTML = ''; leiste.innerHTML = ''; meldung.textContent = '';
      Q.forEach((q, i) => {
        const d = knopf(String(i + 1), () => { cur = i; zeige(); }, 'st-punkt' + (i === cur ? ' akt' : '') + (A[i] < 0 ? '' : A[i] === q.r ? ' ok' : ' nok'));
        d.title = `${LT.frage} ${i + 1}`; kopf.append(d);
      });
      kopf.append(el('span', { class: 'lk-info' }, [`${ok} ${LT.von} ${beantw} ${LT.richtigAnz}`]));
      if (cur >= Q.length) {                                   // Auswertung
        const erg = el('div', { class: 'st-erg' });
        erg.innerHTML = `<div class="lk-f">${LT.ergebnis(`${ok} ${LT.von} ${Q.length} ${LT.richtigAnz}`)}</div>`;
        const falsch = Q.map((q, i) => i).filter(i => A[i] !== Q[i].r);
        if (!falsch.length) erg.append(el('p', {}, [LT.alleRichtig]));
        else {
          erg.append(el('p', {}, [LT.nachlesen])); const ul = el('ul');
          falsch.forEach(i => { const a = el('a', { href: '#' }); a.innerHTML = `${LT.frage} ${i + 1}: ${Q[i].f[LX]}`; a.onclick = e => { e.preventDefault(); zurFolie(Q[i].folie[LX]); };
            ul.append(el('li', {}, [a, A[i] < 0 ? ` (${LT.offen})` : ''])); });
          erg.append(ul);
        }
        body.append(erg);
        leiste.append(knopf(LT.zurueck, () => { cur = Q.length - 1; zeige(); }), knopf(LT.neu, () => { stand.value = '-'.repeat(Q.length); cur = 0; los(); }));
        root.setAttribute('data-ki-state', `${LT.ergebnis(`${ok} ${LT.von} ${Q.length}`)}`); setzen(body); return;
      }
      const q = Q[cur], a = A[cur], ft = el('div', { class: 'st-f' });
      ft.innerHTML = `<span class="lk-nr">${LT.frage} ${cur + 1} / ${Q.length}</span><br>${q.f[LX]}`; body.append(ft);
      const opts = el('div', { class: 'st-opts' });
      q.o.forEach((o, j) => {
        const b = knopf('', () => { const v = antw(); v[cur] = j; stand.value = v.map(x => (x < 0 ? '-' : x)).join(''); los(); },
          'st-o' + (a < 0 ? '' : j === q.r ? ' ok' : j === a ? ' nok' : ' aus'));
        b.innerHTML = `<b>${'ABCDEFGH'[j]}</b> ${o[LX]}`; if (a >= 0) b.disabled = true; opts.append(b);
      });
      body.append(opts);
      if (a >= 0) { const e = el('div', { class: 'st-e' + (a === q.r ? '' : ' nok') }); e.innerHTML = `<b>${a === q.r ? LT.richtig : LT.falsch}</b> ${q.e[LX]}`; body.append(e); }
      leiste.append(knopf(LT.zurueck, () => { cur = Math.max(0, cur - 1); zeige(); }), knopf(cur === Q.length - 1 ? LT.auswertung : LT.weiter, () => { cur++; zeige(); }),
        el('span', { class: 'lk-sep' }), knopf(LT.folie, () => zurFolie(q.folie[LX])),
        knopf(LT.ki, () => kiFragen(a < 0 ? LT.kiHinweis(plain(q.f[LX]), q.o.map((o, j) => `${'ABCDEFGH'[j]}) ${plain(o[LX])}`).join(' · '))
          : LT.kiFrage(plain(q.f[LX]), plain(q.o[q.r][LX]), a !== q.r ? plain(q.o[a][LX]) : ''), root)));
      root.setAttribute('data-ki-state', `${LT.frage} ${cur + 1}: ${plain(q.f[LX])} – ` + (a < 0 ? LT.offen : `${'ABCDEFGH'[a]} (${a === q.r ? LT.richtig : LT.falsch})`) + ` · ${ok} ${LT.von} ${beantw} ${LT.richtigAnz}`);
      setzen(body);
    }
    stand.addEventListener('input', zeige);                   // auch beim Laden einer Lernsession
    zeige();
  }

  const nnlab = r => window.NNLAB_MINI && window.NNLAB_MINI(r);
  const REG = window.NN_WIDGETS = Object.assign({ aktivierung, perceptron, optimierer, nnlab, lernkarten, selbsttest }, window.NN_WIDGETS || {});
  function mount() {
    document.querySelectorAll('.nn-widget[data-widget]').forEach(d => {
      if (d.dataset.mounted) return; d.dataset.mounted = '1';
      const f = REG[d.dataset.widget]; if (f) f(d);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  window.addEventListener('load', mount);   // Widgets, deren Datei erst nach widgets.js geladen wird
})();

/* Unterkapitel ohne vertikale Folien:
 * - jede Folie mit Klasse .unterkapitel beginnt ein Unterkapitel
 * - dort wird automatisch eine Inhaltsliste der folgenden Folien eingefügt
 * - oben links zeigt eine Plakette "7.3 Beispiel · 2/5" (Klick = zurück zum Unterkapitel-Anfang)
 */
(function () {
  if (window.KI_KURSMODUS) return;   // Startseite: nur der KI-Tutor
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
      if (g.items.length > 8) ul.style.cssText = 'column-count: 2; column-gap: 2.5em;';   // lange Unterkapitel: zweispaltig, damit nichts überläuft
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
  if (window.KI_KURSMODUS) return;   // Startseite: nur der KI-Tutor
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
  if (window.KI_KURSMODUS) return;   // Startseite: nur der KI-Tutor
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
 * 🤖 KI fragen – Tutor-Chat mit Folienkontext.
 *  Weg A (ohne Einrichtung): Prompt mit Folienkontext kopieren und ChatGPT / Claude / Gemini /
 *        GWDG Chat AI im Browser öffnen (funktioniert mit jedem kostenlosen Konto oder Abo).
 *  Weg B (direkt im Panel): Ollama, LM Studio, GWDG SAIA, Google Gemini, Anthropic Claude, OpenAI
 *        oder ein anderer OpenAI-kompatibler Server. Einstellungen und API-Schlüssel werden nur im
 *        Browser (localStorage) gespeichert. Anleitung je Anbieter unter ⚙ im Panel.
 * ---------------------------------------------------------------------------------------------- */
(function () {
  if (!document.querySelector('.reveal') && !window.KI_KURSMODUS) return;
  const DE = (document.documentElement.lang || 'de').startsWith('de');
  const KCFG = window.KURS || {}, KT = f => { const o = KCFG[f] || {}; return (DE ? o.de : o.en) || o.de || ''; };
  const A = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t || u.replace(/^https?:\/\//, '').replace(/\/$/, '')}</a>`;
  const TX = DE ? {
    btn: '🤖 KI fragen', title: 'KI-Tutor', ctx: 'Kontext', ph: 'Frage zu dieser Folie … oder: „Zeig mir die Folie zu …“', send: 'Fragen', reset: 'Neues Gespräch',
    copied: 'Prompt mit Folienkontext kopiert ✓ – im neuen Tab mit <b>Strg+V</b> (Mac: <b>⌘+V</b>) einfügen und absenden.',
    copiedOnly: 'Prompt mit Folienkontext kopiert ✓ – in ein KI-Werkzeug Ihrer Wahl einfügen.',
    web: 'Ohne Einrichtung – Prompt kopieren & öffnen in:', webOnly: '📋 nur kopieren',
    settings: 'Verbindung einrichten', conn: 'Direktverbindung', none: 'nicht eingerichtet',
    prov: 'Anbieter', endpoint: 'Server-Adresse (Basis-URL)', key: 'API-Schlüssel', model: 'Modell',
    test: '🔌 Verbindung testen & Modelle laden', save: 'Speichern', delKey: 'Schlüssel löschen', back: '← Zurück zum Chat',
    testing: 'Teste Verbindung …', ok: n => `✓ Verbindung steht – ${n} Modell(e) gefunden. Modell auswählen und speichern.`,
    okNoList: '✓ Verbindung steht (Modellliste nicht verfügbar – Modellnamen bitte von Hand eintragen).',
    saved: 'Gespeichert ✓', full: 'Ausführliche Anleitung mit Fehlerhilfe', modelPh: '→ „Verbindung testen“ füllt die Liste',
    keyNote: '🔒 Der Schlüssel wird nur in diesem Browser gespeichert und direkt an den gewählten Anbieter geschickt – nie an die Hochschule oder GitHub. ' +
             'Nicht auf gemeinsam genutzten Rechnern speichern; bei kostenpflichtigen Anbietern ein Ausgabelimit setzen.',
    note: 'KI kann Fehler machen – prüfen Sie Antworten mit der Folie und den verlinkten Quellen.',
    first: 'Noch keine Direktverbindung eingerichtet. <b>Am schnellsten:</b> unten auf <b>ChatGPT</b>, <b>Claude</b>, <b>Gemini</b> oder <b>GWDG Chat AI</b> klicken – der Prompt mit Folienkontext wird kopiert, Sie fügen ihn dort ein. ' +
           '<b>Direkt hier im Panel</b> antworten lassen: über ⚙ einen Anbieter einrichten (z. B. kostenlos mit Ollama oder GWDG).<br>' +
           '<b>Ohne Einrichtung</b> geht schon: „Zeig mir die Folie zu …“ (sucht in allen Kapiteln), „nächste Folie“, „vorige Folie“ – auch per 🎤.',
    quick: ['Erklär mir diese Folie einfacher.', KT('beispiel') || 'Gib mir ein Beispiel aus der Praxis.', 'Stell mir drei Kontrollfragen zu dieser Folie (ohne Lösungen).', 'Wie hängt das mit dem Rest des Kapitels zusammen?'],
    question: 'Meine Frage: ',
    kurs: { ph: `Frage ${KT('artZu') || 'zum Kurs'} … oder: „Zeig mir die Folie zu …“`, ctx: 'Startseite – alle Kapitel', first: `Ich kenne alle Kapitel ${KT('artGen')}. Fragen Sie mich etwas oder lassen Sie sich eine Folie zeigen, z. B. „Zeig mir die Folie ${KT('thema')}“ – auch per 🎤. ` +
        'Antworten direkt hier im Panel gibt es nach Einrichtung über ⚙; zur Folie springen geht auch ohne.', load: '📂 Lernsession laden', noSess: 'Diese Datei ist keine Lernsession.',
      quick: ['Welche Kapitel gibt es und worum geht es darin?', KT('themaWo'), 'Womit sollte ich anfangen?'],
      sys: `Der Nutzer ist auf der Startseite ${KT('artGen')}, nicht auf einer Folie. Hilf beim Orientieren: welche Kapitel und Folien zu einer Frage passen, worum es in den Kapiteln geht, wie man sinnvoll lernt.` },
    micT: 'Spracheingabe (Mikrofon)', ttsT: 'Antworten vorlesen',
    v: { privacy: '🎤 <b>Spracheingabe:</b> Die Erkennung übernimmt Ihr Browser. Chrome und Edge schicken die Aufnahme dafür an Server von Google bzw. Microsoft, Safari ggf. an Apple – nicht an die Hochschule. Wer das nicht möchte, tippt die Frage.',
         ok: 'Verstanden – Mikrofon starten', no: 'Ihr Browser unterstützt keine Spracheingabe (geht in Chrome, Edge und Safari). Tipp: Die Diktierfunktion des Betriebssystems funktioniert im Eingabefeld auch.',
         denied: 'Kein Zugriff auf das Mikrofon – bitte in den Browser-Einstellungen für diese Seite erlauben.', err: 'Spracherkennung fehlgeschlagen: ', listen: '🎤 Ich höre zu …' },
    nav: { none: 'Dazu habe ich keine passende Folie gefunden.', list: 'Passende Folien:', here: 'Gezeigt:', other: 'Diese Folie ist in einem anderen Kapitel:',
           back: '↩ zurück zu Folie', next: 'Nächste Folie', prev: 'Vorige Folie', noIdx: 'Der Folienindex ist nicht verfügbar.' },
    navSys: 'Foliensteuerung: Du kannst die Folien steuern. Bittet der Nutzer darum, eine Folie zu zeigen, zu öffnen oder dorthin zu gehen, antworte mit einem kurzen Satz und schreibe ans Ende genau einen Befehl der Form [[gehe:KK/ID]]. ' +
            'Verweist du in einer Erklärung auf eine andere Folie, kannst du [[folie:KK/ID]] als Link einfügen. Verwende nur Einträge aus der folgenden Liste (Suchtreffer zur Frage; KK = Kapitel). Passt keiner, sag das und erfinde keine ID.',
    e: {
      net: 'Der Server ist nicht erreichbar oder lässt keine Aufrufe aus dem Browser zu (CORS).',
      netLocal: 'Läuft der lokale Server? Ist der Browser-Zugriff erlaubt (Ollama: <code>OLLAMA_ORIGINS=*</code>, LM Studio: „Enable CORS“)? Hat der Browser nach Zugriff auf das lokale Netzwerk gefragt → erlauben.',
      key: 'Schlüssel ungültig oder fehlt (HTTP {s}).', model: 'Adresse oder Modellname stimmt nicht (HTTP {s}). „Verbindung testen“ zeigt die verfügbaren Modelle.',
      rate: 'Zu viele Anfragen oder Guthaben/Kontingent aufgebraucht (HTTP 429). Kurz warten bzw. Guthaben prüfen.',
      other: 'Fehler vom Server (HTTP {s}).', fallback: 'Alternative ohne Einrichtung: die Buttons unten (Prompt kopieren & ChatGPT/Claude/Gemini/GWDG öffnen).', fix: 'Verbindung prüfen ⚙'
    },
    sys: `Du bist ein geduldiger KI-Tutor für die ${KT('art')} „${KT('titel')}“ (Prof. Dr. Stefan Stiene, Hochschule Osnabrück, ${KT('kontext')}). ` +
         `Beantworte Fragen auf Grundlage der aktuellen Folie und des Kapitelkontexts unten. Erkläre anschaulich und schrittweise, auf ${KT('niveau')}, auf Deutsch. ` +
         'Verweise auf Folien bzw. die verlinkten Quellen, wenn es passt. Bei Übungs- oder Prüfungsaufgaben gib gestufte Hinweise statt fertiger Lösungen. ' +
         'Wenn eine Frage nichts mit dem Kursinhalt zu tun hat, sag das freundlich. Erfinde keine Quellen. Formeln in LaTeX zwischen $…$.'
  } : {
    btn: '🤖 Ask AI', title: 'AI tutor', ctx: 'Context', ph: 'Question about this slide … or: “Show me the slide on …”', send: 'Ask', reset: 'New conversation',
    copied: 'Prompt with slide context copied ✓ – paste it in the new tab with <b>Ctrl+V</b> (Mac: <b>⌘+V</b>) and send.',
    copiedOnly: 'Prompt with slide context copied ✓ – paste it into an AI tool of your choice.',
    web: 'No setup – copy prompt & open in:', webOnly: '📋 copy only',
    settings: 'Set up connection', conn: 'Direct connection', none: 'not set up',
    prov: 'Provider', endpoint: 'Server address (base URL)', key: 'API key', model: 'Model',
    test: '🔌 Test connection & load models', save: 'Save', delKey: 'Delete key', back: '← Back to chat',
    testing: 'Testing connection …', ok: n => `✓ Connected – ${n} model(s) found. Choose a model and save.`,
    okNoList: '✓ Connected (no model list available – please enter the model name manually).',
    saved: 'Saved ✓', full: 'Full guide with troubleshooting', modelPh: '→ “Test connection” fills the list',
    keyNote: '🔒 The key is stored only in this browser and sent directly to the selected provider – never to the university or GitHub. ' +
             'Do not store it on shared computers; set a spending limit with paid providers.',
    note: 'AI can make mistakes – check answers against the slide and the linked sources.',
    first: 'No direct connection set up yet. <b>Quickest:</b> click <b>ChatGPT</b>, <b>Claude</b>, <b>Gemini</b> or <b>GWDG Chat AI</b> below – the prompt with slide context is copied and you paste it there. ' +
           '<b>To get answers right here in the panel</b>, set up a provider via ⚙ (e.g. free with Ollama or GWDG).<br>' +
           '<b>Works without setup:</b> “Show me the slide on …” (searches all chapters), “next slide”, “previous slide” – also via 🎤.',
    quick: ['Explain this slide in simpler terms.', KT('beispiel') || 'Give me a practical example.', 'Ask me three check questions about this slide (no solutions).', 'How does this relate to the rest of the chapter?'],
    question: 'My question: ',
    kurs: { ph: `Question about ${KT('artGen')} … or: “Show me the slide on …”`, ctx: 'home page – all chapters', first: `I know all chapters of ${KT('artGen')}. Ask me anything or let me show you a slide, e.g. “Show me the slide ${KT('thema')}” – also via 🎤. ` +
        'Answers right here in the panel need a connection set up via ⚙; jumping to slides works without.', load: '📂 Load learning session', noSess: 'This file is not a learning session.',
      quick: ['Which chapters are there and what are they about?', KT('themaWo'), 'Where should I start?'],
      sys: `The user is on the home page of ${KT('artGen')}, not on a slide. Help them find their way: which chapters and slides fit a question, what the chapters cover, how to study effectively.` },
    micT: 'Voice input (microphone)', ttsT: 'Read answers aloud',
    v: { privacy: '🎤 <b>Voice input:</b> recognition is done by your browser. Chrome and Edge send the recording to Google or Microsoft servers, Safari possibly to Apple – not to the university. If you prefer not to, just type your question.',
         ok: 'Understood – start microphone', no: 'Your browser does not support voice input (works in Chrome, Edge and Safari). Tip: your operating system\'s dictation also works in the input field.',
         denied: 'No access to the microphone – please allow it for this page in your browser settings.', err: 'Speech recognition failed: ', listen: '🎤 Listening …' },
    nav: { none: 'I could not find a matching slide.', list: 'Matching slides:', here: 'Shown:', other: 'This slide is in another chapter:',
           back: '↩ back to slide', next: 'Next slide', prev: 'Previous slide', noIdx: 'The slide index is not available.' },
    navSys: 'Slide control: you can control the slides. If the user asks to show, open or go to a slide, reply with one short sentence and end with exactly one command of the form [[gehe:KK/ID]]. ' +
            'If you refer to another slide in an explanation, you may insert [[folie:KK/ID]] as a link. Only use entries from the following list (search hits for the question; KK = chapter). If none fits, say so and never invent an ID.',
    e: {
      net: 'The server cannot be reached or does not allow calls from the browser (CORS).',
      netLocal: 'Is the local server running? Is browser access allowed (Ollama: <code>OLLAMA_ORIGINS=*</code>, LM Studio: “Enable CORS”)? If the browser asked for access to the local network → allow it.',
      key: 'Key invalid or missing (HTTP {s}).', model: 'Address or model name is wrong (HTTP {s}). “Test connection” lists the available models.',
      rate: 'Too many requests or credit/quota used up (HTTP 429). Wait a moment or check your credit.',
      other: 'Server error (HTTP {s}).', fallback: 'Alternative without setup: the buttons below (copy prompt & open ChatGPT/Claude/Gemini/GWDG).', fix: 'Check connection ⚙'
    },
    sys: `You are a patient AI tutor for the ${KT('art')} "${KT('titel')}" (Prof. Dr. Stefan Stiene, Osnabrück University of Applied Sciences, ${KT('kontext')}). ` +
         `Answer based on the current slide and the chapter context below. Explain step by step at ${KT('niveau')}, in English. ` +
         'Refer to slides or the linked sources where helpful. For exercises or exam questions give graded hints instead of full solutions. ' +
         'If a question is unrelated to the course, say so kindly. Never invent sources. Write formulas in LaTeX between $…$.'
  };

  /* ---------- Anbieter: Voreinstellungen + Schritt-für-Schritt-Anleitung (DE/EN) ---------- */
  const WEB = [['ChatGPT', 'https://chatgpt.com/'], ['Claude', 'https://claude.ai/new'], ['Gemini', 'https://gemini.google.com/app'], ['GWDG Chat AI', 'https://chat-ai.academiccloud.de/']];
  const SKIP = /embed|tts|audio|realtime|image|imagen|veo|whisper|dall|transcrib|moderation|search|live|aqa|computer|learnlm|guard|vision-only/i;
  const PROV = {
    ollama: { api: 'openai', ep: 'http://localhost:11434/v1', model: 'gpt-oss:20b', key: false, local: true, temp: true,
      name: DE ? 'Ollama – lokal auf dem eigenen Rechner (kostenlos)' : 'Ollama – local on your own computer (free)',
      guide: DE ? `<p>Das Modell läuft auf Ihrem Laptop: kostenlos, offline, keine Daten verlassen den Rechner. Braucht etwas Arbeitsspeicher.</p><ol>
        <li>Ollama installieren: ${A('https://ollama.com/download')} (Windows, macOS, Linux).</li>
        <li>Ein Modell laden – im Terminal bzw. in der Eingabeaufforderung:<br><code>ollama pull gpt-oss:20b</code> (sehr gut, ab ca. 16 GB RAM)<br>
            schwächere Laptops: <code>ollama pull qwen3:4b</code> oder <code>ollama pull llama3.2:3b</code></li>
        <li>Zugriff aus dem Browser erlauben. Dazu Ollama zuerst beenden (Symbol in der Taskleiste/Menüleiste → <i>Quit</i>), dann:<br>
            <b>Windows:</b> Startmenü → „Umgebungsvariablen für dieses Konto bearbeiten“ → Neu: Name <code>OLLAMA_ORIGINS</code>, Wert <code>*</code> → Ollama neu starten.<br>
            <b>macOS:</b> im Terminal <code>launchctl setenv OLLAMA_ORIGINS "*"</code> → Ollama neu starten.<br>
            <b>Linux:</b> <code>OLLAMA_ORIGINS=* ollama serve</code> (oder per <code>systemctl edit ollama</code>: <code>Environment="OLLAMA_ORIGINS=*"</code>).</li>
        <li>Hier auf „Verbindung testen“ klicken, Modell wählen, speichern. Fragt der Browser, ob die Seite auf Geräte im lokalen Netzwerk zugreifen darf → <i>Zulassen</i>.</li></ol>
        <p class="ki-hint">Klappt es nicht? Läuft Ollama (<code>http://localhost:11434</code> im Browser zeigt „Ollama is running“)? Safari blockiert solche Aufrufe teils – dann Chrome, Edge oder Firefox nutzen.</p>`
      : `<p>The model runs on your laptop: free, offline, no data leaves your computer. Needs some RAM.</p><ol>
        <li>Install Ollama: ${A('https://ollama.com/download')} (Windows, macOS, Linux).</li>
        <li>Download a model – in a terminal / command prompt:<br><code>ollama pull gpt-oss:20b</code> (very good, needs about 16 GB RAM)<br>
            smaller laptops: <code>ollama pull qwen3:4b</code> or <code>ollama pull llama3.2:3b</code></li>
        <li>Allow access from the browser. First quit Ollama (tray / menu bar icon → <i>Quit</i>), then:<br>
            <b>Windows:</b> Start menu → “Edit environment variables for your account” → New: name <code>OLLAMA_ORIGINS</code>, value <code>*</code> → restart Ollama.<br>
            <b>macOS:</b> in a terminal <code>launchctl setenv OLLAMA_ORIGINS "*"</code> → restart Ollama.<br>
            <b>Linux:</b> <code>OLLAMA_ORIGINS=* ollama serve</code> (or via <code>systemctl edit ollama</code>: <code>Environment="OLLAMA_ORIGINS=*"</code>).</li>
        <li>Click “Test connection” here, choose a model, save. If the browser asks whether the page may access devices on your local network → <i>Allow</i>.</li></ol>
        <p class="ki-hint">Not working? Is Ollama running (<code>http://localhost:11434</code> in the browser shows “Ollama is running”)? Safari sometimes blocks such calls – use Chrome, Edge or Firefox.</p>` },
    lmstudio: { api: 'openai', ep: 'http://localhost:1234/v1', model: '', key: false, local: true, temp: true,
      name: DE ? 'LM Studio – lokal mit grafischer Oberfläche (kostenlos)' : 'LM Studio – local with a graphical interface (free)',
      guide: DE ? `<p>Wie Ollama, aber komplett per Maus bedienbar.</p><ol>
        <li>LM Studio installieren: ${A('https://lmstudio.ai')}.</li>
        <li>Über die Suche (Lupe) ein Modell herunterladen, z. B. „qwen3 4b“ (kleine Laptops) oder „gpt-oss 20b“.</li>
        <li>Links auf <i>Developer</i> → Server starten (Status <i>Running</i>, Port 1234) und in den Server-Einstellungen <i>Enable CORS</i> einschalten. Modell laden.</li>
        <li>Hier „Verbindung testen“, Modell wählen, speichern.</li></ol>`
      : `<p>Like Ollama, but fully point-and-click.</p><ol>
        <li>Install LM Studio: ${A('https://lmstudio.ai')}.</li>
        <li>Use the search (magnifier) to download a model, e.g. “qwen3 4b” (small laptops) or “gpt-oss 20b”.</li>
        <li>Click <i>Developer</i> on the left → start the server (status <i>Running</i>, port 1234) and switch on <i>Enable CORS</i> in the server settings. Load the model.</li>
        <li>Click “Test connection” here, choose a model, save.</li></ol>` },
    gwdg: { api: 'openai', ep: 'https://chat-ai.academiccloud.de/v1', model: 'meta-llama-3.1-8b-instruct', key: true, temp: true,
      name: DE ? 'GWDG Chat AI / SAIA – für Hochschulen (kostenlos)' : 'GWDG Chat AI / SAIA – for universities (free)',
      guide: DE ? `<p>Kostenloser KI-Dienst von GWDG/KISSKI für Hochschulangehörige; die offenen Modelle laufen in Göttingen, Anfragen werden laut GWDG nicht gespeichert.</p>
        <p><b>Ohne Einrichtung:</b> unten auf „GWDG Chat AI“ klicken und mit dem Hochschul-Account anmelden (Academic Cloud bzw. föderierter Login über Ihre Hochschule). Prompt einfügen – fertig.</p>
        <p><b>Direkt hier im Panel</b> (API-Schlüssel nötig):</p><ol>
        <li>Anleitung der GWDG öffnen: ${A('https://kisski.gwdg.de/services/infrastructure/software/apikeys/', 'KISSKI: API-Schlüssel beantragen')} – dort ist Schritt für Schritt beschrieben, wie Sie mit Ihrem Hochschul-Account (Academic ID / Academic Cloud) einen Schlüssel buchen.</li>
        <li>Den Schlüssel nicht weitergeben. Die internen, offenen Modelle sind im Rahmen der Basis-Kontingente kostenlos.</li>
        <li>Schlüssel hier eintragen, „Verbindung testen“. Gute Modelle: <code>meta-llama-3.1-8b-instruct</code> (schnell), <code>openai-gpt-oss-120b</code> (gründlich), <code>gemma-3-27b-it</code>.</li></ol>
        <p class="ki-hint">Meldet der Test „Server nicht erreichbar“, lässt der Dienst keine direkten Browser-Aufrufe zu – dann den Weg ohne Einrichtung nutzen. Doku: ${A('https://docs.hpc.gwdg.de/services/ai-services/saia/index.html', 'GWDG SAIA')}</p>`
      : `<p>Free AI service by GWDG/KISSKI for members of German universities; the open models run in Göttingen and, according to GWDG, requests are not stored.</p>
        <p><b>No setup:</b> click “GWDG Chat AI” below and log in with your university account (Academic Cloud or federated login via your university). Paste the prompt – done.</p>
        <p><b>Directly in this panel</b> (API key required):</p><ol>
        <li>Open the GWDG guide: ${A('https://kisski.gwdg.de/en/services/infrastructure/software/apikeys/', 'KISSKI: requesting an API key')} – it explains step by step how to book a key with your university account (Academic ID / Academic Cloud).</li>
        <li>Do not share the key. The internal open models are free within the basic quotas.</li>
        <li>Enter the key here, “Test connection”. Good models: <code>meta-llama-3.1-8b-instruct</code> (fast), <code>openai-gpt-oss-120b</code> (thorough), <code>gemma-3-27b-it</code>.</li></ol>
        <p class="ki-hint">If the test reports “server cannot be reached”, the service does not allow direct browser calls – use the no-setup route instead. Docs: ${A('https://docs.hpc.gwdg.de/services/ai-services/saia/index.html', 'GWDG SAIA')}</p>` },
    gemini: { api: 'openai', ep: 'https://generativelanguage.googleapis.com/v1beta/openai', model: '', key: true, prefer: [/^gemini-[\d.]+-flash$/, /flash(?!.*(lite|preview|exp))/, /flash/],
      name: DE ? 'Google Gemini – API-Schlüssel (kostenloser Tarif)' : 'Google Gemini – API key (free tier)',
      guide: DE ? `<p>Ein <b>Gemini-Abo</b> (Google AI Pro) enthält keinen API-Schlüssel – damit einfach unten auf „Gemini“ klicken (Prompt kopieren &amp; öffnen). Für die Direktverbindung:</p><ol>
        <li>${A('https://aistudio.google.com/apikey', 'Google AI Studio → API Keys')} öffnen und mit einem Google-Konto anmelden.</li>
        <li><i>API-Schlüssel erstellen</i> (Create API key). Der kostenlose Tarif reicht für den Kurs (mit Anfragelimits, keine Kreditkarte nötig).</li>
        <li>Schlüssel hier eintragen, „Verbindung testen“ und ein <i>flash</i>-Modell wählen, speichern.</li></ol>
        <p class="ki-hint">Im kostenlosen Tarif darf Google Eingaben zur Verbesserung seiner Produkte verwenden – keine persönlichen Daten eingeben. Modellnamen ändern sich häufig; „Verbindung testen“ zeigt die aktuellen. ${A('https://ai.google.dev/gemini-api/docs/openai', 'Doku')}</p>`
      : `<p>A <b>Gemini subscription</b> (Google AI Pro) does not include an API key – just click “Gemini” below (copy prompt &amp; open). For the direct connection:</p><ol>
        <li>Open ${A('https://aistudio.google.com/apikey', 'Google AI Studio → API Keys')} and sign in with a Google account.</li>
        <li><i>Create API key</i>. The free tier is enough for this course (rate-limited, no credit card needed).</li>
        <li>Enter the key here, “Test connection”, choose a <i>flash</i> model, save.</li></ol>
        <p class="ki-hint">On the free tier Google may use your inputs to improve its products – do not enter personal data. Model names change often; “Test connection” shows the current ones. ${A('https://ai.google.dev/gemini-api/docs/openai', 'Docs')}</p>` },
    claude: { api: 'anthropic', ep: 'https://api.anthropic.com/v1', model: '', key: true, prefer: [/haiku/, /sonnet/],
      name: DE ? 'Anthropic Claude – API-Schlüssel (kostenpflichtig)' : 'Anthropic Claude – API key (paid)',
      guide: DE ? `<p>Ein <b>Claude-Abo</b> (Free, Pro, Max) enthält keinen API-Zugang – damit einfach unten auf „Claude“ klicken (Prompt kopieren &amp; claude.ai öffnen). Für die Direktverbindung:</p><ol>
        <li>${A('https://console.anthropic.com/', 'Claude Console')} öffnen und ein Konto anlegen.</li>
        <li>Unter <i>Billing</i> Guthaben aufladen (Prepaid, ab 5 USD) und unter <i>Limits</i> ein monatliches Ausgabelimit setzen.</li>
        <li><i>API Keys</i> → <i>Create Key</i> → Schlüssel kopieren (wird nur einmal angezeigt).</li>
        <li>Hier eintragen, „Verbindung testen“, Modell wählen: <i>Haiku</i> = schnell und günstig, <i>Sonnet</i> = gründlicher. Speichern.</li></ol>
        <p class="ki-hint">Das Panel sendet automatisch den für Browser-Aufrufe nötigen Header <code>anthropic-dangerous-direct-browser-access</code>. Eine Frage kostet je nach Modell meist deutlich unter einem Cent.</p>`
      : `<p>A <b>Claude subscription</b> (Free, Pro, Max) does not include API access – just click “Claude” below (copy prompt &amp; open claude.ai). For the direct connection:</p><ol>
        <li>Open the ${A('https://console.anthropic.com/', 'Claude Console')} and create an account.</li>
        <li>Under <i>Billing</i> add prepaid credit (from 5 USD) and set a monthly spend limit under <i>Limits</i>.</li>
        <li><i>API Keys</i> → <i>Create Key</i> → copy the key (shown only once).</li>
        <li>Enter it here, “Test connection”, choose a model: <i>Haiku</i> = fast and cheap, <i>Sonnet</i> = more thorough. Save.</li></ol>
        <p class="ki-hint">The panel automatically sends the header <code>anthropic-dangerous-direct-browser-access</code> required for browser calls. A question usually costs well under one cent, depending on the model.</p>` },
    openai: { api: 'openai', ep: 'https://api.openai.com/v1', model: '', key: true, prefer: [/^gpt-[\d.]+-mini$/, /^gpt-[\d.o]+-mini/, /^gpt-/],
      name: DE ? 'OpenAI (ChatGPT-Modelle) – API-Schlüssel (kostenpflichtig)' : 'OpenAI (ChatGPT models) – API key (paid)',
      guide: DE ? `<p><b>ChatGPT Free/Plus</b> enthält keinen API-Zugang – damit einfach unten auf „ChatGPT“ klicken (Prompt kopieren &amp; chatgpt.com öffnen). Für die Direktverbindung:</p><ol>
        <li>${A('https://platform.openai.com/', 'OpenAI Platform')} öffnen und anmelden.</li>
        <li>Unter <i>Settings → Billing</i> Guthaben aufladen (Prepaid) und unter <i>Limits</i> ein Ausgabelimit setzen.</li>
        <li><i>API keys</i> → <i>Create new secret key</i> → Schlüssel kopieren.</li>
        <li>Hier eintragen, „Verbindung testen“, ein <i>mini</i>-Modell wählen (günstig, reicht für Erklärungen), speichern.</li></ol>
        <p class="ki-hint">Lehnt der Server Aufrufe direkt aus dem Browser ab („Server nicht erreichbar“), den Weg ohne Einrichtung nutzen.</p>`
      : `<p><b>ChatGPT Free/Plus</b> does not include API access – just click “ChatGPT” below (copy prompt &amp; open chatgpt.com). For the direct connection:</p><ol>
        <li>Open the ${A('https://platform.openai.com/', 'OpenAI Platform')} and sign in.</li>
        <li>Under <i>Settings → Billing</i> add prepaid credit and set a spending limit under <i>Limits</i>.</li>
        <li><i>API keys</i> → <i>Create new secret key</i> → copy the key.</li>
        <li>Enter it here, “Test connection”, choose a <i>mini</i> model (cheap, good enough for explanations), save.</li></ol>
        <p class="ki-hint">If the server rejects calls made directly from the browser (“server cannot be reached”), use the no-setup route.</p>` },
    custom: { api: 'openai', ep: '', model: '', key: true, temp: true,
      name: DE ? 'Anderer OpenAI-kompatibler Server' : 'Other OpenAI-compatible server',
      guide: DE ? `<p>Für jeden Dienst mit OpenAI-kompatibler Schnittstelle (z. B. ein Hochschulserver, Open WebUI, vLLM, OpenRouter): Basis-URL bis einschließlich <code>/v1</code> eintragen, ggf. API-Schlüssel, dann „Verbindung testen“.</p>`
      : `<p>For any service with an OpenAI-compatible API (e.g. a university server, Open WebUI, vLLM, OpenRouter): enter the base URL including <code>/v1</code>, an API key if needed, then “Test connection”.</p>` },
  };

  /* ---------- Einstellungen (nur im Browser) ---------- */
  const store = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  let saved = {}; try { saved = JSON.parse((store && store.getItem('kiCfg')) || '{}'); } catch (e) {}
  if (!saved.provider && store && store.getItem('kiEndpoint')) {        // alte Einstellungen übernehmen
    saved = { provider: 'custom', per: { custom: { ep: store.getItem('kiEndpoint'), model: store.getItem('kiModel') || '', key: '' } } };
    if (/11434/.test(saved.per.custom.ep)) { saved.provider = 'ollama'; saved.per = { ollama: saved.per.custom }; }
  }
  saved.per = saved.per || {};
  const conf = p => Object.assign({ ep: PROV[p].ep, model: PROV[p].model, key: '' }, saved.per[p] || {});
  const cfg = () => Object.assign({ provider: saved.provider || 'ollama' }, conf(saved.provider || 'ollama'));
  const persist = () => { if (store) store.setItem('kiCfg', JSON.stringify(saved)); };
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
  function kursContext() {
    const K = window.KI_KURS || [], units = {};
    (IDX || []).forEach(e => { if (e.u && /^\d+\.\d+ /.test(e.u)) (units[e.k] = units[e.k] || new Set()).add(e.u); });
    return `# ${KT('titel')} – ${DE ? 'Kursübersicht' : 'course overview'}\n${TX.kurs.sys}\n\n## ${DE ? 'Kapitel' : 'Chapters'}\n` +
      K.map(k => { const nn = String(k.nr).padStart(2, '0');
        return `- ${DE ? 'Kapitel' : 'Chapter'} ${k.nr}: ${DE ? k.de : k.en} (${k.fertig ? (DE ? 'verfügbar' : 'available') : (DE ? 'in Vorbereitung' : 'in preparation')}) – ${DE ? k.tde : k.ten}` +
          (units[nn] ? `\n  ${DE ? 'Unterkapitel' : 'Sections'}: ${[...units[nn]].join('; ')}` : ''); }).join('\n');
  }
  function context() {
    if (KURS) return kursContext();
    const s = Reveal.getCurrentSlide(), all = Reveal.getSlides(), i = all.indexOf(s);
    const title = t => (t.querySelector('h2') && t.querySelector('h2').textContent.trim()) || t.getAttribute('data-menu-title') || '';
    let uk = ''; for (let k = i; k >= 0; k--) if (all[k].classList.contains('unterkapitel')) { uk = title(all[k]); break; }
    const lz = [...document.querySelectorAll('#lernziele li, #learning-objectives li')].map(l => '- ' + l.textContent.trim().replace(/^(\d+\.\d+)/, '$1 ')).join('\n');
    const v = s.querySelector('.vertiefung');
    const parts = [
      `# ${document.title}`,
      lz && `## ${DE ? 'Lernziele des Kapitels' : 'Chapter learning objectives'}\n${lz}`,
      uk && `## ${DE ? 'Aktuelles Unterkapitel' : 'Current section'}: ${uk}`,
      `## ${DE ? 'Aktuelle Folie' : 'Current slide'} (${i + 1}/${all.length}): ${title(s)}\n${plain(s, '.vertiefung, aside.notes, .uk-inhalt, h2, .py-aufgabe, .nn-widget, .yt-video')}`,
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
  function md(t, done = true) {    // kleines Markdown-Rendering für die Antworten
    const esc = x => x.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    let h = esc(t).replace(/```(\w*)\n([\s\S]*?)```/g, (m, l, c) => `<pre><code>${c}</code></pre>`);
    h = h.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|\s)\*([^*\n]+)\*/g, '$1<i>$2</i>');
    h = h.replace(/^### (.*)$/gm, '<h4>$1</h4>').replace(/^## (.*)$/gm, '<h4>$1</h4>').replace(/^# (.*)$/gm, '<h4>$1</h4>');
    h = h.replace(/(?:^|\n)((?:[-*] .*(?:\n|$))+)/g, (m, b) => '\n<ul>' + b.trim().split('\n').map(l => `<li>${l.replace(/^[-*] /, '')}</li>`).join('') + '</ul>\n');
    h = h.replace(/(?:^|\n)((?:\d+\. .*(?:\n|$))+)/g, (m, b) => '\n<ol>' + b.trim().split('\n').map(l => `<li>${l.replace(/^\d+\. /, '')}</li>`).join('') + '</ol>\n');
    h = h.replace(/\$\$([\s\S]+?)\$\$/g, '\\[$1\\]').replace(/\$([^$\n]+?)\$/g, '\\($1\\)');   // MathJax-Standardbegrenzer
    h = markers(h, done);
    return h.split(/\n{2,}/).map(p => /^\s*<(ul|ol|pre|h4)/.test(p) ? p : `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
  }

  /* ---------- Anbieter-Schnittstellen ---------- */
  class HttpError extends Error { constructor(s, body) { super('HTTP ' + s); this.status = s; this.body = body; } }
  function headers(c) {
    const P = PROV[c.provider], h = { 'Content-Type': 'application/json' };
    if (P.api === 'anthropic') Object.assign(h, { 'x-api-key': c.key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' });
    else if (c.key) h.Authorization = 'Bearer ' + c.key;
    return h;
  }
  async function listModels(c) {
    let r = await fetch(c.ep + '/models', { headers: headers(c) });
    if (r.status === 405) r = await fetch(c.ep + '/models', { method: 'POST', headers: headers(c), body: '{}' });
    if (!r.ok) throw new HttpError(r.status, (await r.text().catch(() => '')).slice(0, 300));
    const j = await r.json();
    return (j.data || j.models || []).map(m => String(m.id || m.name || '').replace(/^models\//, '')).filter(Boolean);
  }
  function pick(list, P) {
    const ok = list.filter(m => !SKIP.test(m));
    for (const re of P.prefer || []) { const m = ok.find(x => re.test(x)); if (m) return m; }
    return ok[0] || list[0] || '';
  }
  async function chat(c, msgs, onText) {
    const P = PROV[c.provider], anth = P.api === 'anthropic';
    const body = anth ? { model: c.model, max_tokens: 2048, system: msgs[0].content, messages: msgs.slice(1), stream: true }
                      : Object.assign({ model: c.model, messages: msgs, stream: true }, P.temp ? { temperature: 0.3 } : {});
    const r = await fetch(c.ep + (anth ? '/messages' : '/chat/completions'), { method: 'POST', headers: headers(c), body: JSON.stringify(body) });
    if (!r.ok) throw new HttpError(r.status, (await r.text().catch(() => '')).slice(0, 300));
    let text = '';
    if (!/event-stream/.test(r.headers.get('content-type') || '') && /json/.test(r.headers.get('content-type') || '')) {   // Server ignoriert stream
      const j = await r.json(); text = anth ? (j.content || []).map(b => b.text || '').join('') : j.choices[0].message.content; onText(text); return text;
    }
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '';
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop();
      for (const l of lines) {
        const m = l.match(/^data:\s*(.*)$/); if (!m || m[1] === '[DONE]') continue;
        try {
          const j = JSON.parse(m[1]);
          const d = anth ? (j.type === 'content_block_delta' && j.delta && j.delta.text) : (j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content);
          if (anth && j.type === 'error') throw new HttpError(529, JSON.stringify(j.error));
          if (d) { text += d; onText(text); }
        } catch (e) { if (e instanceof HttpError) throw e; }
      }
    }
    return text;
  }
  function explain(e, c) {
    const P = PROV[c.provider], s = e.status, E = TX.e;
    let m;
    if (!s) m = E.net + (P.local ? ' ' + E.netLocal : '');
    else if (s === 401 || s === 403) m = E.key.replace('{s}', s);
    else if (s === 404 || s === 400) m = E.model.replace('{s}', s);
    else if (s === 429) m = E.rate;
    else m = E.other.replace('{s}', s);
    if (e.body) m += `<br><small><code>${e.body.replace(/</g, '&lt;')}</code></small>`;
    return m;
  }


  /* ---------- Foliensteuerung: Suchindex aller Kapitel (folienindex.js, erzeugt von tools/folienindex.py) ---------- */
  const KURS = !!window.KI_KURSMODUS, ROOT = KURS ? (window.KI_ROOT || './') : '../';   // KURS: Startseite (index.html) lädt den Tutor ohne Folien
  const KAP = KURS ? '' : (location.pathname.match(/kapitel(\d\d)/) || [])[1] || '';
  const escH = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  let IDX = null;
  function loadIndex() {
    if (IDX) return Promise.resolve(IDX);
    return new Promise(res => {
      const done = () => { const a = window.FOLIENINDEX; IDX = a ? (a[DE ? 'de' : 'en'] || []) : []; res(IDX); };
      if (window.FOLIENINDEX) return done();
      const sc = document.createElement('script'); sc.src = new URL(ROOT + 'folienindex.js', location.href).href;
      sc.onload = done; sc.onerror = () => { IDX = []; res(IDX); }; document.head.append(sc);
    });
  }
  const norm = x => (x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/[zk]/g, 'c').replace(/-/g, '');
  const STOP = new Set((DE ? 'zeig zeige zeigen mir mich uns bitte die der das den dem des ein eine einen einer eines wo wird werden wurde ist sind gehe geh spring springe zur zum zu folie folien seite kapitel bei welche welcher welches was wie auf und oder mit von fur fuer uber ueber eingefuhrt eingefuehrt erklart erklaert behandelt vorgestellt erste ersten kommt kommen thema finde oeffne offne kannst du ich mochte moechte will sehen noch einmal mal nochmal hin dorthin bring'
    : 'show me us please the a an of where is are was were go to jump slide slides page chapter which what how and or with from about introduced explained covered first find open can you i want would like see that this again take').split(' ').map(norm));
  const terms = q => [...new Set(norm(q).split(/[^a-z0-9]+/).filter(w => w.length > 2 && !STOP.has(w)).map(w => w.slice(0, Math.max(4, Math.min(7, w.length - 1)))))];
  function search(q, max) {
    const T = terms(q); if (!T.length || !IDX || !IDX.length) return [];
    const hits = [];
    IDX.forEach(e => {
      const t = norm(e.t), u = norm(e.u), x = norm(e.x), v = norm(e.v); let sc = 0, all = true;
      T.forEach(w => { const m = (t.includes(w) ? 6 : 0) + (u.includes(w) ? 2 : 0) + (x.includes(w) ? 1 : 0) + (v.includes(w) ? 0.5 : 0); if (!m) all = false; sc += m; });
      if (sc) hits.push({ e, s: sc + (all && T.length > 1 ? 3 : 0) + (e.k === KAP ? 0.5 : 0) });
    });
    return hits.sort((a, b) => b.s - a.s || a.e.k.localeCompare(b.e.k) || a.e.n - b.e.n).slice(0, max || 8);
  }
  const byId = (k, id) => (IDX || []).find(e => e.k === k && e.id === id);
  const label = e => `${DE ? 'Kap.' : 'Ch.'} ${+e.k} · ${DE ? 'Folie' : 'slide'} ${e.n}: ${e.t}`;
  const goBtn = (k, id) => { const e = byId(k, id); return e ? `<button type="button" class="ki-go" data-k="${k}" data-id="${escH(id)}">▶ ${escH(label(e))}</button>` : ''; };
  const chapterUrl = (k, id) => new URL(`${ROOT}kapitel${k}/kapitel${k}${DE ? '' : '.en'}.html#/${id}`, location.href).href;
  function markers(h, done) {        // [[gehe:KK/ID]] und [[folie:KK/ID]] → Knöpfe (nur IDs aus dem Index)
    h = h.replace(/\[\[(?:gehe|folie):\s*(\d\d)\/([\w.-]+)\s*\]\]/g, (m, k, id) => goBtn(k, id));
    return done ? h : h.replace(/\[\[[^\]]*$/, '');
  }
  const firstGo = t => { const m = /\[\[gehe:\s*(\d\d)\/([\w.-]+)\s*\]\]/.exec(t || ''); return m && byId(m[1], m[2]) ? byId(m[1], m[2]) : null; };

  /* ---------- Sprache: Vorlesen (speechSynthesis) und Spracheingabe (SpeechRecognition) ---------- */
  const synth = window.speechSynthesis;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const stopSpeak = () => { try { if (synth) synth.cancel(); } catch (e) {} };
  function speak(t) {
    if (!saved.tts || !synth || !t) return;
    const x = t.replace(/\[\[[^\]]*\]\]/g, '').replace(/```[\s\S]*?```/g, DE ? ' (Codebeispiel im Panel) ' : ' (code example in the panel) ')
      .replace(/\$\$?([^$]+?)\$\$?/g, (m, f) => /\\/.test(f) ? (DE ? ' (Formel) ' : ' (formula) ') : f)
      .replace(/<[^>]+>/g, ' ').replace(/[*#`>_|]/g, '').replace(/\n+/g, '. ');
    stopSpeak(); const u = new SpeechSynthesisUtterance(x); u.lang = DE ? 'de-DE' : 'en-US'; synth.speak(u);
  }

  function init() {
    if (!KURS && (!window.Reveal || !Reveal.isReady())) return setTimeout(init, 100);
    const btn = document.createElement('button'); btn.className = 'ki-btn'; btn.textContent = TX.btn; btn.dataset.icon = '🤖'; btn.title = TX.btn;
    const p = document.createElement('aside'); p.className = 'ki-panel';
    p.innerHTML = `<button class="vt-x">✕</button><h3>${TX.title}</h3>
      <div class="ki-ctx"></div>
      <div class="ki-chat"><div class="ki-quick"></div><div class="ki-log"></div>
        <form class="ki-form"><textarea rows="2" placeholder="${KURS ? TX.kurs.ph : TX.ph}"></textarea>
          <div class="ki-row"><button type="submit" class="ki-send">${TX.send}</button>
          <button type="button" class="ki-mic" title="${TX.micT}" aria-label="${TX.micT}">🎤</button>
          <button type="button" class="ki-tts" title="${TX.ttsT}" aria-label="${TX.ttsT}">🔊</button>
          <button type="button" class="ki-reset">${TX.reset}</button><button type="button" class="ki-gear" title="${TX.settings}">⚙ ${TX.settings}</button></div></form></div>
      <div class="ki-set" hidden><h4>⚙ ${TX.settings}</h4>
        <label>${TX.prov}<select class="ki-prov">${Object.keys(PROV).map(k => `<option value="${k}">${PROV[k].name}</option>`).join('')}</select></label>
        <div class="ki-guide"></div>
        <label>${TX.endpoint}<input class="ki-ep" spellcheck="false"></label>
        <label class="ki-keyrow">${TX.key}<input class="ki-key" type="password" autocomplete="off" spellcheck="false" placeholder="sk-… / AIza… / …"></label>
        <label>${TX.model}<input class="ki-model" list="ki-models" spellcheck="false" placeholder="${TX.modelPh}"><datalist id="ki-models"></datalist></label>
        <div class="ki-row"><button type="button" class="ki-test">${TX.test}</button><button type="button" class="ki-save ki-send">${TX.save}</button>
          <button type="button" class="ki-delkey">${TX.delKey}</button></div>
        <div class="ki-status"></div>
        <p class="ki-keynote">${TX.keyNote}</p>
        <p class="ki-keynote">📄 ${A((KCFG.repo || 'https://github.com/sstiene/grundlagen_der_ki') + '/blob/main/AI-TUTOR.md', TX.full)}</p>
        <button type="button" class="ki-back">${TX.back}</button></div>
      <div class="ki-web"><span>${TX.web}</span></div>
      <div class="ki-note">${TX.note}</div>`;
    document.body.append(btn, p);
    const $ = s => p.querySelector(s), log = $('.ki-log'), ta = $('textarea');
    (KURS ? TX.kurs.quick : TX.quick).forEach(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => ask(q); $('.ki-quick').append(b); });

    /* Weg A: Prompt kopieren und Web-Chat öffnen */
    const prompt = () => TX.sys + '\n\n' + context() + '\n\n' + TX.question + (ta.value.trim() || '');
    async function copy(txt) {
      const t = document.createElement('textarea'); t.value = txt; t.style.cssText = 'position:fixed;left:-9999px'; p.append(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove();
      if (!ok) { try { await navigator.clipboard.writeText(txt); } catch (e) {} }
    }
    [...WEB, [TX.webOnly, '']].forEach(([n, u]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = n; if (!u) b.className = 'ki-copy';
      b.onclick = async () => { await copy(prompt()); if (u) window.open(u, '_blank', 'noopener'); add('ki-info', u ? TX.copied : TX.copiedOnly); };
      $('.ki-web').append(b);
    });

    /* Weg B: Einstellungen */
    const sel = $('.ki-prov');
    function fill(prov) {
      const c = conf(prov), P = PROV[prov];
      sel.value = prov; $('.ki-ep').value = c.ep; $('.ki-model').value = c.model; $('.ki-key').value = c.key;
      $('.ki-keyrow').hidden = !P.key; $('.ki-guide').innerHTML = P.guide; $('#ki-models').innerHTML = ''; $('.ki-status').innerHTML = '';
    }
    const form = () => ({ provider: sel.value, ep: $('.ki-ep').value.trim().replace(/\/+$/, ''), model: $('.ki-model').value.trim(), key: $('.ki-key').value.trim() });
    sel.onchange = () => fill(sel.value);
    const openSet = on => { p.classList.toggle('setting', on); $('.ki-set').hidden = !on; if (on) fill(cfg().provider); else showCtx(); };
    $('.ki-gear').onclick = () => openSet(true); $('.ki-back').onclick = () => openSet(false);
    $('.ki-save').onclick = () => {
      const f = form(); saved.provider = f.provider; saved.per[f.provider] = { ep: f.ep, model: f.model, key: f.key }; persist();
      $('.ki-status').innerHTML = `<span class="ki-ok">${TX.saved}</span>`; showCtx();
    };
    $('.ki-delkey').onclick = () => { $('.ki-key').value = ''; if (saved.per[sel.value]) { saved.per[sel.value].key = ''; persist(); } $('.ki-status').innerHTML = `<span class="ki-ok">${TX.saved}</span>`; };
    $('.ki-test').onclick = async () => {
      const f = form(), st = $('.ki-status'); st.textContent = TX.testing;
      try {
        const list = await listModels(f);
        $('#ki-models').innerHTML = list.map(m => `<option value="${m}">`).join('');
        if (list.length && (!f.model || !list.includes(f.model))) $('.ki-model').value = pick(list, PROV[f.provider]);
        st.innerHTML = `<span class="ki-ok">${list.length ? TX.ok(list.length) : TX.okNoList}</span>` + (list.length ? `<div class="ki-mlist">${list.slice(0, 40).map(m => `<button type="button">${m}</button>`).join('')}</div>` : '');
        st.querySelectorAll('.ki-mlist button').forEach(b => b.onclick = () => { $('.ki-model').value = b.textContent; });
      } catch (e) { st.innerHTML = `<div class="ki-err">${explain(e, f)}</div>`; }
    };

    $('.ki-reset').onclick = () => { history = []; log.innerHTML = ''; stopSpeak(); };

    /* Sprache */
    const ttsBtn = $('.ki-tts'), micBtn = $('.ki-mic');
    const ttsShow = () => { ttsBtn.classList.toggle('on', !!saved.tts); ttsBtn.hidden = !synth; };
    ttsBtn.onclick = () => { saved.tts = !saved.tts; persist(); ttsShow(); if (!saved.tts) stopSpeak(); };
    ttsShow();
    let rec = null, voiceOk = !!(store && store.getItem('kiVoiceOk'));
    function mic() {
      if (!SR) { add('ki-info', TX.v.no); return; }
      if (rec) { rec.stop(); return; }
      if (!voiceOk) {
        const d = add('ki-info', TX.v.privacy + ` <button type="button" class="ki-vok">${TX.v.ok}</button>`);
        d.querySelector('.ki-vok').onclick = () => { voiceOk = true; if (store) store.setItem('kiVoiceOk', '1'); d.remove(); mic(); };
        return;
      }
      rec = new SR(); rec.lang = DE ? 'de-DE' : 'en-US'; rec.interimResults = true; rec.continuous = false;
      let fin = ''; const old = ta.placeholder; ta.placeholder = TX.v.listen;
      rec.onresult = ev => { let t = ''; for (const r of ev.results) t += r[0].transcript; ta.value = t; if (ev.results[ev.results.length - 1].isFinal) fin = t; };
      rec.onerror = ev => { if (/not-allowed|service-not-allowed/.test(ev.error)) add('ki-info', TX.v.denied); else if (!/no-speech|aborted/.test(ev.error)) add('ki-info', TX.v.err + ev.error); };
      rec.onend = () => { micBtn.classList.remove('rec'); ta.placeholder = old; rec = null; if (fin.trim()) ask(fin.trim()); };
      stopSpeak(); micBtn.classList.add('rec');
      try { rec.start(); } catch (e) { micBtn.classList.remove('rec'); rec = null; }
    }
    micBtn.onclick = mic;

    /* Foliensteuerung: Knöpfe im Verlauf */
    function goSlide(e, quiet) {
      if (KURS) { add('ki-info', `${TX.nav.here} ${escH(label(e))} …`); if (!quiet) speak(e.t); setTimeout(() => { location.href = chapterUrl(e.k, e.id); }, quiet ? 400 : 1200); return; }
      if (e.k !== KAP) { const d = add('ki-info', `${TX.nav.other} ` + goBtn(e.k, e.id)); return d; }
      const all = Reveal.getSlides(), i = all.findIndex(x => x.id === e.id); if (i < 0) return;
      const from = all.indexOf(Reveal.getCurrentSlide());
      if (i !== from) {
        Reveal.slide(i);
        add('ki-info', `${TX.nav.here} ${escH(label(e))} <button type="button" class="ki-go" data-back="${from}">${TX.nav.back} ${from + 1}</button>`);
      }
      if (!quiet) speak(e.t);
    }
    log.addEventListener('click', ev => {
      const b = ev.target.closest('.ki-go'); if (!b) return;
      if (b.dataset.back !== undefined) { Reveal.slide(+b.dataset.back); return; }
      const e = byId(b.dataset.k, b.dataset.id); if (!e) return;
      if (e.k === KAP && !KURS) goSlide(e, true); else location.href = chapterUrl(e.k, e.id);
    });
    const NEXT = DE ? /^(nächste|naechste|weiter|vor)( folie)?[.!]?$/i : /^(next|forward)( slide)?[.!]?$/i;
    const PREV = DE ? /^(vorige|vorherige|zurück|zurueck|eine zurück)( folie)?[.!]?$/i : /^(previous|back|go back)( slide)?[.!]?$/i;
    const NAV = DE ? /^(zeig|geh|spring|wo\b|öffne|oeffne|finde|bring)|\bfolien?\b/i : /^(show|go\b|jump|where|open|find|take me)|\bslides?\b/i;
    function command(q) {               // einfache Befehle ohne KI
      if (KURS) return false;
      if (NEXT.test(q.trim())) { add('ki-q', escH(q)); Reveal.next(); add('ki-info', '→ ' + TX.nav.next); return true; }
      if (PREV.test(q.trim())) { add('ki-q', escH(q)); Reveal.prev(); add('ki-info', '← ' + TX.nav.prev); return true; }
      return false;
    }
    function localNav(q, hits) {       // ohne eingerichtete KI: Stichwortsuche im Folienindex
      add('ki-q', escH(q));
      if (!IDX || !IDX.length) { add('ki-info', TX.nav.noIdx); return; }
      if (!hits.length) { add('ki-info', TX.nav.none); speak(TX.nav.none); return; }
      if ((KURS || hits[0].e.k === KAP) && (hits.length === 1 || hits[0].s > hits[1].s)) { goSlide(hits[0].e); return; }
      add('ki-info', `${TX.nav.list}<br>` + hits.slice(0, 5).map(h => goBtn(h.e.k, h.e.id)).join('<br>'));
    }
    function navCtx(hits) {
      const cur = KURS ? null : Reveal.getCurrentSlide();
      return hits.length ? `\n\n## ${TX.navSys}\n${cur ? `${DE ? 'Aktuelle Folie' : 'Current slide'}: ${KAP}/${cur.id}\n` : ''}` +
        hits.map(h => `- ${h.e.k}/${h.e.id} – ${label(h.e)}${h.e.u && h.e.u !== h.e.t ? ` (${h.e.u})` : ''}`).join('\n') : '';
    }
    loadIndex();
    // Lernsession: gespeicherten Verlauf wieder anzeigen (Ereignis aus dem Session-Modul)
    document.addEventListener('lernsession:ki-restore', ev => {
      history = []; log.innerHTML = '';
      (ev.detail || []).forEach(e => {
        add('ki-q', `<small class="ki-from">${(e.title || '').replace(/</g, '&lt;')}</small><br>` + e.q.replace(/</g, '&lt;'));
        const o = add('ki-a', md(e.a)); history.push({ role: 'user', content: e.q }, { role: 'assistant', content: e.a });
        if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([o]).catch(() => {});
      });
      history = history.slice(-12);
    });
    $('.ki-form').onsubmit = e => { e.preventDefault(); if (ta.value.trim()) ask(ta.value.trim()); };
    ta.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('.ki-form').requestSubmit(); } });
    p.addEventListener('keydown', e => e.stopPropagation());
    let greeted = false;
    const toggle = () => {
      p.classList.toggle('open');
      if (p.classList.contains('open')) { showCtx(); if (!greeted && (KURS || !saved.provider)) { greeted = true; add('ki-info', KURS ? TX.kurs.first : TX.first); } if (!p.classList.contains('setting')) ta.focus(); }
    };
    btn.onclick = toggle; $('.vt-x').onclick = () => p.classList.remove('open');
    window.KI_TUTOR_FRAGE = q => { if (!p.classList.contains('open')) toggle(); ta.value = q; ta.focus(); };   // Lernkarten/Selbsttest: Frage vorbereiten
    if (KURS) {
      window.KI_TUTOR_OEFFNEN = () => { if (!p.classList.contains('open')) toggle(); };
      document.addEventListener('keydown', e => { if ((e.key === 'k' || e.key === 'K') && !/input|textarea|select/i.test(e.target.tagName) && !e.ctrlKey && !e.metaKey && !e.altKey) toggle(); });
      const lb = document.createElement('button'); lb.type = 'button'; lb.textContent = TX.kurs.load; lb.className = 'ki-sess';
      lb.onclick = () => {     // Lernsession-Datei: passendes Kapitel öffnen, dort wird sie übernommen
        const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
        i.onchange = async () => { const f = i.files[0]; if (!f) return;
          try { const t = await f.text(), d = JSON.parse(t);
            if (d.format !== (KCFG.sessionFormat || (KCFG.id || 'kurs') + '-lernsession') || !/^kapitel\d+$/.test(d.chapter || '')) throw 0;
            sessionStorage.setItem('lernsession:pending', t);
            location.href = `${ROOT}${d.chapter}/${d.chapter}${DE ? '' : '.en'}.html`;
          } catch (e) { add('ki-err', TX.kurs.noSess); } };
        i.click();
      };
      $('.ki-quick').prepend(lb);
    } else {
      Reveal.addKeyBinding({ keyCode: 75, key: 'K', description: TX.btn }, toggle);
      Reveal.on('slidechanged', () => { if (p.classList.contains('open')) showCtx(); });
    }
    function showCtx() {
      const s = KURS ? null : Reveal.getCurrentSlide(), c = cfg(); const t = KURS ? TX.kurs.ctx : (s.querySelector('h2') && s.querySelector('h2').textContent.trim()) || s.getAttribute('data-menu-title') || '–';
      const who = saved.provider ? `${PROV[c.provider].name.split(' – ')[0]} · ${c.model || '?'}` : TX.none;
      $('.ki-ctx').innerHTML = `<b>${TX.ctx}:</b> ${t}<br><b>${TX.conn}:</b> <a href="#" class="ki-who" title="${c.ep}">${who}</a>`;
      $('.ki-who').onclick = e => { e.preventDefault(); openSet(true); };
    }
    function add(cls, html) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; log.append(d); log.scrollTop = log.scrollHeight; return d; }
    async function ask(q) {
      if (busy) return; stopSpeak();
      if (command(q)) { ta.value = ''; return; }
      busy = true; ta.value = '';
      await loadIndex();
      const hits = search(q);
      if (!saved.provider && NAV.test(q)) { localNav(q, hits); busy = false; return; }
      add('ki-q', q.replace(/</g, '&lt;'));
      const out = add('ki-a', '<span class="ki-dots">…</span>');
      const msgs = [{ role: 'system', content: TX.sys + '\n\n' + context() + navCtx(hits) }, ...history, { role: 'user', content: q }];
      const c = cfg();
      try {
        const text = await chat(c, msgs, t => { out.innerHTML = md(t, false); log.scrollTop = log.scrollHeight; });
        out.innerHTML = md(text);
        const target = firstGo(text);
        if (target) goSlide(target, true);
        speak(text);
        history.push({ role: 'user', content: q }, { role: 'assistant', content: text });
        if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([out]).catch(() => {});
        const sl = KURS ? null : Reveal.getCurrentSlide();
        if (sl) document.dispatchEvent(new CustomEvent('lernsession:ki', { detail: { idx: Reveal.getIndices(sl).h, id: sl.id,
          title: (sl.querySelector('h2') && sl.querySelector('h2').textContent.trim()) || sl.getAttribute('data-menu-title') || '', q, a: text, t: new Date().toISOString() } }));
      } catch (e) {
        out.className = 'ki-err';
        out.innerHTML = explain(e, c) + `<br>${TX.e.fallback} <a href="#" class="ki-fix">${TX.e.fix}</a>`;
        out.querySelector('.ki-fix').onclick = ev => { ev.preventDefault(); openSet(true); };
      }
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
  if (window.KI_KURSMODUS) return;   // Startseite: nur der KI-Tutor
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

/* ----------------------------------------------------------------------------------------------
 * 🏠 Navigation unten links: zurück zur Übersicht aller Kapitel und zur Kapitelübersicht (Lernziele).
 *    Im Lernskript: kleine Leiste oben mit „Alle Kapitel“ und je Abschnitt ein Link „🎞 Folie n“ zur Folie.
 *    In den Folien springt der Fußzeilen-Link „📖 Lernskript“ an die Stelle der aktuellen Folie.
 * ---------------------------------------------------------------------------------------------- */
(function () {
  if (window.KI_KURSMODUS) return;   // Startseite: nur der KI-Tutor
  const DE = (document.documentElement.lang || 'de').startsWith('de');
  const HOME = window.KURS_HOME || '../index.html';
  const T = DE ? { home: 'Alle Kapitel (Kursübersicht)', kap: 'Kapitelübersicht (Lernziele)', skript: '← Alle Kapitel',
                   folie: 'Folie', folieT: 'Diese Stelle in den Folien öffnen', skriptT: 'Diese Folie im Lernskript lesen' }
               : { home: 'All chapters (course overview)', kap: 'Chapter overview (learning objectives)', skript: '← All chapters',
                   folie: 'Slide', folieT: 'Open this part in the slides', skriptT: 'Read this slide in the study script' };
  const I_HOME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>';
  const I_KAP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>';
  if (!document.querySelector('.reveal')) {               // Lernskript
    const go = () => { if (document.querySelector('.kurs-nav-skript')) return;
      const d = document.createElement('nav'); d.className = 'kurs-nav-skript';
      d.innerHTML = `<a href="${HOME}">${T.skript}</a>`; const h = document.getElementById('title-block-header'); if (h) h.prepend(d); else document.body.prepend(d); };
    // Je Folie (Abschnitt h2) ein kleiner Link „🎞 Folie n“ direkt zur passenden Folie (gleiche IDs in Folien und Skript)
    const folien = () => {
      const deck = location.pathname.split('/').pop().replace(/-skript\.html$/, '.html');
      const secs = [...document.querySelectorAll('main section.level2[id], #quarto-content section.level2[id]')]
        .filter((x, i, a) => a.indexOf(x) === i && !/^(quellen|references)/.test(x.id));
      secs.forEach((sec, i) => {
        const h = sec.querySelector(':scope > h2'); if (!h || sec.querySelector(':scope > .zur-folie')) return;
        const a = document.createElement('a'); a.className = 'zur-folie'; a.href = `${deck}#/${sec.id}`;
        a.textContent = `🎞 ${T.folie} ${i + 2}`; a.title = T.folieT; sec.insertBefore(a, h);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { go(); folien(); }); else { go(); folien(); }
    return;
  }
  // Fußzeilen-Link „📖 Lernskript“ springt an die Stelle der aktuellen Folie
  const skriptLink = () => {
    const a = document.querySelector('.reveal .footer a[href*="-skript.html"]'); if (!a) return;
    const base = a.getAttribute('href').split('#')[0], s = Reveal.getCurrentSlide();
    a.href = s && s.id && s.id !== 'title-slide' ? `${base}#${s.id}` : base; a.title = T.skriptT;
  };
  function init() {
    if (!window.Reveal || !Reveal.isReady()) return setTimeout(init, 100);
    skriptLink(); Reveal.on('slidechanged', skriptLink);
    const ziel = () => document.getElementById('lernziele') || document.getElementById('learning-objectives') ||
      Reveal.getSlides().find(s => /^(Lernziele|Learning objectives)/i.test((s.querySelector('h2') || {}).textContent || '')) || Reveal.getSlides()[0];
    const nav = document.createElement('div'); nav.className = 'kurs-nav';
    nav.innerHTML = `<a href="${HOME}" title="${T.home}" aria-label="${T.home}">${I_HOME}</a>` +
                    `<button type="button" title="${T.kap}" aria-label="${T.kap}">${I_KAP}</button>`;
    nav.querySelector('button').onclick = () => { const s = ziel(), i = Reveal.getIndices(s); Reveal.slide(i.h, i.v); };
    document.body.append(nav);
  }
  init();
})();

/* ----------------------------------------------------------------------------------------------
 * 💾 Lernsession: Notizen je Folie (📝, Taste W), KI-Verlauf, Zustand der interaktiven Elemente,
 *    abgehakte Selbstkontrollfragen und Freihandzeichnungen (Tafel/Stift) als Datei auf dem eigenen
 *    Rechner speichern und wieder laden. Optional: Zwischenspeicher in diesem Browser (aus, bis man ihn
 *    einschaltet). Lernzettel als Markdown exportieren. Es werden keine Daten an einen Server geschickt.
 * ---------------------------------------------------------------------------------------------- */
(function () {
  if (window.KI_KURSMODUS) return;   // Startseite: nur der KI-Tutor
  if (!document.querySelector('.reveal')) return;
  const DE = (document.documentElement.lang || 'de').startsWith('de');
  const KCFG = window.KURS || {};
  const FORMAT = KCFG.sessionFormat || (KCFG.id || 'kurs') + '-lernsession', VERSION = 1;
  const P = KCFG.speicherPraefix != null ? KCFG.speicherPraefix : (KCFG.id ? KCFG.id + ':' : '');   // je Vorlesung eigene Schlüssel
  const CHAPTER = (location.pathname.match(/(kapitel\d+)/) || [, 'kapitel'])[1];
  const T = DE ? {
    notes: 'Notizen', notesKey: '📝 Notizen (W)', session: '💾 Lernsession', notesFor: 'Notizen zu', ph: 'Eigene Notizen zu dieser Folie …',
    allNotes: 'Notizen in diesem Kapitel', none: 'noch keine', save: '💾 Speichern', saveAs: 'Speichern unter …', load: '📂 Laden',
    sheet: '📄 Lernzettel (Markdown)', auto: 'Auf diesem Gerät zwischenspeichern', wipe: '🗑 Zwischenspeicher löschen',
    privacy: 'Ihre Daten bleiben bei Ihnen: Die Session ist eine Datei auf Ihrem Rechner. Nichts wird an die Hochschule oder an GitHub übertragen. ' +
      'Den Zwischenspeicher im Browser nur auf dem eigenen Gerät einschalten – nicht an Pool-Rechnern.',
    saved: t => `Gespeichert ${t} ✓`, loaded: t => `Session vom ${t} geladen ✓`, restored: t => `Zwischenspeicher vom ${t} wiederhergestellt`,
    stats: s => `${s.n} Notiz(en) · ${s.k} KI-Frage(n) · ${s.w} interaktive(s) Element(e) · ${s.c} abgehakt · Zeichnungen: ${s.d ? 'ja' : 'nein'}`,
    bad: 'Diese Datei ist keine Lernsession dieser Folien.', other: c => `Die Datei gehört zu ${c} – dorthin wechseln und laden?`, go: 'Wechseln',
    dirty: 'ungespeicherte Änderungen', wiped: 'Zwischenspeicher gelöscht', drop: 'Session-Datei hier ablegen',
    sheetTitle: 'Lernzettel', mine: 'Meine Notizen', ki: 'KI-Tutor', q: 'Frage', check: 'Selbstkontrolle', slide: 'Folie', created: 'erstellt am',
    checkHint: 'Abhaken, was Sie schon können – wird in der Lernsession gespeichert.',
  } : {
    notes: 'Notes', notesKey: '📝 Notes (W)', session: '💾 Learning session', notesFor: 'Notes on', ph: 'Your own notes on this slide …',
    allNotes: 'Notes in this chapter', none: 'none yet', save: '💾 Save', saveAs: 'Save as …', load: '📂 Load',
    sheet: '📄 Study sheet (Markdown)', auto: 'Keep a copy in this browser', wipe: '🗑 Delete browser copy',
    privacy: 'Your data stays with you: the session is a file on your computer. Nothing is sent to the university or GitHub. ' +
      'Only switch on the browser copy on your own device – not on shared computers.',
    saved: t => `Saved ${t} ✓`, loaded: t => `Session from ${t} loaded ✓`, restored: t => `Browser copy from ${t} restored`,
    stats: s => `${s.n} note(s) · ${s.k} AI question(s) · ${s.w} interactive element(s) · ${s.c} checked · drawings: ${s.d ? 'yes' : 'no'}`,
    bad: 'This file is not a learning session for these slides.', other: c => `The file belongs to ${c} – switch there and load it?`, go: 'Switch',
    dirty: 'unsaved changes', wiped: 'Browser copy deleted', drop: 'Drop session file here',
    sheetTitle: 'Study sheet', mine: 'My notes', ki: 'AI tutor', q: 'Question', check: 'Self-check', slide: 'Slide', created: 'created on',
    checkHint: 'Tick what you can already do – saved in the learning session.',
  };
  const store = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const KEY = 'lernsession:' + P + CHAPTER, AUTOKEY = 'lernsession:' + P + 'auto';
  const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const when = iso => new Date(iso).toLocaleString(DE ? 'de-DE' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' });
  const fresh = () => ({ format: FORMAT, version: VERSION, chapter: CHAPTER, lang: DE ? 'de' : 'en', created: new Date().toISOString(),
    saved: null, last: null, visited: [], notes: {}, ki: [], widgets: {}, checks: {}, chalkboard: null });
  let S = fresh(), dirty = false, fileHandle = null, autoTimer = null;

  // ---------- Folien-Zuordnung: Index + ID + Titel (DE und EN haben dieselbe Folienfolge) ----------
  const slides = () => Reveal.getSlides();
  const titleOf = s => (s.querySelector('h2') && s.querySelector('h2').textContent.trim()) || s.getAttribute('data-menu-title') || '';
  const ref = s => ({ idx: slides().indexOf(s), id: s.id, title: titleOf(s) });
  function find(r) {
    const all = slides();
    if (r.id) { const s = all.find(x => x.id === r.id); if (s) return s; }
    return all[r.idx] || null;
  }

  // ---------- Erfassen ----------
  function collectWidgets() {
    S.widgets = {};
    slides().forEach(s => s.querySelectorAll('.nn-widget').forEach((w, wi) => {
      const vals = [...w.querySelectorAll('input, select, textarea')].map(e => (e.type === 'checkbox' || e.type === 'radio') ? e.checked : e.value);
      if (vals.length) S.widgets[`${slides().indexOf(s)}:${wi}`] = Object.assign(ref(s), { w: wi, vals });
    }));
  }
  function collectChalkboard() {
    try {
      if (!window.RevealChalkboard || !RevealChalkboard.getData) return;
      const d = JSON.parse(RevealChalkboard.getData());
      S.chalkboard = d.some(b => b.data && b.data.length) ? d : null;
    } catch (e) { }
  }
  function snapshot() { collectWidgets(); collectChalkboard(); S.saved = new Date().toISOString(); return JSON.stringify(S, null, 1); }
  function touch() {
    dirty = true; updateUi();
    if (autoOn()) { clearTimeout(autoTimer); autoTimer = setTimeout(() => { try { store.setItem(KEY, snapshot()); } catch (e) { } }, 800); }
  }
  const autoOn = () => !!(store && store.getItem(AUTOKEY) === '1');

  // ---------- Wiederherstellen ----------
  function apply(data, msg) {
    S = Object.assign(fresh(), data, { chapter: CHAPTER });
    // Notizen der aktuellen Folienfolge zuordnen (über ID, sonst Index)
    const notes = {}; Object.values(S.notes || {}).forEach(n => { const s = find(n); if (s) notes[slides().indexOf(s)] = Object.assign(n, ref(s)); });
    S.notes = notes;
    // Widgets
    Object.values(S.widgets || {}).forEach(r => {
      const s = find(r); if (!s) return;
      const w = s.querySelectorAll('.nn-widget')[r.w]; if (!w) return;
      const els = [...w.querySelectorAll('input, select, textarea')];
      r.vals.forEach((v, i) => {
        const e = els[i]; if (!e) return;
        if (e.type === 'checkbox' || e.type === 'radio') { e.checked = !!v; if (e.type === 'radio' && !v) return; }
        else e.value = v;
        e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
    // KI-Verlauf
    document.dispatchEvent(new CustomEvent('lernsession:ki-restore', { detail: S.ki || [] }));
    // Zeichnungen (Tafel/Stift) über die Nachrichten-Schnittstelle des Chalkboard-Plugins
    if (S.chalkboard) {
      try {
        const m = new CustomEvent('received');
        m.content = { sender: 'chalkboard-plugin', type: 'init', timestamp: 0, storage: S.chalkboard, mode: 0, board: 0 };
        document.dispatchEvent(m);
      } catch (e) { }
    }
    // zuletzt besuchte Folie
    if (S.last && Reveal.getIndices().h === 0) { const s = find(S.last); if (s) { const i = Reveal.getIndices(s); Reveal.slide(i.h, i.v); } }
    dirty = false; fillNotes(); enhanceChecks(); updateUi(msg);
  }
  function validate(d) { return d && d.format === FORMAT && typeof d.version === 'number'; }

  // ---------- Datei speichern / laden ----------
  const fname = () => `lernsession-${CHAPTER}-${new Date().toISOString().slice(0, 10)}.json`;
  async function save(asNew) {
    const json = snapshot();
    try {
      if (window.showSaveFilePicker && window.isSecureContext) {
        if (!fileHandle || asNew) fileHandle = await showSaveFilePicker({ suggestedName: fname(),
          types: [{ description: 'Lernsession (JSON)', accept: { 'application/json': ['.json'] } }] });
        const w = await fileHandle.createWritable(); await w.write(json); await w.close();
      } else download(json, fname(), 'application/json');
    } catch (e) { if (e && e.name === 'AbortError') return; download(json, fname(), 'application/json'); }
    dirty = false; if (autoOn()) try { store.setItem(KEY, json); } catch (e) { }
    updateUi(T.saved(when(S.saved)));
  }
  function download(text, name, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name;
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function loadText(text) {
    let d; try { d = JSON.parse(text); } catch (e) { return updateUi(T.bad); }
    if (!validate(d)) return updateUi(T.bad);
    if (d.chapter && d.chapter !== CHAPTER) {
      const target = `../${d.chapter}/${d.chapter}${DE ? '' : '.en'}.html`;
      updateUi(`${T.other(d.chapter)} <button type="button" class="ls-go">${T.go}</button>`);
      const b = panel.querySelector('.ls-go');
      if (b) b.onclick = () => { try { sessionStorage.setItem('lernsession:pending', text); } catch (e) { } location.href = target; };
      return;
    }
    apply(d, T.loaded(when(d.saved || d.created)));
  }
  function pickFile() {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = () => { const f = i.files[0]; if (f) f.text().then(loadText); };
    i.click();
  }

  // ---------- Lernzettel ----------
  function sheet() {
    collectWidgets();
    const all = slides(), by = {};
    const put = (s, k, v) => { const i = all.indexOf(s); (by[i] = by[i] || { s, notes: '', ki: [] })[k] = k === 'ki' ? [...by[i].ki, v] : v; };
    Object.values(S.notes).forEach(n => { const s = find(n); if (s && n.text.trim()) put(s, 'notes', n.text.trim()); });
    (S.ki || []).forEach(e => { const s = find(e); if (s) put(s, 'ki', e); });
    let md = `# ${T.sheetTitle} – ${document.title}\n\n*${T.created} ${when(new Date().toISOString())}*\n`;
    Object.keys(by).map(Number).sort((a, b) => a - b).forEach(i => {
      const e = by[i]; md += `\n## ${T.slide} ${i + 1}: ${titleOf(e.s)}\n`;
      if (e.notes) md += `\n**${T.mine}**\n\n${e.notes}\n`;
      e.ki.forEach(k => { md += `\n**${T.ki} – ${T.q}:** ${k.q}\n\n${k.a.trim()}\n`; });
    });
    const items = checkItems();
    if (items.length) {
      md += `\n## ${T.check}\n\n`;
      items.forEach((li, j) => { md += `- [${(S.checks.self || [])[j] ? 'x' : ' '}] ${li.textContent.replace(/^\s*[☐☑✓]\s*/, '').trim()}\n`; });
    }
    download(md, `lernzettel-${CHAPTER}.md`, 'text/markdown');
  }

  // ---------- Selbstkontrolle abhaken (Liste in „Mehr dazu“ der letzten Folien) ----------
  function checkSource() {
    for (const s of slides()) {
      const v = s.querySelector('.vertiefung');
      if (v && /Zur Selbstkontrolle|Self-check/.test(v.textContent)) return v.querySelector('ol');
    }
    return null;
  }
  const checkItems = () => { const o = checkSource(); return o ? [...o.children] : []; };
  function enhanceChecks() {
    const body = document.querySelector('.vt-panel .vt-body');
    if (!body || !/Zur Selbstkontrolle|Self-check/.test(body.textContent)) return;
    const ol = body.querySelector('ol'); if (!ol) return;
    ol.classList.add('ls-check');
    if (!body.querySelector('.ls-checkhint')) { const h = document.createElement('div'); h.className = 'ls-checkhint'; h.textContent = T.checkHint; ol.after(h); }
    [...ol.children].forEach((li, j) => {
      li.classList.toggle('done', !!(S.checks.self || [])[j]);
      li.onclick = () => { const a = S.checks.self = S.checks.self || []; a[j] = !a[j]; li.classList.toggle('done', !!a[j]); touch(); };
    });
  }

  // ---------- Oberfläche ----------
  let panel, notesPanel, btnNotes, btnSess;
  function stats() {
    return { n: Object.values(S.notes).filter(n => n.text.trim()).length, k: (S.ki || []).length,
      w: Object.keys(S.widgets || {}).length, c: (S.checks.self || []).filter(Boolean).length, d: !!S.chalkboard };
  }
  function updateUi(msg) {
    if (!panel) return;
    if (msg !== undefined) panel.querySelector('.ls-msg').innerHTML = msg;
    panel.querySelector('.ls-stats').textContent = T.stats(stats()) + (dirty ? ' · ' + T.dirty : '');
    btnSess.classList.toggle('dirty', dirty);
    const s = Reveal.getCurrentSlide(), n = S.notes[slides().indexOf(s)];
    btnNotes.classList.toggle('has', !!(n && n.text.trim()));
  }
  function fillNotes() {
    if (!notesPanel) return;
    const s = Reveal.getCurrentSlide(), i = slides().indexOf(s), n = S.notes[i];
    notesPanel.querySelector('h3').textContent = `${T.notesFor}: ${titleOf(s) || (i + 1)}`;
    notesPanel.querySelector('textarea').value = n ? n.text : '';
    const list = notesPanel.querySelector('.ln-list'); list.innerHTML = '';
    const entries = Object.entries(S.notes).filter(([, v]) => v.text.trim()).sort((a, b) => a[0] - b[0]);
    if (!entries.length) list.innerHTML = `<i>${T.none}</i>`;
    entries.forEach(([k, v]) => {
      const a = document.createElement('a'); a.href = '#'; a.textContent = `${+k + 1}: ${v.title || ''}`;
      a.onclick = e => { e.preventDefault(); const t = find(v); if (t) { const ix = Reveal.getIndices(t); Reveal.slide(ix.h, ix.v); } };
      list.append(a);
    });
  }
  function init() {
    const nav = document.querySelector('.kurs-nav');
    if (!window.Reveal || !Reveal.isReady() || !nav) return setTimeout(init, 150);
    btnNotes = document.createElement('button'); btnNotes.type = 'button'; btnNotes.className = 'ls-notes-btn'; btnNotes.title = T.notesKey; btnNotes.setAttribute('aria-label', T.notesKey);
    btnNotes.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4"/><path d="M8 11h8M8 15h8M8 19h5"/></svg>';
    btnSess = document.createElement('button'); btnSess.type = 'button'; btnSess.className = 'ls-sess-btn'; btnSess.title = T.session; btnSess.setAttribute('aria-label', T.session);
    btnSess.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3"/><rect x="8" y="13" width="8" height="6" rx="1"/></svg>';
    nav.append(btnNotes, btnSess);

    // Notizen-Panel
    notesPanel = document.createElement('aside'); notesPanel.className = 'ln-panel';
    notesPanel.innerHTML = `<button class="vt-x">✕</button><h3></h3><textarea placeholder="${T.ph}"></textarea>
      <div class="ln-all"><b>${T.allNotes}</b><div class="ln-list"></div></div>`;
    document.body.append(notesPanel);
    const ta = notesPanel.querySelector('textarea');
    ta.addEventListener('input', () => {
      const s = Reveal.getCurrentSlide(), i = slides().indexOf(s);
      S.notes[i] = Object.assign(ref(s), { text: ta.value }); touch();
    });
    ta.addEventListener('change', fillNotes);
    notesPanel.addEventListener('keydown', e => e.stopPropagation());
    const closeNotes = () => { notesPanel.classList.remove('open'); ta.blur(); };
    const toggleNotes = () => { if (notesPanel.classList.contains('open')) return closeNotes(); notesPanel.classList.add('open'); fillNotes(); ta.focus(); };
    btnNotes.onclick = toggleNotes; notesPanel.querySelector('.vt-x').onclick = closeNotes;
    ta.addEventListener('keydown', e => { if (e.key === 'Escape') closeNotes(); });
    Reveal.addKeyBinding({ keyCode: 87, key: 'W', description: T.notesKey }, toggleNotes);

    // Session-Panel
    panel = document.createElement('div'); panel.className = 'ls-panel';
    panel.innerHTML = `<button class="vt-x">✕</button><h3>${T.session}</h3>
      <div class="ls-row"><button type="button" class="ls-save ls-main">${T.save}</button><button type="button" class="ls-saveas">${T.saveAs}</button>
        <button type="button" class="ls-load">${T.load}</button></div>
      <div class="ls-row"><button type="button" class="ls-sheet">${T.sheet}</button></div>
      <div class="ls-stats"></div><div class="ls-msg"></div>
      <label class="ls-auto"><input type="checkbox"> ${T.auto}</label>
      <button type="button" class="ls-wipe">${T.wipe}</button>
      <p class="ls-privacy">${T.privacy}</p>`;
    document.body.append(panel);
    panel.addEventListener('keydown', e => e.stopPropagation());
    btnSess.onclick = () => { panel.classList.toggle('open'); collectWidgets(); collectChalkboard(); updateUi(); };
    panel.querySelector('.vt-x').onclick = () => { panel.classList.remove('open'); if (document.activeElement) document.activeElement.blur(); };
    panel.querySelector('.ls-save').onclick = () => save(false);
    panel.querySelector('.ls-saveas').onclick = () => save(true);
    panel.querySelector('.ls-load').onclick = pickFile;
    panel.querySelector('.ls-sheet').onclick = sheet;
    const auto = panel.querySelector('.ls-auto input'); auto.checked = autoOn();
    auto.onchange = () => { if (!store) return; store.setItem(AUTOKEY, auto.checked ? '1' : '0'); if (auto.checked) try { store.setItem(KEY, snapshot()); } catch (e) { } };
    panel.querySelector('.ls-wipe').onclick = () => {
      if (store) Object.keys(store).filter(k => /^kapitel\d+$/.test(k.slice(('lernsession:' + P).length)) && k.startsWith('lernsession:' + P)).forEach(k => store.removeItem(k));
      if (store) store.setItem(AUTOKEY, '0'); auto.checked = false; updateUi(T.wiped);
    };

    // Änderungen an Widgets, Zeichnungen, Folienwechsel erfassen
    document.addEventListener('input', e => { if (e.target.closest && e.target.closest('.nn-widget')) touch(); }, true);
    document.addEventListener('change', e => { if (e.target.closest && e.target.closest('.nn-widget')) touch(); }, true);
    document.addEventListener('lernsession:ki', e => { S.ki.push(e.detail); touch(); });
    document.addEventListener('pointerup', e => {
      if (e.target.tagName === 'CANVAS' && !e.target.closest('.nn-widget')) setTimeout(touch, 1200);   // Tafel/Stift
    }, true);
    Reveal.on('slidechanged', () => {
      const s = Reveal.getCurrentSlide(); S.last = ref(s);
      if (s.id && !S.visited.includes(s.id)) S.visited.push(s.id);
      if (notesPanel.classList.contains('open')) fillNotes(); updateUi();
      if (autoOn()) touch();
    });
    // Selbstkontrolle im „Mehr dazu“-Panel abhakbar machen
    const vb = document.querySelector('.vt-panel .vt-body');
    if (vb) new MutationObserver(() => enhanceChecks()).observe(vb, { childList: true });
    // Datei per Drag & Drop laden
    document.addEventListener('dragover', e => { if ([...(e.dataTransfer.items || [])].some(i => i.kind === 'file')) { e.preventDefault(); document.body.classList.add('ls-drop'); } });
    document.addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('ls-drop'); });
    document.addEventListener('drop', e => {
      document.body.classList.remove('ls-drop');
      const f = [...(e.dataTransfer.files || [])].find(f => /\.json$/i.test(f.name)); if (!f) return;
      e.preventDefault(); panel.classList.add('open'); f.text().then(loadText);
    });
    // Warnung beim Verlassen mit ungespeicherten Änderungen (nicht nötig, wenn der Zwischenspeicher an ist)
    window.addEventListener('beforeunload', e => { if (dirty && !autoOn()) { e.preventDefault(); e.returnValue = ''; } });

    // Start: übergebene Session (Kapitelwechsel / Übersichtsseite) oder Zwischenspeicher
    let pending = null; try { pending = sessionStorage.getItem('lernsession:pending'); sessionStorage.removeItem('lernsession:pending'); } catch (e) { }
    const s0 = Reveal.getCurrentSlide(); S.last = ref(s0);
    if (pending) { loadText(pending); panel.classList.add('open'); }
    else if (autoOn() && store.getItem(KEY)) {
      try { const d = JSON.parse(store.getItem(KEY)); if (validate(d)) apply(d, T.restored(when(d.saved || d.created))); } catch (e) { }
    }
    updateUi();
  }
  init();
})();

/* ----------------------------------------------------------------------------------------------
 * ✏️ Hinweis zu dieser Folie: Fehler, Ergänzungen und Fragen als GitHub-Issue melden.
 *    Kapitel, Folie, Titel und Link werden automatisch in das Issue-Formular eingetragen
 *    (Vorlagen in .github/ISSUE_TEMPLATE). Es wird nichts im Hintergrund gesendet – der Knopf
 *    öffnet nur die vorausgefüllte GitHub-Seite; zum Absenden braucht man ein GitHub-Konto.
 * ---------------------------------------------------------------------------------------------- */
(function () {
  if (window.KI_KURSMODUS) return;   // Startseite: nur der KI-Tutor
  const KCFG = window.KURS || {};
  const REPO = window.KURS_REPO || KCFG.repo || 'https://github.com/sstiene/grundlagen_der_ki';
  const DE = (document.documentElement.lang || 'de').startsWith('de');
  const SLIDES = !!document.querySelector('.reveal');
  const CHAPTER = (location.pathname.match(/(kapitel\d+)/) || [, 'kapitel'])[1];
  const NR = (CHAPTER.match(/\d+/) || [''])[0].replace(/^0/, '');
  const T = DE ? {
    btn: '✏️ Hinweis zu dieser Folie', btnSkript: '✏️ Hinweis geben', title: '✏️ Hinweis zu dieser Folie', titleSkript: '✏️ Hinweis zu diesem Abschnitt',
    intro: 'Fehler gefunden, eine Idee oder etwas unklar? Ihr Hinweis landet als Issue im GitHub-Repository ' + ((KCFG.artGen || {}).de || 'der Vorlesung') + '.',
    types: [['bug', '🐞 Fehler', 'Error'], ['suggestion', '💡 Ergänzung / Idee', 'Suggestion'], ['question', '❓ Unklar / Frage', 'Question']],
    ph: 'Ihr Hinweis (optional – Sie können ihn auch auf GitHub schreiben) …', auto: 'Wird automatisch eingetragen:',
    slide: 'Folie', section: 'Abschnitt', go: 'Weiter zu GitHub ↗', pick: 'Bitte zuerst die Art des Hinweises wählen.',
    note: 'Sie brauchen ein (kostenloses) GitHub-Konto. Issues sind öffentlich – bitte keine persönlichen Daten eintragen.',
    open: 'Bereits gemeldete Hinweise ansehen',
  } : {
    btn: '✏️ Feedback on this slide', btnSkript: '✏️ Give feedback', title: '✏️ Feedback on this slide', titleSkript: '✏️ Feedback on this section',
    intro: 'Found an error, have an idea or is something unclear? Your feedback becomes an issue in the course\'s GitHub repository.',
    types: [['bug', '🐞 Error', 'Error'], ['suggestion', '💡 Suggestion / idea', 'Suggestion'], ['question', '❓ Unclear / question', 'Question']],
    ph: 'Your feedback (optional – you can also write it on GitHub) …', auto: 'Filled in automatically:',
    slide: 'Slide', section: 'Section', go: 'Continue to GitHub ↗', pick: 'Please choose the type of feedback first.',
    note: 'You need a (free) GitHub account. Issues are public – please do not enter personal data.',
    open: 'See feedback already reported',
  };
  const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const I_PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/><path d="M14 20h6"/></svg>';

  // Wo ist man gerade? Folie (reveal.js) oder Abschnitt (Lernskript)
  function where() {
    if (SLIDES) {
      const s = Reveal.getCurrentSlide(), n = Reveal.getSlides().indexOf(s) + 1, tot = Reveal.getTotalSlides();
      const h = s.querySelector('h1, h2'), t = h ? h.textContent.trim() : (document.title || '');
      return { label: `${T.slide} ${n}/${tot} · ${t}`, ref: `Ch. ${NR} · slide ${n}: ${t}`, en: `Slide ${n}/${tot} · ${t}`, link: location.href };
    }
    const hs = [...document.querySelectorAll('main h2, main h3, #quarto-content h2, #quarto-content h3')];
    let h = null; hs.forEach(x => { if (x.getBoundingClientRect().top < 140) h = x; });
    const t = h ? h.textContent.trim() : document.title, sec = h && h.closest('section[id]');
    const link = location.origin + location.pathname + (sec ? '#' + sec.id : '');
    return { label: `${T.section} · ${t}`, ref: `Ch. ${NR} · study notes: ${t}`, en: `Section · ${t}`, link };
  }

  let panel, ta, info, msg, type = null;
  function url() {
    const w = where(), ty = T.types.find(x => x[0] === type);
    const p = new URLSearchParams({
      template: type + '.yml', title: `[${ty[2]}] ${w.ref}`.slice(0, 200),
      chapter: `${CHAPTER} (${DE ? 'de' : 'en'}, ${SLIDES ? 'slides' : 'study notes'})`, slide: w.en.slice(0, 200), link: w.link,
      description: ta.value.trim().slice(0, 3000),
    });
    return `${REPO}/issues/new?${p.toString()}`;
  }
  function refresh() { const w = where(); info.innerHTML = `<b>${T.auto}</b><br>${esc(CHAPTER)} · ${esc(w.label)}<br><span>${esc(w.link)}</span>`; }
  function open() { panel.classList.add('open'); refresh(); msg.textContent = ''; }
  function close() { panel.classList.remove('open'); if (document.activeElement) document.activeElement.blur(); }
  function build() {
    panel = document.createElement('aside'); panel.className = 'fb-panel';
    panel.innerHTML = `<button class="vt-x" type="button">✕</button><h3>${SLIDES ? T.title : T.titleSkript}</h3><p>${T.intro}</p>
      <div class="fb-types">${T.types.map(([k, l]) => `<button type="button" data-t="${k}">${l}</button>`).join('')}</div>
      <textarea placeholder="${T.ph}"></textarea><div class="fb-info"></div><div class="fb-msg"></div>
      <button type="button" class="fb-go">${T.go}</button><p class="fb-note">${T.note}</p>
      <a class="fb-list" href="${REPO}/issues?q=is%3Aissue+label%3Aslide-feedback" target="_blank" rel="noopener">${T.open} ↗</a>`;
    document.body.append(panel);
    ta = panel.querySelector('textarea'); info = panel.querySelector('.fb-info'); msg = panel.querySelector('.fb-msg');
    panel.querySelectorAll('.fb-types button').forEach(b => b.onclick = () => {
      type = b.dataset.t; panel.querySelectorAll('.fb-types button').forEach(x => x.classList.toggle('on', x === b)); msg.textContent = ''; });
    panel.querySelector('.fb-go').onclick = () => { if (!type) { msg.textContent = T.pick; return; } window.open(url(), '_blank', 'noopener'); };
    panel.querySelector('.vt-x').onclick = close;
    panel.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); });
  }
  const toggle = () => (panel.classList.contains('open') ? close() : open());

  if (SLIDES) {
    const init = () => {
      const nav = document.querySelector('.kurs-nav');
      if (!window.Reveal || !Reveal.isReady() || !nav) return setTimeout(init, 200);
      build();
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fb-btn'; b.title = T.btn; b.setAttribute('aria-label', T.btn); b.innerHTML = I_PEN;
      b.onclick = toggle; nav.append(b);
      Reveal.on('slidechanged', () => { if (panel.classList.contains('open')) refresh(); });
    };
    init();
  } else {
    const go = () => {
      build();
      const b = document.createElement('button'); b.type = 'button'; b.className = 'fb-float'; b.innerHTML = T.btnSkript; b.onclick = toggle; document.body.append(b);
      window.addEventListener('scroll', () => { if (panel.classList.contains('open')) refresh(); }, { passive: true });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  }
})();

/* ----------------------------------------------------------------------------------------------
 * ▶ YouTube-Videos datenschutzfreundlich einbetten (Zwei-Klick-Lösung)
 *   ::: {.yt-video data-video="ID" data-title="Titel" data-kanal="Kanal" data-dauer="3 min" data-start="0"
 *        data-inhalt="kurze Beschreibung für den KI-Tutor"}
 *   [▶ Video auf YouTube ansehen](https://www.youtube.com/watch?v=ID)      ← Fallback (PDF/PPTX/ohne JS)
 *   :::
 *   Erst nach Klick wird der Player von youtube-nocookie.com geladen; vorher gehen keine Daten an Google.
 *   Zustimmung kann für die Sitzung gemerkt werden (sessionStorage 'ytOk').
 * ---------------------------------------------------------------------------------------------- */
(function () {
  if (window.KI_KURSMODUS) return;   // Startseite: nur der KI-Tutor
  const DE = (document.documentElement.lang || 'de').startsWith('de');
  const T = DE ? { load: '▶ Video laden', remember: 'für diese Sitzung merken', open: 'auf YouTube öffnen ↗',
      note: 'Beim Laden wird ein Video von YouTube (Google) abgespielt. Dabei werden Daten wie Ihre IP-Adresse an Google übertragen. Bis Sie klicken, wird nichts von YouTube geladen.',
      state: 'Video auf der Folie', alt: 'Video startet nicht? Auf YouTube ansehen ↗', fileBtn: '▶ Auf YouTube ansehen',
      fileNote: 'Diese Seite ist als lokale Datei geöffnet. YouTube spielt eingebettete Videos nur auf einer Webseite ab (z. B. in der Online-Version auf GitHub Pages) – hier öffnet sich das Video in einem neuen Tab.' }
    : { load: '▶ Load video', remember: 'remember for this session', open: 'open on YouTube ↗',
      note: 'Loading plays a video from YouTube (Google). Data such as your IP address is transmitted to Google. Nothing is loaded from YouTube until you click.',
      state: 'Video on the slide', alt: 'Video does not start? Watch on YouTube ↗', fileBtn: '▶ Watch on YouTube',
      fileNote: 'This page is opened as a local file. YouTube only plays embedded videos on a web page (e.g. in the online version on GitHub Pages) – here the video opens in a new tab.' };
  const LOKAL = location.protocol === 'file:';   // ohne Webserver sendet der Browser keinen Referer -> YouTube-Fehler 153
  const esc = x => String(x || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  let ok = false; try { ok = sessionStorage.getItem('ytOk') === '1'; } catch (e) {}
  function load(box, play) {
    if (box.dataset.loaded) return; box.dataset.loaded = '1';
    const id = encodeURIComponent(box.dataset.video), st = parseInt(box.dataset.start || '0', 10);
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?rel=0&enablejsapi=1${st ? '&start=' + st : ''}${play ? '&autoplay=1' : ''}`;
    f.title = box.dataset.title || 'YouTube'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    const ph = box.querySelector('.yt-ph'); if (ph) ph.replaceWith(f); else box.prepend(f);
    const alt = document.createElement('a'); alt.className = 'yt-alt'; alt.href = `https://www.youtube.com/watch?v=${id}${st ? '&t=' + st + 's' : ''}`;
    alt.target = '_blank'; alt.rel = 'noopener'; alt.textContent = T.alt; box.append(alt);
  }
  function setup() {
    document.querySelectorAll('.yt-video').forEach(box => {
      if (box.querySelector('.yt-ph, iframe')) return;
      box.classList.add('js');
      const url = `https://www.youtube.com/watch?v=${encodeURIComponent(box.dataset.video)}`;
      const meta = [box.dataset.kanal, box.dataset.dauer].filter(Boolean).join(' · ');
      const ph = document.createElement('div'); ph.className = 'yt-ph';
      ph.innerHTML = `<div class="yt-play">▶</div><h4>${esc(box.dataset.title)}</h4>${meta ? `<div class="yt-meta">${esc(meta)}</div>` : ''}
        <small>${LOKAL ? T.fileNote : T.note}</small><div class="yt-row"><button type="button">${LOKAL ? T.fileBtn : T.load}</button>
        ${LOKAL ? '' : `<label><input type="checkbox"> ${T.remember}</label><a href="${url}" target="_blank" rel="noopener">${T.open}</a>`}</div>`;
      ph.addEventListener('keydown', e => e.stopPropagation());
      ph.querySelector('button').onclick = () => {
        if (LOKAL) { window.open(url, '_blank', 'noopener'); return; }
        if (ph.querySelector('input').checked) { ok = true; try { sessionStorage.setItem('ytOk', '1'); } catch (e) {} }
        load(box, true);
      };
      box.prepend(ph);
      box.setAttribute('data-ki-state', `${T.state}: „${box.dataset.title || ''}“ (${meta || 'YouTube'}, ${url})` + (box.dataset.inhalt ? ` – ${box.dataset.inhalt}` : ''));
    });
    const showCurrent = () => { if (!ok || LOKAL || !window.Reveal) return; const s = Reveal.getCurrentSlide(); if (s) s.querySelectorAll('.yt-video').forEach(b => load(b, false)); };
    if (window.Reveal && Reveal.isReady && Reveal.isReady()) { Reveal.on('slidechanged', showCurrent); showCurrent(); }
    else if (!window.Reveal && ok && !LOKAL) document.querySelectorAll('.yt-video').forEach(b => load(b, false));
  }
  const go = () => { if (window.Reveal && Reveal.isReady && !Reveal.isReady()) return setTimeout(go, 100); setup(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
