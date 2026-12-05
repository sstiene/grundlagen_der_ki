/* Widgets für Kapitel 9 (Sequenzen & Transformer). Reines JavaScript, läuft offline.
 *  gedaechtnis – Wie lange „erinnert“ sich ein RNN bzw. eine (vereinfachte) LSTM-Zelle an ein Ereignis?
 *                Zustand über die Zeit und Einfluss jedes Eingangs auf den letzten Zustand   ::: {.nn-widget data-widget="gedaechtnis"}
 *                data-modell = rnn | lstm, data-w (RNN-Rückkopplung), data-f (LSTM-Vergessens-Gate), data-tag (Ereignis)
 *  embedding   – Spielzeug-Embedding-Raum mit 2 Dimensionen: nächste Nachbarn (Abstand) und Analogien A − B + C
 *                ::: {.nn-widget data-widget="embedding"}   data-modus = nachbarn | analogie, data-wort
 *  attention   – Self-Attention-Gewichte für einen Satz: drei Köpfe, bidirektional oder kausal, Schärfe
 *                ::: {.nn-widget data-widget="attention"}   data-satz = 0 | 1 | 2, data-kopf = bezug | vorher | satz | mittel, data-maske = voll | kausal
 * Alle Zahlen sind von Hand gewählte Beispielwerte – echte Modelle lernen sie aus Daten.
 */
