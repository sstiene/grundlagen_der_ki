/* Widgets für Kapitel 8 (Convolutional Neural Networks). Reines JavaScript, läuft offline.
 *  faltung  – Faltung eines kleinen Graustufenbilds mit einem 3×3-Filter: Vorlagen oder eigene Werte, Padding, Stride, ReLU,
 *             Rechnung für eine ausgewählte Position        ::: {.nn-widget data-widget="faltung" data-bild="pflanze" data-filter="sobelx"}
 *  cnnform  – Ausgabeform, Parameterzahl und rezeptives Feld eines kleinen CNN berechnen und mit einem MLP vergleichen
 *             ::: {.nn-widget data-widget="cnnform" data-groesse="96" data-kopf="gap"}
 * Die Bilder werden im Code erzeugt (keine Fotos).
 */
(function () {
  const DE = (document.documentElement.lang || 'de').slice(0, 2) === 'de';
  const L = (de, en) => (DE ? de : en);
  const fmt = (v, d = 0) => (isFinite(v) ? v.toFixed(d) : '–').replace('.', DE ? ',' : '.');
  const num = v => Math.round(v).toLocaleString(DE ? 'de-DE' : 'en-US');
  const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === 'class' ? (e.className = v) : e.setAttribute(k, v); kids.forEach(c => e.append(c)); return e; };
  const sel = (opts, val) => { const s = el('select'); opts.forEach(([v, t]) => { const o = el('option', { value: v }, [t]); if (String(v) === String(val)) o.selected = true; s.append(o); }); return s; };
  const lab = (t, inp, cls = 'lw-sl') => el('label', { class: cls }, [t, inp]);
  const guard = root => root.addEventListener('keydown', e => e.stopPropagation());
  const fire = i => i.dispatchEvent(new Event('input', { bubbles: true }));

  // ======================================================================= 1) Faltung
  const N = 24;
  function rnd(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
  function bild(name) {
    const r = rnd(7), I = [];
    for (let y = 0; y < N; y++) { I.push([]); for (let x = 0; x < N; x++) I[y].push(0.25 + 0.12 * r()); }
    const put = (x, y, v) => { if (x >= 0 && y >= 0 && x < N && y < N) I[y][x] = v; };
    if (name === 'pflanze') {                      // Pflanze mit 5 Blättern (Draufsicht)
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const dx = x - 11.5, dy = y - 11.5, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
        if (d < 9.5 * (0.35 + 0.65 * Math.pow(Math.abs(Math.cos(2.5 * a + 0.4)), 3))) put(x, y, 0.85 + 0.1 * r());
      }
      for (let y = 18; y < 22; y++) for (let x = 2; x < 6; x++) if (Math.hypot(x - 3.5, y - 19.5) < 2) put(x, y, 0.8);
    } else if (name === 'reihen') {                // Saatreihen: senkrechte helle Streifen
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ([4, 5, 11, 12, 18, 19].includes(x) && (y + x) % 7 !== 0) put(x, y, 0.8 + 0.15 * r());
    } else {                                       // Kante: links dunkel, rechts hell, schräg
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (x > 6 + y * 0.5) put(x, y, 0.85);
    }
    return I;
  }
  const KERNE = {
    id: [[0, 0, 0], [0, 1, 0], [0, 0, 0]], blur: [[1, 1, 1], [1, 1, 1], [1, 1, 1]].map(r => r.map(v => v / 9)),
    schaerfen: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]], sobelx: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]],
    sobely: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], laplace: [[0, 1, 0], [1, -4, 1], [0, 1, 0]],
  };
  function faltung(root) {
    const ds = root.dataset;
    const bSel = sel([['pflanze', L('Pflanze', 'plant')], ['reihen', L('Saatreihen', 'crop rows')], ['kante', L('Kante', 'edge')]], ds.bild || 'pflanze');
    const kSel = sel([['id', L('Identität', 'identity')], ['blur', L('Weichzeichner', 'blur')], ['schaerfen', L('Schärfen', 'sharpen')],
      ['sobelx', L('Sobel x (senkrechte Kanten)', 'Sobel x (vertical edges)')], ['sobely', L('Sobel y (waagerechte Kanten)', 'Sobel y (horizontal edges)')],
      ['laplace', 'Laplace'], ['eigen', L('eigener Filter', 'own filter')]], ds.filter || 'sobelx');
    const pSel = sel([['0', L('0 (keins)', '0 (none)')], ['1', '1']], ds.padding || '0');
    const sSel = sel([['1', '1'], ['2', '2']], ds.stride || '1');
    const relu = el('input', { type: 'checkbox' }); if (ds.relu === '1') relu.checked = true;
    const pos = el('input', { type: 'hidden', value: ds.pos || '' });
    const kIn = []; const kGrid = el('div', { class: 'cv-kern' });
    for (let i = 0; i < 9; i++) { const k = el('input', { type: 'text', inputmode: 'decimal', size: 3 }); kIn.push(k); kGrid.append(k); }
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Bild', 'image'), bSel), lab(L('Filter', 'filter'), kSel), lab('Padding', pSel), lab('Stride', sSel),
      el('label', { class: 'lw-cb' }, [relu, ' ReLU']), pos]));
    const cIn = el('canvas', { width: N * 8, height: N * 8, class: 'cv-can' }), cOut = el('canvas', { width: N * 8, height: N * 8, class: 'cv-can cv-click' });
    const info = el('div', { class: 'cv-info' }), size = el('div', { class: 'cv-size' });
    root.append(el('div', { class: 'cv-box' }, [
      el('div', { class: 'cv-col' }, [el('b', {}, [L('Eingabe', 'input')]), cIn]),
      el('div', { class: 'cv-col cv-mid' }, [el('b', {}, [L('Filter 3×3', 'filter 3×3')]), kGrid, size]),
      el('div', { class: 'cv-col' }, [el('b', {}, ['Feature Map']), cOut]), info]));
    const parse = v => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : 0; };
    const kern = () => [0, 1, 2].map(i => [0, 1, 2].map(j => parse(kIn[i * 3 + j].value)));
    function setKern(name) { if (!KERNE[name]) return; KERNE[name].flat().forEach((v, i) => (kIn[i].value = fmt(v, Number.isInteger(v) ? 0 : 2))); }
    function compute() {
      const I = bild(bSel.value), K = kern(), p = +pSel.value, s = +sSel.value;
      const get = (y, x) => (y < 0 || x < 0 || y >= N || x >= N ? 0 : I[y][x]);
      const no = Math.floor((N + 2 * p - 3) / s) + 1, O = [];
      for (let i = 0; i < no; i++) { O.push([]); for (let j = 0; j < no; j++) {
        let v = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) v += K[a][b] * get(i * s - p + a, j * s - p + b);
        O[i].push(relu.checked ? Math.max(0, v) : v); } }
      return { I, K, p, s, no, O, get };
    }
    function paint(c, M, n, div, hl) {
      const g = c.getContext('2d'), sc = c.width / N; g.clearRect(0, 0, c.width, c.height);
      const m = Math.max(1e-9, ...M.flat().map(Math.abs));
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const v = M[i][j];
        if (!div) { const q = Math.round(255 * Math.min(1, Math.max(0, v))); g.fillStyle = `rgb(${q},${q},${q})`; }
        else { const t = v / m; g.fillStyle = t >= 0 ? `rgb(255,${Math.round(255 * (1 - t))},${Math.round(255 * (1 - t))})` : `rgb(${Math.round(255 * (1 + t))},${Math.round(255 * (1 + t))},255)`; }
        g.fillRect(j * sc, i * sc, sc, sc);
      }
      if (hl) { g.strokeStyle = '#E67E22'; g.lineWidth = 2.5; g.strokeRect(hl[1] * sc + 1, hl[0] * sc + 1, hl[2] * sc - 2, hl[2] * sc - 2); }
    }
    function draw() {
      const R = compute(), { I, K, p, s, no, O } = R;
      let [i, j] = pos.value ? pos.value.split(',').map(Number) : [Math.floor(no / 2), Math.floor(no / 3)];
      i = Math.min(no - 1, i); j = Math.min(no - 1, j);
      cOut.width = cOut.height = N * 8;
      paint(cIn, I, N, false, [i * s - p, j * s - p, 3]);
      // Ausgabe auf gleiche Pixelgröße wie Eingabe skalieren, damit die Verkleinerung sichtbar ist
      const g = cOut.getContext('2d'); g.clearRect(0, 0, cOut.width, cOut.height);
      const scale = 8;
      const m = Math.max(1e-9, ...O.flat().map(Math.abs)), off = Math.round((N - no) * scale / 2);
      for (let a = 0; a < no; a++) for (let b = 0; b < no; b++) {
        const t = O[a][b] / m;
        g.fillStyle = t >= 0 ? `rgb(255,${Math.round(255 * (1 - t))},${Math.round(255 * (1 - t))})` : `rgb(${Math.round(255 * (1 + t))},${Math.round(255 * (1 + t))},255)`;
        g.fillRect(off + b * scale, off + a * scale, scale, scale);
      }
      g.strokeStyle = '#999'; g.lineWidth = 1; g.strokeRect(off + 0.5, off + 0.5, no * scale - 1, no * scale - 1);
      g.strokeStyle = '#E67E22'; g.lineWidth = 2.5; g.strokeRect(off + j * scale + 1, off + i * scale + 1, scale - 2, scale - 2);
      cOut.dataset.off = off; cOut.dataset.no = no;
      size.innerHTML = `${N}×${N} → <b>${no}×${no}</b><br><small>(${N} + 2·${p} − 3) / ${s} + 1 = ${no}</small>`;
      // Rechnung
      const vals = [0, 1, 2].map(a => [0, 1, 2].map(b => R.get(i * s - p + a, j * s - p + b)));
      let sum = 0; const terms = [];
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { sum += vals[a][b] * K[a][b]; if (K[a][b] !== 0) { const kv = fmt(K[a][b], Number.isInteger(K[a][b]) ? 0 : 2); terms.push(`${fmt(vals[a][b], 2)} · ${K[a][b] < 0 ? '(' + kv + ')' : kv}`); } }
      info.innerHTML = `<b>${L('Rechnung für das orange Feld', 'computation for the orange cell')}</b>` +
        `<table class="cv-t">${vals.map(r => '<tr>' + r.map(v => `<td>${fmt(v, 2)}</td>`).join('') + '</tr>').join('')}</table>` +
        `<div class="cv-sum">${terms.join(' + ') || '0'}<br>= <b>${fmt(sum, 2)}</b>${relu.checked ? ` → ReLU: <b>${fmt(Math.max(0, sum), 2)}</b>` : ''}</div>` +
        `<p class="em-note">${L('Rot = positiv, Blau = negativ, Weiß = 0. Klicken Sie in die Feature Map, um eine andere Stelle zu wählen. Beim Padding werden außerhalb des Bildes Nullen angenommen.',
          'red = positive, blue = negative, white = 0. Click into the feature map to choose another position. Padding assumes zeros outside the image.')}</p>`;
      const pos0 = O.flat(), pmax = Math.max(...pos0), pmin = Math.min(...pos0);
      root.setAttribute('data-ki-state', `${L('Bild', 'image')}: ${bSel.options[bSel.selectedIndex].text}, ${L('Filter', 'filter')}: ${kSel.options[kSel.selectedIndex].text} ` +
        `[${K.map(r => r.map(v => fmt(v, 2)).join(' ')).join(' | ')}], Padding ${p}, Stride ${s}, ReLU ${relu.checked ? L('an', 'on') : L('aus', 'off')}; ` +
        `${L('Ausgabe', 'output')} ${no}×${no}, ${L('Wertebereich', 'range')} ${fmt(pmin, 2)} … ${fmt(pmax, 2)}; ${L('Position', 'position')} (${i},${j}) = ${fmt(sum, 2)}`);
    }
    cOut.addEventListener('click', e => {
      const r = cOut.getBoundingClientRect(), sc = cOut.width / r.width, off = +cOut.dataset.off, no = +cOut.dataset.no;
      const x = Math.floor(((e.clientX - r.left) * sc - off) / 8), y = Math.floor(((e.clientY - r.top) * sc - off) / 8);
      if (x >= 0 && y >= 0 && x < no && y < no) { pos.value = `${y},${x}`; fire(pos); }
    });
    kSel.addEventListener('change', () => { setKern(kSel.value); draw(); });
    kIn.forEach(k => k.addEventListener('input', () => {   // nur auf „eigener Filter“ umschalten, wenn die Werte von der Vorlage abweichen
      const P = KERNE[kSel.value]; if (P && kern().flat().some((v, i) => Math.abs(v - P.flat()[i]) > 0.006)) kSel.value = 'eigen'; draw(); }));
    [bSel, pSel, sSel].forEach(x => x.addEventListener('change', () => { pos.value = ''; draw(); }));
    relu.addEventListener('change', draw); pos.addEventListener('input', draw);
    setKern(kSel.value === 'eigen' ? 'sobelx' : kSel.value);
    guard(root); draw();
  }

  // ======================================================================= 2) CNN-Rechner
  function cnnform(root) {
    const ds = root.dataset;
    const gSel = sel([[28, '28×28'], [64, '64×64'], [96, '96×96'], [224, '224×224']], ds.groesse || 96);
    const chSel = sel([[1, L('1 (grau)', '1 (grey)')], [3, '3 (RGB)']], ds.kanaele || 3);
    const kopf = sel([['gap', L('Global Average Pooling', 'global average pooling')], ['flat', 'Flatten']], ds.kopf || 'gap');
    const kl = sel([[2, '2'], [3, '3'], [10, '10'], [1000, '1000']], ds.klassen || 3);
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Bildgröße', 'image size'), gSel), lab(L('Kanäle', 'channels'), chSel), lab(L('Kopf', 'head'), kopf), lab(L('Klassen', 'classes'), kl)]));
    const blocks = [[16, 3, 1], [32, 3, 1], [64, 3, 1]].map((d, b) => ({
      f: sel([[0, L('– aus –', '– off –')], [8, '8'], [16, '16'], [32, '32'], [64, '64'], [128, '128'], [256, '256']], d[0]),
      k: sel([[1, '1×1'], [3, '3×3'], [5, '5×5'], [7, '7×7']], d[1]),
      pad: sel([['same', L('„same“', '“same”')], ['0', '0']], 'same'),
      pool: sel([[1, L('kein', 'none')], [2, 'Max 2×2']], 2),
    }));
    const tbl = el('table', { class: 'cf-t' });
    const head = el('tr', {}, [L('Block', 'block'), L('Filter', 'filters'), L('Kern', 'kernel'), 'Padding', 'Pooling'].map(t => el('th', {}, [t])));
    tbl.append(head);
    blocks.forEach((b, i) => tbl.append(el('tr', {}, [el('td', {}, [`Conv ${i + 1}`]), el('td', {}, [b.f]), el('td', {}, [b.k]), el('td', {}, [b.pad]), el('td', {}, [b.pool])])));
    const out = el('div', { class: 'cf-out' }), stats = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'cf-box' }, [tbl, out]), stats);
    function draw() {
      let H = +gSel.value, C = +chSel.value, rf = 1, jump = 1, total = 0, ok = true;
      const rows = [[L('Eingabe', 'input'), `${H}×${H}×${C}`, '–', '–']];
      blocks.forEach((b, i) => {
        const F = +b.f.value; if (!F) return;
        const k = +b.k.value, p = b.pad.value === 'same' ? (k - 1) / 2 : 0;
        H = H + 2 * p - k + 1; if (H < 1) ok = false;
        const P = (k * k * C + 1) * F; total += P; rf += (k - 1) * jump; C = F;
        rows.push([`Conv ${i + 1} ${k}×${k} + ReLU`, `${H}×${H}×${C}`, num(P), `${rf}×${rf}`]);
        if (+b.pool.value === 2) { H = Math.floor(H / 2); rf += jump; jump *= 2; rows.push(['MaxPool 2×2', `${H}×${H}×${C}`, '0', `${rf}×${rf}`]); }
      });
      const feat = kopf.value === 'gap' ? C : H * H * C;
      rows.push([kopf.value === 'gap' ? 'Global Avg Pool' : 'Flatten', `${num(feat)}`, '0', '–']);
      const K = +kl.value, Pd = (feat + 1) * K; total += Pd;
      rows.push([`Dense + Softmax`, `${K}`, num(Pd), '–']);
      out.innerHTML = ok ? `<table class="cf-r"><tr><th>${L('Schicht', 'layer')}</th><th>${L('Ausgabe', 'output')}</th><th>${L('Parameter', 'parameters')}</th><th>${L('rezept. Feld', 'recept. field')}</th></tr>` +
        rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('') + '</table>'
        : `<p class="cf-err">${L('Das Bild ist zu klein geworden – weniger Pooling oder „same“-Padding wählen.', 'The image has become too small – use less pooling or “same” padding.')}</p>`;
      const H0 = +gSel.value, C0 = +chSel.value, mlp = (H0 * H0 * C0 + 1) * 128 + 129 * K;
      stats.innerHTML = `<span>CNN: <b>${num(total)}</b> ${L('Parameter', 'parameters')}</span>` +
        `<span>${L('MLP mit 128 Neuronen', 'MLP with 128 neurons')}: <b>${num(mlp)}</b></span>` +
        `<span>${L('Faktor', 'factor')}: <b>${fmt(mlp / total, 0)}×</b></span>`;
      root.setAttribute('data-ki-state', `${L('Eingabe', 'input')} ${H0}×${H0}×${C0}; ` + rows.map(r => `${r[0]}: ${r[1]} (${r[2]} ${L('Param.', 'params')}, RF ${r[3]})`).join('; ') +
        `; ${L('gesamt', 'total')} ${num(total)}, MLP ${num(mlp)}`);
    }
    root.querySelectorAll('select').forEach(s => s.addEventListener('change', draw));
    guard(root); draw();
  }

  window.CNNWIDGETS = { faltung, cnnform };
  Object.assign(window.NN_WIDGETS = window.NN_WIDGETS || {}, window.CNNWIDGETS);   // bei widgets.js anmelden
})();
