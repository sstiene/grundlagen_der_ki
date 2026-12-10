/* Quantisierungs-Widget für Kapitel 11: Werte eines Tensors (Gewichte oder ReLU-Aktivierungen) werden auf b Bit
 * abgebildet. Zeigt Histogramm mit nummerierten Quantisierungsstufen und Legende, die Kennlinie auf derselben Skala,
 * die Rechnung x → q → x̂ für den Wert unter dem Mauszeiger, Fehler (RMSE, SQNR), Anteil abgeschnittener Werte
 * und den Speicherbedarf eines Beispielmodells. Reines JavaScript, läuft offline.
 * Verwendung:  ::: {.nn-widget data-widget="quantisierung" data-bits="4" data-outlier="1"}
 *              :::
 */
(function () {
  const LANG = (document.documentElement.lang || 'de').slice(0, 2);
  const DE = LANG === 'de';
  const T = DE ? {
    bits: 'Bitbreite', tensor: 'Tensor', w: 'Gewichte (um 0 verteilt)', a: 'Aktivierungen nach ReLU (≥ 0)',
    scheme: 'Schema', sym: 'symmetrisch', asym: 'asymmetrisch (mit Nullpunkt)', clip: 'Wertebereich (Clipping)',
    out: 'Ausreißer im Tensor',
    hist: 'Links: Wie sind die Werte verteilt, und wo liegen die Stufen?',
    curve: 'Rechts: Kennlinie – welcher Wert wird zu welchem?',
    lgHist: '<i style="color:#2F6FDF">■</i> Anzahl der Werte (Histogramm von 4000 Werten) · <i style="color:#D62728">▮</i> seltene Werte, zu wenige für einen sichtbaren Balken (z. B. Ausreißer) · <i style="color:#E67E22">│</i> Stufen mit ihrer Nummer q: nur diese Werte gibt es nach dem Quantisieren · <i style="color:#bbb">■</i> außerhalb des Wertebereichs: wird auf die äußerste Stufe gesetzt',
    lgCurve: '<i style="color:#E67E22">━</i> Kennlinie x → x̂ · <i style="color:#999">┅</i> ideal x̂ = x · <i style="color:#9cc3f5">■</i> hier liegen 99 % der Werte · <i style="color:#D62728">│</i> Fehler',
    hint: 'Maus über eines der Diagramme bewegen: Die Rechnung unten gilt für den Wert unter dem Mauszeiger.',
    axX: 'Wert x', axN: 'Anzahl', axQ: 'quantisiert x̂', axO: 'original x',
    levels: 'Stufen', used: 'genutzt', rmse: 'Fehler (RMSE) gesamt', core: 'ohne Ausreißer',
    sqnr: 'Signal-Rausch-Abstand', clipped: 'abgeschnitten', size: 'Modell mit 3 Mio. Parametern', err: 'Fehler', limited: 'auf den Rand begrenzt',
    note: 'SQNR: je zusätzlichem Bit etwa +6 dB. Ob die Genauigkeit des Modells reicht, zeigt nur die Messung auf Validierungsdaten.',
  } : {
    bits: 'Bit width', tensor: 'Tensor', w: 'weights (centred at 0)', a: 'activations after ReLU (≥ 0)',
    scheme: 'Scheme', sym: 'symmetric', asym: 'asymmetric (with zero point)', clip: 'Value range (clipping)',
    out: 'outliers in the tensor',
    hist: 'Left: how are the values distributed, and where are the levels?',
    curve: 'Right: transfer curve – which value becomes which?',
    lgHist: '<i style="color:#2F6FDF">■</i> number of values (histogram of 4000 values) · <i style="color:#D62728">▮</i> rare values, too few for a visible bar (e.g. outliers) · <i style="color:#E67E22">│</i> levels with their index q: only these values exist after quantisation · <i style="color:#bbb">■</i> outside the value range: set to the outermost level',
    lgCurve: '<i style="color:#E67E22">━</i> transfer curve x → x̂ · <i style="color:#999">┅</i> ideal x̂ = x · <i style="color:#9cc3f5">■</i> 99 % of the values lie here · <i style="color:#D62728">│</i> error',
    hint: 'Move the mouse over one of the plots: the calculation below applies to the value under the pointer.',
    axX: 'value x', axN: 'count', axQ: 'quantised x̂', axO: 'original x',
    levels: 'levels', used: 'used', rmse: 'Error (RMSE) overall', core: 'without outliers',
    sqnr: 'Signal-to-quantisation-noise ratio', clipped: 'clipped', size: 'Model with 3 M parameters', err: 'error', limited: 'limited to the edge',
    note: 'SQNR: roughly +6 dB per additional bit. Whether the model is still accurate enough can only be shown by measuring on validation data.',
  };
  const fmt = (v, d = 2) => (isFinite(v) ? v.toFixed(d) : '–').replace('.', DE ? ',' : '.');

  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  // Simulierter Tensor: 4000 normalverteilte Gewichte (σ = 0,05) bzw. ReLU-Aktivierungen, optional 10 Ausreißer am Ende
  function makeData(kind, outliers) {
    const r = rng(kind === 'w' ? 11 : 23), n = 4000, x = new Float64Array(n + (outliers ? 10 : 0));
    for (let i = 0; i < n; i++) x[i] = kind === 'w' ? 0.05 * gauss(r) : Math.max(0, 0.6 * gauss(r) + 0.15);
    if (outliers) for (let i = 0; i < 10; i++) x[n + i] = kind === 'w' ? (i % 2 ? 1 : -1) * (0.45 + 0.3 * r()) : 4 + 3 * r();
    return x;
  }

  function quantisierung(root) {
    const ds = root.dataset;
    const st = { bits: +(ds.bits ?? 4), kind: ds.tensor ?? 'w', scheme: ds.scheme ?? 'sym', clip: +(ds.clip ?? 1), out: (ds.outlier ?? '1') === '1', cur: null };
    const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) k === 'style' ? (e.style.cssText = v) : e.setAttribute(k, v); kids.forEach(c => e.append(c)); return e; };
    const BITS = [2, 3, 4, 5, 6, 8, 16];
    const bitIn = el('input', { type: 'range', min: 0, max: BITS.length - 1, step: 1, value: BITS.indexOf(st.bits) < 0 ? 2 : BITS.indexOf(st.bits) });
    const bitOut = el('b');
    const clipIn = el('input', { type: 'range', min: 0.1, max: 1, step: 0.01, value: st.clip });
    const clipOut = el('b');
    const sel = (opts, val) => { const s = el('select'); opts.forEach(([v, t]) => { const o = el('option', { value: v }, [t]); if (v === val) o.selected = true; s.append(o); }); return s; };
    const kindSel = sel([['w', T.w], ['a', T.a]], st.kind);
    const schSel = sel([['sym', T.sym], ['asym', T.asym]], st.scheme);
    const outCb = el('input', { type: 'checkbox' }); outCb.checked = st.out;
    const lab = (t, ...k) => el('label', { class: 'qz-sl' }, [el('span', {}, [t]), ...k]);
    const ctrl = el('div', { class: 'qz-ctrl' }, [
      lab(T.bits, bitIn, bitOut), lab(T.clip, clipIn, clipOut), lab(T.tensor, kindSel), lab(T.scheme, schSel),
      el('label', { class: 'qz-cb' }, [outCb, ' ' + T.out])]);
    const c1 = el('canvas', { width: 640, height: 250, style: 'cursor: crosshair;' }), c2 = el('canvas', { width: 330, height: 250, style: 'cursor: crosshair;' });
    const legend = html => { const d = el('div', { style: 'font-size: 11px; line-height: 1.35; color: #555; text-align: left;' }); d.innerHTML = html; return d; };
    const capSt = 'font-weight: bold; color: #333;';
    const rechnung = el('div', { style: 'font-size: 14px; text-align: center; margin-top: 4px; background: #fff7ec; border: 1px solid #f3c99a; border-radius: 8px; padding: 3px 10px;' });
    const stats = el('div', { class: 'qz-stats' });
    root.append(ctrl, el('div', { class: 'qz-plots' }, [
      el('div', { style: 'width: 640px;' }, [el('div', { class: 'qz-cap', style: capSt }, [T.hist]), c1, legend(T.lgHist)]),
      el('div', { style: 'width: 330px;' }, [el('div', { class: 'qz-cap', style: capSt }, [T.curve]), c2, legend(T.lgCurve)])]),
      rechnung, stats, el('div', { class: 'qz-note' }, [T.hint + ' ' + T.note]));

    let data = null, dataKey = '';
    function draw() {
      st.bits = BITS[+bitIn.value]; st.clip = +clipIn.value; st.kind = kindSel.value; st.scheme = schSel.value; st.out = outCb.checked;
      bitOut.textContent = st.bits + ' Bit'; clipOut.textContent = Math.round(st.clip * 100) + ' %';
      const key = st.kind + st.out; if (key !== dataKey) { data = makeData(st.kind, st.out); dataKey = key; st.cur = null; }
      if (st.cur === null) st.cur = st.kind === 'w' ? 0.04 : 0.5;
      let mn = Infinity, mx = -Infinity; for (const v of data) { if (v < mn) mn = v; if (v > mx) mx = v; }
      // Quantisierungsparameter (wie auf der vorigen Folie)
      let lo, hi, scale, z, qmin, qmax;
      if (st.scheme === 'sym') {
        const a = Math.max(Math.abs(mn), Math.abs(mx)) * st.clip;
        qmax = 2 ** (st.bits - 1) - 1; qmin = -qmax; scale = a / qmax; z = 0; lo = -a; hi = a;
      } else {
        lo = mn * st.clip; hi = mx * st.clip; if (lo > 0) lo = 0;
        qmin = 0; qmax = 2 ** st.bits - 1; scale = (hi - lo) / qmax; z = Math.round(-lo / scale);
      }
      const qOf = v => Math.min(qmax, Math.max(qmin, Math.round(v / scale) + z));
      const Q = v => (qOf(v) - z) * scale;
      let se = 0, sig = 0, nclip = 0, seCore = 0; const used = new Set();
      data.forEach((v, i) => { const d = Q(v) - v; se += d * d; sig += v * v; if (i < 4000) seCore += d * d;
        if (v < lo - scale / 2 || v > hi + scale / 2) nclip++; used.add(qOf(v)); });
      const rmse = Math.sqrt(se / data.length), rmseCore = Math.sqrt(seCore / 4000), sqnr = 10 * Math.log10(sig / Math.max(se, 1e-30));
      const levels = qmax - qmin + 1;
      const core = Array.from(data.slice(0, 4000)).sort((a, b) => a - b), p05 = core[20], p995 = core[3979];   // 99 % der Werte (ohne Ausreißer)
      // gemeinsame Achse für beide Diagramme
      const xmin = st.kind === 'w' ? Math.min(mn, -0.25) : -0.3, xmax = st.kind === 'w' ? Math.max(mx, 0.25) : Math.max(mx, 3);
      st.cur = Math.min(xmax, Math.max(xmin, st.cur));
      const cq = qOf(st.cur), cx = Q(st.cur);

      // ---------- links: Histogramm ----------
      const g = c1.getContext('2d'), W = c1.width, H = c1.height, P = 34, TOP = 20, BOT = 34;
      g.clearRect(0, 0, W, H);
      const px = v => P + (v - xmin) / (xmax - xmin) * (W - P - 10);
      const nb = 120, bins = new Array(nb).fill(0);
      for (const v of data) { const b = Math.floor((v - xmin) / (xmax - xmin) * nb); if (b >= 0 && b < nb) bins[b]++; }
      const bmax = Math.max(...bins.slice(st.kind === 'a' ? 1 : 0)) || 1;
      g.fillStyle = 'rgba(0,0,0,0.07)';
      if (px(lo) > P) g.fillRect(P, TOP, px(lo) - P, H - BOT - TOP);
      if (px(hi) < W - 10) g.fillRect(px(hi), TOP, W - 10 - px(hi), H - BOT - TOP);
      const bw = (W - P - 10) / nb;
      for (let b = 0; b < nb; b++) {
        const h = Math.min(1, bins[b] / bmax) * (H - BOT - TOP - 4); const x0 = px(xmin + b / nb * (xmax - xmin));
        g.fillStyle = '#2F6FDF'; g.fillRect(x0, H - BOT - h, bw - 0.5, h);
        if (bins[b] > 0 && h < 2) { g.fillStyle = '#D62728'; g.fillRect(x0, H - BOT - 7, 2.5, 7); }
      }
      if (levels <= 256) {
        g.strokeStyle = 'rgba(230,126,34,0.85)'; g.lineWidth = levels > 64 ? 0.5 : 1.2;
        let lastLab = -1e9; g.font = '10px Arial'; g.textAlign = 'center'; g.fillStyle = '#C0601A';
        for (let q = qmin; q <= qmax; q++) { const x = px((q - z) * scale); if (x < P || x > W - 10) continue;
          g.beginPath(); g.moveTo(x, TOP); g.lineTo(x, H - BOT); g.stroke();
          if (levels <= 64 && x - lastLab >= 16) { g.fillText(String(q), x, TOP - 6); lastLab = x; } }
      } else { g.fillStyle = 'rgba(230,126,34,0.25)'; g.fillRect(px(lo), TOP, px(hi) - px(lo), H - BOT - TOP); }
      // Cursor: Wert x und der Wert x̂, auf den er fällt
      g.strokeStyle = '#111'; g.lineWidth = 1.5; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(px(st.cur), TOP); g.lineTo(px(st.cur), H - BOT); g.stroke(); g.setLineDash([]);
      g.strokeStyle = '#E67E22'; g.lineWidth = 3; g.beginPath(); g.moveTo(px(cx), TOP); g.lineTo(px(cx), H - BOT); g.stroke();
      const ay = TOP + 14; g.strokeStyle = '#D62728'; g.fillStyle = '#D62728'; g.lineWidth = 2;
      if (Math.abs(px(cx) - px(st.cur)) > 3) { g.beginPath(); g.moveTo(px(st.cur), ay); g.lineTo(px(cx), ay); g.stroke();
        const dir = Math.sign(px(cx) - px(st.cur)); g.beginPath(); g.moveTo(px(cx), ay); g.lineTo(px(cx) - 7 * dir, ay - 4); g.lineTo(px(cx) - 7 * dir, ay + 4); g.fill(); }
      // Achsen
      g.strokeStyle = '#333'; g.lineWidth = 1; g.beginPath(); g.moveTo(P, TOP - 2); g.lineTo(P, H - BOT); g.lineTo(W - 10, H - BOT); g.stroke();
      g.fillStyle = '#333'; g.font = '12px Arial'; g.textAlign = 'center';
      const ticks = f => [xmin, 0, xmax].filter((v, i, t) => i !== 1 || (f(0) - f(xmin) > 34 && f(xmax) - f(0) > 34));   // 0 nur, wenn Platz ist
      ticks(px).forEach(v => g.fillText(fmt(v, 2), px(v), H - BOT + 14));
      g.fillText(T.axX, (W + P) / 2, H - 4);
      g.save(); g.translate(12, (H - BOT + TOP) / 2); g.rotate(-Math.PI / 2); g.fillText(T.axN, 0, 0); g.restore();

      // ---------- rechts: Kennlinie, gleiche Skala wie links ----------
      const k = c2.getContext('2d'), W2 = c2.width, H2 = c2.height, L2 = 44, B2 = 34, T2 = 8;
      k.clearRect(0, 0, W2, H2);
      const qx = v => L2 + (v - xmin) / (xmax - xmin) * (W2 - L2 - 8), qy = v => H2 - B2 - (v - xmin) / (xmax - xmin) * (H2 - B2 - T2);
      k.fillStyle = 'rgba(47,111,223,0.18)'; k.fillRect(qx(p05), T2, Math.max(2, qx(p995) - qx(p05)), H2 - B2 - T2);
      k.strokeStyle = '#999'; k.setLineDash([4, 4]); k.lineWidth = 1; k.beginPath(); k.moveTo(qx(xmin), qy(xmin)); k.lineTo(qx(xmax), qy(xmax)); k.stroke(); k.setLineDash([]);
      k.strokeStyle = '#E67E22'; k.lineWidth = 2; k.beginPath();
      for (let i = 0; i <= 800; i++) { const v = xmin + i / 800 * (xmax - xmin); const y = Q(v); i ? k.lineTo(qx(v), qy(y)) : k.moveTo(qx(v), qy(y)); }
      k.stroke();
      // Cursor: Punkt auf der Kennlinie, Hilfslinien, Fehler
      k.strokeStyle = '#111'; k.lineWidth = 1; k.setLineDash([3, 3]); k.beginPath();
      k.moveTo(qx(st.cur), H2 - B2); k.lineTo(qx(st.cur), qy(cx)); k.lineTo(L2, qy(cx)); k.stroke(); k.setLineDash([]);
      k.strokeStyle = '#D62728'; k.lineWidth = 3; k.beginPath(); k.moveTo(qx(st.cur), qy(st.cur)); k.lineTo(qx(st.cur), qy(cx)); k.stroke();
      k.fillStyle = '#111'; k.beginPath(); k.arc(qx(st.cur), qy(cx), 4, 0, 2 * Math.PI); k.fill();
      k.strokeStyle = '#333'; k.lineWidth = 1; k.beginPath(); k.moveTo(L2, T2); k.lineTo(L2, H2 - B2); k.lineTo(W2 - 8, H2 - B2); k.stroke();
      k.fillStyle = '#333'; k.font = '11px Arial'; k.textAlign = 'center';
      ticks(qx).forEach(v => k.fillText(fmt(v, 2), qx(v), H2 - B2 + 13));
      k.textAlign = 'right'; ticks(v => -qy(v)).forEach(v => k.fillText(fmt(v, 2), L2 - 4, qy(v) + 4));
      k.textAlign = 'center'; k.font = '12px Arial'; k.fillText(T.axO, (W2 + L2) / 2, H2 - 4);
      k.save(); k.translate(11, (H2 - B2) / 2); k.rotate(-Math.PI / 2); k.fillText(T.axQ, 0, 0); k.restore();

      // ---------- Rechnung für den Wert unter dem Mauszeiger ----------
      const raw = Math.round(st.cur / scale) + z, lim = raw !== cq;
      rechnung.innerHTML = `x = <b>${fmt(st.cur, 3)}</b> → q = round(x / s) + z = round(${fmt(st.cur / scale, 2)}) + ${z} = <b>${cq}</b>` +
        `${lim ? ` <span style="color:#c0392b">(${raw}, ${T.limited})</span>` : ''} → x̂ = (q − z) · s = <b>${fmt(cx, 3)}</b>` +
        ` · ${T.err} <b style="color:#c0392b">${fmt(Math.abs(cx - st.cur), 3)}</b>` +
        ` <span style="color:#777">&nbsp;(s = ${fmt(scale, 4)}, z = ${z}, q = ${qmin} … ${qmax})</span>`;

      // ---------- Kennzahlen ----------
      const mb = b => fmt(3e6 * b / 8 / 1e6, b < 8 ? 2 : 1) + ' MB';
      stats.innerHTML = `<span><b>${levels.toLocaleString(DE ? 'de-DE' : 'en-US')}</b> ${T.levels} (${used.size} ${T.used})</span>` +
        `<span>${T.rmse}: <b>${fmt(rmse, 4)}</b>${st.out ? ` · ${T.core}: <b>${fmt(rmseCore, 4)}</b>` : ''}</span><span>${T.sqnr}: <b>${fmt(sqnr, 1)} dB</b></span>` +
        `<span>${T.clipped}: <b>${(nclip / data.length * 100).toFixed(2).replace('.', DE ? ',' : '.')} %</b></span>` +
        `<span>${T.size}: FP32 ${mb(32)} → <b>${mb(st.bits)}</b></span>`;
      root.setAttribute('data-ki-state', `${T.bits}=${st.bits}, ${T.tensor}=${st.kind === 'w' ? T.w : T.a}, ${T.scheme}=${st.scheme === 'sym' ? T.sym : T.asym}, ` +
        `${T.clip}=${Math.round(st.clip * 100)} %, ${T.out}=${st.out ? (DE ? 'ja' : 'yes') : (DE ? 'nein' : 'no')} → s=${fmt(scale, 4)}, z=${z}, q=${qmin}…${qmax}, ` +
        `${levels} ${T.levels}, ${used.size} ${T.used}, RMSE=${fmt(rmse, 4)}${st.out ? ` (${T.core}: ${fmt(rmseCore, 4)})` : ''}, SQNR=${fmt(sqnr, 1)} dB, ` +
        `${T.clipped}=${(nclip / data.length * 100).toFixed(2)} %; Cursor x=${fmt(st.cur, 3)} → q=${cq} → x̂=${fmt(cx, 3)}`);
      root._qz = { xmin, xmax, P, W, L2, W2 };
    }
    // Mauszeiger (oder Finger) über einem Diagramm wählt den Wert x für die Rechnung
    const pick = (cv, left, right) => e => {
      const r = cv.getBoundingClientRect(), f = cv.width / r.width, x = (e.clientX - r.left) * f, m = root._qz;
      const a = left(m), b = right(m); if (x < a || x > b) return;
      st.cur = m.xmin + (x - a) / (b - a) * (m.xmax - m.xmin); draw();
    };
    c1.addEventListener('pointermove', pick(c1, m => m.P, m => m.W - 10));
    c2.addEventListener('pointermove', pick(c2, m => m.L2, m => m.W2 - 8));
    [bitIn, clipIn].forEach(i => i.addEventListener('input', draw));
    [kindSel, schSel, outCb].forEach(i => i.addEventListener('change', draw));
    root.addEventListener('keydown', e => e.stopPropagation());
    draw();
  }
  window.QUANTISIERUNG = quantisierung;
  (window.NN_WIDGETS = window.NN_WIDGETS || {}).quantisierung = quantisierung;   // bei widgets.js anmelden
})();