(function () {
  const DE = (document.documentElement.lang || 'de').slice(0, 2) === 'de';
  const L = (de, en) => (DE ? de : en);
  const fmt = (v, d = 2) => (isFinite(v) ? v.toFixed(d) : '–').replace('.', DE ? ',' : '.');
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === 'class' ? (e.className = v) : e.setAttribute(k, v); kids.forEach(c => e.append(c)); return e; };
  const sel = (opts, val) => { const s = el('select'); opts.forEach(([v, t]) => { const o = el('option', { value: v }, [t]); if (String(v) === String(val)) o.selected = true; s.append(o); }); return s; };
  const lab = (t, inp, cls = 'lw-sl') => el('label', { class: cls }, [t, inp]);
  const slider = (t, inp, out) => el('label', { class: 'lw-sl' }, [el('span', {}, [t, out]), inp]);
  const guard = root => root.addEventListener('keydown', e => e.stopPropagation());
  const fire = i => i.dispatchEvent(new Event('input', { bubbles: true }));

  // ======================================================================= 1) Gedächtnis: RNN vs. LSTM
  function gedaechtnis(root) {
    const ds = root.dataset, T = 40;
    const mSel = sel([['rnn', L('einfaches RNN', 'simple RNN')], ['lstm', L('LSTM (vereinfacht)', 'LSTM (simplified)')]], ds.modell || 'rnn');
    const wIn = el('input', { type: 'range', min: 0.3, max: 1.3, step: 0.01, value: ds.w ?? 0.8 });
    const fIn = el('input', { type: 'range', min: 0.5, max: 1, step: 0.005, value: ds.f ?? 0.97 });
    const kIn = el('input', { type: 'range', min: 1, max: 35, step: 1, value: ds.tag ?? 8 });
    const wOut = el('b'), fOut = el('b'), kOut = el('b');
    const wLab = slider(L('Rückkopplung w ', 'feedback w '), wIn, wOut), fLab = slider(L('Vergessens-Gate f ', 'forget gate f '), fIn, fOut);
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Modell', 'model'), mSel), wLab, fLab, slider(L('Regen an Tag ', 'rain on day '), kIn, kOut)]));
    const svg = el('div', { class: 'gd-svg' }), info = el('div', { class: 'lw-stats' });
    root.append(svg, info);

    function sim(k, wv, fv, lstm) { // liefert Zustände h[0..T]
      const h = [0]; let c = 0;
      for (let t = 1; t <= T; t++) {
        const x = t === k ? 1 : 0;
        if (lstm) { c = fv * c + 0.9 * Math.tanh(1.5 * x); h.push(Math.tanh(c)); }
        else h.push(Math.tanh(wv * h[t - 1] + 1.5 * x));
      }
      return h;
    }
    function draw() {
      const lstm = mSel.value === 'lstm', wv = +wIn.value, fv = +fIn.value, k = +kIn.value;
      wLab.style.display = lstm ? 'none' : ''; fLab.style.display = lstm ? '' : 'none';
      wOut.textContent = fmt(wv); fOut.textContent = fmt(fv, 3); kOut.textContent = k;
      const h = sim(k, wv, fv, lstm);
      // Einfluss jedes Eingangs j auf den letzten Zustand: numerische Ableitung dh_T/dx_j (bei x = Ereignisfolge)
      // (linearisiert um die Ruhelage ohne Eingang: so sieht man den reinen Abklingfaktor je Schritt)
      const eps = 1e-6, infl = [];
      for (let j = 1; j <= T; j++) {
        const hh = [0]; let c = 0;
        for (let t = 1; t <= T; t++) {
          const x = t === j ? eps : 0;
          if (lstm) { c = fv * c + 0.9 * Math.tanh(1.5 * x); hh.push(Math.tanh(c)); } else hh.push(Math.tanh(wv * hh[t - 1] + 1.5 * x));
        }
        infl.push(Math.abs(hh[T]) / eps);
      }
      const W = 640, H1 = 120, H2 = 110, X0 = 46, dx = (W - X0 - 10) / T;
      const X = t => X0 + (t - 0.5) * dx;
      let s = `<svg viewBox="0 0 ${W} ${H1 + H2 + 56}" class="gd-plot">`;
      // oben: Eingang und Zustand
      const y1 = v => 14 + (1 - (v + 0.1) / 1.2) * (H1 - 20);
      s += `<line x1="${X0}" x2="${W - 10}" y1="${y1(0)}" y2="${y1(0)}" class="ax"/>`;
      s += `<text x="4" y="${y1(1) + 4}" class="lb">1</text><text x="4" y="${y1(0) + 4}" class="lb">0</text>`;
      s += `<rect x="${X(k) - dx * 0.35}" y="${y1(1)}" width="${dx * 0.7}" height="${y1(0) - y1(1)}" class="rain"/>`;
      s += `<polyline class="hl" points="${h.slice(1).map((v, t) => `${X(t + 1).toFixed(1)},${y1(v).toFixed(1)}`).join(' ')}"/>`;
      s += `<text x="${W - 12}" y="16" class="lg" text-anchor="end"><tspan class="tb">▮ ${L('Regen (Eingang)', 'rain (input)')}</tspan>  <tspan class="tr">— ${L('Zustand', 'state')} ${lstm ? 'h = tanh(c)' : 'h'}</tspan></text>`;
      // unten: Einfluss (log)
      const top = H1 + 22, lo = -6, hi = 2, y2 = v => top + (1 - (Math.min(Math.max(Math.log10(v + 1e-12), lo), hi) - lo) / (hi - lo)) * H2;
      [2, 0, -2, -4, -6].forEach(e => { s += `<line x1="${X0}" x2="${W - 10}" y1="${y2(10 ** e)}" y2="${y2(10 ** e)}" class="gr"/><text x="4" y="${y2(10 ** e) + 4}" class="lb">${e === 0 ? '1' : '10^' + e}</text>`; });
      infl.forEach((v, i) => { const yy = y2(v); s += `<rect x="${X(i + 1) - dx * 0.35}" y="${yy}" width="${dx * 0.7}" height="${Math.max(0, top + H2 - yy)}" class="${i + 1 === k ? 'ib ev' : 'ib'}"/>`; });
      s += `<text x="${W - 12}" y="${top + 6}" class="lg" text-anchor="end">${L('Einfluss einer Eingabe an Tag j auf den Zustand an Tag 40 (log)', 'influence of an input on day j on the state on day 40 (log)')}</text>`;
      for (let t = 5; t <= T; t += 5) s += `<text x="${X(t)}" y="${top + H2 + 14}" class="lb" text-anchor="middle">${t}</text>`;
      s += `<text x="${X0}" y="${top + H2 + 28}" class="lb">${L('Tag', 'day')}</text></svg>`;
      svg.innerHTML = s;
      const back = T - k, old = infl[0];
      const sci = v => (v >= 0.01 ? fmt(v, 2) : v < 1e-9 ? '≈ 0' : v.toExponential(1).replace('.', DE ? ',' : '.').replace('e-', ' · 10^-').replace('e+', ' · 10^'));
      info.innerHTML = `<span>${L('Spur des Regens an Tag 40', 'trace of the rain on day 40')}: <b>h = ${fmt(h[T], 3)}</b></span>` +
        `<span>${L('Einfluss des Regens', 'influence of the rain')} (${back} ${L('Tage zurück', 'days back')}): <b>${sci(infl[k - 1])}</b></span>` +
        `<span>${L('Einfluss von Tag 1', 'influence of day 1')}: <b>${sci(old)}</b></span>`;
      root.setAttribute('data-ki-state', `${lstm ? 'LSTM' : 'RNN'}, ${lstm ? 'f=' + fv : 'w=' + wv}, ${L('Regen an Tag', 'rain on day')} ${k}; ` +
        `${L('Zustand an Tag 40', 'state on day 40')} h=${fmt(h[T], 3)}; ${L('Einfluss des Regens auf Tag 40', 'influence of the rain on day 40')}: ${infl[k - 1].toExponential(2)}; ${L('Einfluss von Tag 1', 'influence of day 1')}: ${old.toExponential(2)}`);
    }
    [mSel, wIn, fIn, kIn].forEach(i => { i.addEventListener('input', draw); i.addEventListener('change', draw); });
    guard(root); draw();
  }

  // ======================================================================= 2) Embedding-Raum
  const WORDS = [ // [de, en, x, y, Gruppe]
    ['Sau', 'sow', 0.4, 1.6, 0], ['Eber', 'boar', 1.5, 1.1, 0], ['Ferkel', 'piglet', 0.4, 2.8, 0],
    ['Kuh', 'cow', 2.5, 1.9, 0], ['Bulle', 'bull', 3.6, 1.4, 0], ['Kalb', 'calf', 2.5, 3.1, 0],
    ['Huhn', 'hen', 4.6, 2.2, 0], ['Hahn', 'rooster', 5.7, 1.7, 0], ['Küken', 'chick', 4.6, 3.4, 0],
    ['Weizen', 'wheat', -3.0, 2.6, 1], ['Gerste', 'barley', -3.7, 2.0, 1], ['Roggen', 'rye', -2.4, 3.3, 1],
    ['Mais', 'maize', -4.1, 1.0, 1], ['Raps', 'rapeseed', -2.9, 1.2, 1], ['Kartoffel', 'potato', -4.3, 0.1, 1],
    ['Traktor', 'tractor', -2.7, -2.7, 2], ['Mähdrescher', 'combine', -1.8, -3.4, 2], ['Pflug', 'plough', -3.6, -2.0, 2],
    ['Feldspritze', 'sprayer', -1.9, -1.8, 2], ['Drohne', 'drone', -0.6, -3.6, 2],
    ['Regen', 'rain', 3.0, -2.4, 3], ['Hagel', 'hail', 3.9, -1.7, 3], ['Frost', 'frost', 2.2, -3.2, 3],
    ['Sonne', 'sun', 4.6, -0.7, 3], ['Dürre', 'drought', 5.0, -1.6, 3],
  ].map(([de, en, x, y, g]) => ({ w: DE ? de : en, x, y, g }));
  const GCOL = ['#E67E22', '#1f9d6b', '#2F6FDF', '#00B0F0'];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  function embedding(root) {
    const ds = root.dataset, names = WORDS.map(w => [w.w, w.w]);
    const mode = sel([['nachbarn', L('nächste Nachbarn', 'nearest neighbours')], ['analogie', L('Analogie A − B + C', 'analogy A − B + C')]], ds.modus || 'nachbarn');
    const w0 = sel(names, ds.wort || WORDS[0].w);
    const a = sel(names, WORDS[4].w), b = sel(names, WORDS[3].w), c = sel(names, WORDS[0].w);
    const lw = lab(L('Wort', 'word'), w0), la = el('span', { class: 'em-ana' }, [lab('A', a), el('b', {}, ['−']), lab('B', b), el('b', {}, ['+']), lab('C', c)]);
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Modus', 'mode'), mode), lw, la]));
    const box = el('div', { class: 'em-box' }), plot = el('div', { class: 'em-plot' }), side = el('div', { class: 'em-side' });
    box.append(plot, side); root.append(box);
    const W = 520, H = 340, S = 40, cx = 240, cy = H / 2;
    const P = (x, y) => [cx + x * S, cy - y * S];
    const vec = n => { const o = WORDS.find(w => w.w === n); return [o.x, o.y]; };
    function rank(v, excl = []) { return WORDS.filter(w => !excl.includes(w.w)).map(w => ({ w: w.w, s: dist(v, [w.x, w.y]) })).sort((p, q) => p.s - q.s); }
    function draw() {
      const ana = mode.value === 'analogie';
      lw.style.display = ana ? 'none' : ''; la.style.display = ana ? '' : 'none';
      let s = `<svg viewBox="0 0 ${W} ${H}"><line x1="0" x2="${W}" y1="${cy}" y2="${cy}" class="ax"/><line y1="0" y2="${H}" x1="${cx}" x2="${cx}" class="ax"/>`;
      let hl = [], txt = '', st = '';
      if (!ana) {
        const v = vec(w0.value), r = rank(v, [w0.value]).slice(0, 4);
        const [x0, y0] = P(...v);
        s += `<line x1="${cx}" y1="${cy}" x2="${x0}" y2="${y0}" class="vq"/>`;
        r.forEach((o, i) => { const [x, y] = P(...vec(o.w)); s += `<line x1="${x0}" y1="${y0}" x2="${x}" y2="${y}" class="nb" style="opacity:${1 - i * 0.2}"/>`; });
        hl = [w0.value, ...r.map(o => o.w)];
        txt = `<b>${L('Nächste Wörter zu', 'nearest words to')} „${esc(w0.value)}“</b><table>` + r.map(o => `<tr><td>${esc(o.w)}</td><td>${fmt(o.s, 3)}</td></tr>`).join('') + `</table>` +
          `<p class="em-note">${L('Zahl = Abstand im Raum (klein = ähnlich). Echte Systeme messen meist den Winkel (Kosinus-Ähnlichkeit, Kapitel 10); in 2 Dimensionen ist der Abstand anschaulicher.', 'number = distance in the space (small = similar). Real systems usually measure the angle (cosine similarity, chapter 10); in 2 dimensions distance is easier to see.')}</p>`;
        st = `${L('Nachbarn von', 'neighbours of')} ${w0.value}: ` + r.map(o => `${o.w} ${fmt(o.s, 3)}`).join(', ');
      } else {
        const va = vec(a.value), vb = vec(b.value), vc = vec(c.value), v = [va[0] - vb[0] + vc[0], va[1] - vb[1] + vc[1]];
        const r = rank(v, [a.value, b.value, c.value]).slice(0, 3);
        const [xa, ya] = P(...va), [xb, yb] = P(...vb), [xc, yc] = P(...vc), [xv, yv] = P(...v);
        s += `<line x1="${xb}" y1="${yb}" x2="${xa}" y2="${ya}" class="an" marker-end="url(#emA)"/><line x1="${xc}" y1="${yc}" x2="${xv}" y2="${yv}" class="an" marker-end="url(#emA)"/>`;
        s += `<text x="${xv + 9}" y="${yv - 9}" class="em-star">★</text>`;
        hl = [a.value, b.value, c.value, r[0].w];
        txt = `<b>${esc(a.value)} − ${esc(b.value)} + ${esc(c.value)} ≈</b><table>` + r.map((o, i) => `<tr${i ? '' : ' class="best"'}><td>${esc(o.w)}</td><td>${fmt(o.s, 3)}</td></tr>`).join('') + `</table>` +
          `<p class="em-note">${L('Der rote Pfeil B → A wird an C angesetzt. Gesucht ist das Wort, das der Spitze ★ am nächsten liegt (ohne A, B, C). Zahl = Abstand.', 'The red arrow B → A is attached to C. We look for the word closest to the tip ★ (excluding A, B, C). Number = distance.')}</p>`;
        st = `${a.value} − ${b.value} + ${c.value} ≈ ` + r.map(o => `${o.w} ${fmt(o.s, 3)}`).join(', ');
      }
      s += `<defs><marker id="emA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0L10,5L0,10z" fill="#D62728"/></marker></defs>`;
      WORDS.forEach(o => { const [x, y] = P(o.x, o.y), on = hl.includes(o.w);
        s += `<g class="em-pt${on ? ' on' : ''}" data-w="${esc(o.w)}"><circle cx="${x}" cy="${y}" r="${on ? 6 : 4.5}" fill="${GCOL[o.g]}"/><text x="${x + 7}" y="${y - 6}">${esc(o.w)}</text></g>`; });
      s += `<text x="${W - 6}" y="${H - 6}" class="lb" text-anchor="end">${L('2 statt z. B. 4096 Dimensionen (Spielzeugbeispiel)', '2 instead of e.g. 4096 dimensions (toy example)')}</text></svg>`;
      plot.innerHTML = s; side.innerHTML = txt;
      plot.querySelectorAll('.em-pt').forEach(g => g.onclick = () => {
        const t = mode.value === 'analogie' ? c : w0; t.value = g.dataset.w; t.dispatchEvent(new Event('change', { bubbles: true })); });
      root.setAttribute('data-ki-state', st);
    }
    [mode, w0, a, b, c].forEach(i => i.addEventListener('change', draw));
    guard(root); draw();
  }

  // ======================================================================= 3) Attention
  const SENT = DE ? [
    { t: ['Der', 'Traktor', 'zieht', 'die', 'Spritze,', 'weil', 'sie', 'voll', 'ist.'], subj: 1, verb: 2, obj: 4, conj: 5, pron: 6, adj: 7, cop: 8, ref: 4, art: [[0, 1], [3, 4]] },
    { t: ['Der', 'Traktor', 'zieht', 'die', 'Spritze,', 'weil', 'er', 'stark', 'ist.'], subj: 1, verb: 2, obj: 4, conj: 5, pron: 6, adj: 7, cop: 8, ref: 1, art: [[0, 1], [3, 4]] },
    { t: ['Die', 'Katze', 'jagt', 'die', 'Maus,', 'weil', 'sie', 'hungrig', 'ist.'], subj: 1, verb: 2, obj: 4, conj: 5, pron: 6, adj: 7, cop: 8, ref: 1, art: [[0, 1], [3, 4]] },
  ] : [
    { t: ['The', 'tractor', 'pulls', 'the', 'sprayer', 'because', 'it', 'is', 'full.'], subj: 1, verb: 2, obj: 4, conj: 5, pron: 6, cop: 7, adj: 8, ref: 4, art: [[0, 1], [3, 4]] },
    { t: ['The', 'tractor', 'pulls', 'the', 'sprayer', 'because', 'it', 'is', 'powerful.'], subj: 1, verb: 2, obj: 4, conj: 5, pron: 6, cop: 7, adj: 8, ref: 1, art: [[0, 1], [3, 4]] },
    { t: ['The', 'cat', 'chases', 'the', 'mouse', 'because', 'it', 'is', 'hungry.'], subj: 1, verb: 2, obj: 4, conj: 5, pron: 6, cop: 7, adj: 8, ref: 1, art: [[0, 1], [3, 4]] },
  ];
  function logits(s, head) {
    const n = s.t.length, M = Array.from({ length: n }, () => new Array(n).fill(0));
    const add = (i, j, v) => { if (i >= 0 && j >= 0 && i < n && j < n) M[i][j] += v; };
    if (head === 'bezug') {
      for (let i = 0; i < n; i++) add(i, i, 1);
      s.art.forEach(([a, nn]) => { add(a, nn, 3); add(nn, a, 0.5); });
      add(s.subj, s.verb, 2); add(s.obj, s.verb, 2); add(s.obj, s.subj, 1);
      add(s.verb, s.subj, 2.5); add(s.verb, s.obj, 2.5);
      add(s.conj, s.verb, 1.5); add(s.conj, s.pron, 1.5);
      const other = s.ref === s.subj ? s.obj : s.subj;
      add(s.pron, s.ref, 4); add(s.pron, other, 1.5); add(s.pron, s.adj, 1.8);
      add(s.adj, s.pron, 2.5); add(s.adj, s.ref, 3);
      add(s.cop, s.pron, 2); add(s.cop, s.adj, 2.5);
    } else if (head === 'vorher') {
      for (let i = 0; i < n; i++) { add(i, i - 1, 4); add(i, i, 1); } add(0, 0, 3);
    } else {
      for (let i = 0; i < n; i++) { add(i, 0, 2.5); add(i, s.verb, 2); add(i, i, 0.5); }
    }
    return M;
  }
  function weights(s, head, causal, sharp) {
    const M = logits(s, head), n = M.length;
    return M.map((row, i) => { const z = row.map((v, j) => (causal && j > i ? -Infinity : v * sharp)); const m = Math.max(...z);
      const e = z.map(v => (v === -Infinity ? 0 : Math.exp(v - m))), S = e.reduce((p, q) => p + q, 0); return e.map(v => v / S); });
  }
  function attention(root) {
    const ds = root.dataset;
    const sSel = sel(SENT.map((s, i) => [i, s.t.join(' ')]), ds.satz ?? 0);
    const hSel = sel([['bezug', L('Kopf 1: Bezüge', 'head 1: references')], ['vorher', L('Kopf 2: vorheriges Wort', 'head 2: previous word')],
      ['satz', L('Kopf 3: Satzanfang & Verb', 'head 3: sentence start & verb')], ['mittel', L('Mittel aller Köpfe', 'average of all heads')]], ds.kopf || 'bezug');
    const mSel = sel([['voll', L('bidirektional (Encoder)', 'bidirectional (encoder)')], ['kausal', L('kausal (Decoder)', 'causal (decoder)')]], ds.maske || 'voll');
    const shIn = el('input', { type: 'range', min: 0.2, max: 2.5, step: 0.05, value: ds.schaerfe ?? 1 }), shOut = el('b');
    const cur = el('input', { type: 'hidden', value: ds.token ?? '' });
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Satz', 'sentence'), sSel), lab(L('Kopf', 'head'), hSel), lab(L('Maske', 'mask'), mSel), slider(L('Schärfe ', 'sharpness '), shIn, shOut), cur]));
    const row = el('div', { class: 'at-row' }), box = el('div', { class: 'at-box' }), mat = el('div', { class: 'at-mat' }), side = el('div', { class: 'at-side' });
    box.append(mat, side); root.append(row, box);
    function W() {
      const s = SENT[+sSel.value], c = mSel.value === 'kausal', sh = +shIn.value;
      if (hSel.value !== 'mittel') return weights(s, hSel.value, c, sh);
      const A = ['bezug', 'vorher', 'satz'].map(h => weights(s, h, c, sh));
      return A[0].map((r, i) => r.map((_, j) => (A[0][i][j] + A[1][i][j] + A[2][i][j]) / 3));
    }
    function draw() {
      const s = SENT[+sSel.value], n = s.t.length;
      let q = cur.value === '' ? s.pron : Math.min(+cur.value, n - 1);
      const A = W(), w = A[q];
      shOut.textContent = fmt(+shIn.value);
      row.innerHTML = s.t.map((t, j) => `<span class="at-tok${j === q ? ' q' : ''}" data-j="${j}" style="background:rgba(230,126,34,${j === q ? 1 : (w[j] * 0.95).toFixed(3)})">` +
        `${esc(t)}<small>${j === q ? 'Query' : fmt(w[j] * 100, 0) + ' %'}</small></span>`).join('');
      const cs = 26;
      let m = `<table><tr><td></td>${s.t.map((t, j) => `<th class="c"><span>${esc(t)}</span></th>`).join('')}</tr>`;
      A.forEach((r, i) => { m += `<tr${i === q ? ' class="q"' : ''} data-i="${i}"><th>${esc(s.t[i])}</th>` +
        r.map(v => `<td style="background:rgba(230,126,34,${v.toFixed(3)})" title="${fmt(v * 100, 1)} %"></td>`).join('') + '</tr>'; });
      mat.innerHTML = m + '</table>';
      const top = w.map((v, j) => [v, j]).sort((x, y) => y[0] - x[0]).slice(0, 3);
      side.innerHTML = `<b>${L('Neuer Vektor für', 'new vector for')} „${esc(s.t[q])}“ =</b><div class="at-sum">` +
        top.map(([v, j]) => `${fmt(v, 2)} · <i>V</i>(${esc(s.t[j].replace(/[,.]$/, ''))})`).join(' + ') + ' + …</div>' +
        `<p class="em-note">${L('Zeile = Query (wer fragt), Spalte = Key (wer antwortet). Jede Zeile summiert sich zu 100 %. Klicken Sie auf ein Wort oder eine Zeile.',
          'row = query (who asks), column = key (who answers). Every row sums to 100 %. Click a word or a row.')}</p>`;
      row.querySelectorAll('.at-tok').forEach(x => x.onclick = () => { cur.value = x.dataset.j; fire(cur); });
      mat.querySelectorAll('tr[data-i]').forEach(x => x.onclick = () => { cur.value = x.dataset.i; fire(cur); });
      root.setAttribute('data-ki-state', `${L('Satz', 'sentence')}: "${s.t.join(' ')}", ${hSel.options[hSel.selectedIndex].text}, ${mSel.options[mSel.selectedIndex].text}, ` +
        `${L('Schärfe', 'sharpness')} ${shIn.value}; Query "${s.t[q]}": ` + w.map((v, j) => `${s.t[j]} ${fmt(v * 100, 0)} %`).join(', '));
    }
    sSel.addEventListener('change', () => { cur.value = ''; draw(); });
    [hSel, mSel].forEach(i => i.addEventListener('change', draw));
    [shIn, cur].forEach(i => i.addEventListener('input', draw));
    guard(root); draw();
  }

  window.SEQWIDGETS = { gedaechtnis, embedding, attention };
  Object.assign(window.NN_WIDGETS = window.NN_WIDGETS || {}, window.SEQWIDGETS);   // bei widgets.js anmelden
})();
