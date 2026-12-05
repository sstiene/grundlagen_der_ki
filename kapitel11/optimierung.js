/* Quantisierungs-Widget für Kapitel 11: Werte eines Tensors (Gewichte oder ReLU-Aktivierungen) werden auf b Bit
 * abgebildet. Zeigt Histogramm mit Quantisierungsstufen, Kennlinie, Fehler (RMSE, SQNR), Anteil abgeschnittener Werte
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
    out: 'Ausreißer im Tensor', hist: 'Verteilung der Werte · orange: Quantisierungsstufen · grau: abgeschnitten',
    curve: 'Kennlinie: Originalwert → quantisierter Wert', levels: 'Stufen', used: 'genutzt', rmse: 'Fehler (RMSE) gesamt', core: 'ohne Ausreißer',
    sqnr: 'Signal-Rausch-Abstand', clipped: 'abgeschnitten', size: 'Modell mit 3 Mio. Parametern',
    note: 'SQNR: je zusätzlichem Bit etwa +6 dB. Ob die Genauigkeit des Modells reicht, zeigt nur die Messung auf Validierungsdaten.',
  } : {
    bits: 'Bit width', tensor: 'Tensor', w: 'weights (centred at 0)', a: 'activations after ReLU (≥ 0)',
    scheme: 'Scheme', sym: 'symmetric', asym: 'asymmetric (with zero point)', clip: 'Value range (clipping)',
    out: 'outliers in the tensor', hist: 'Distribution of values · orange: quantisation levels · grey: clipped',
    curve: 'Transfer curve: original value → quantised value', levels: 'levels', used: 'used', rmse: 'Error (RMSE) overall', core: 'without outliers',
    sqnr: 'Signal-to-quantisation-noise ratio', clipped: 'clipped', size: 'Model with 3 M parameters',
    note: 'SQNR: roughly +6 dB per additional bit. Whether the model is still accurate enough can only be shown by measuring on validation data.',
  };
  const fmt = (v, d = 2) => (isFinite(v) ? v.toFixed(d) : '–').replace('.', DE ? ',' : '.');

  function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function makeData(kind, outliers) {
    const r = rng(kind === 'w' ? 11 : 23), n = 4000, x = new Float64Array(n + (outliers ? 10 : 0));
    for (let i = 0; i < n; i++) x[i] = kind === 'w' ? 0.05 * gauss(r) : Math.max(0, 0.6 * gauss(r) + 0.15);
    if (outliers) for (let i = 0; i < 10; i++) x[n + i] = kind === 'w' ? (i % 2 ? 1 : -1) * (0.45 + 0.3 * r()) : 4 + 3 * r();
    return x;
  }

  function quantisierung(root) {
    const ds = root.dataset;
    const st = { bits: +(ds.bits ?? 4), kind: ds.tensor ?? 'w', scheme: ds.scheme ?? 'sym', clip: +(ds.clip ?? 1), out: (ds.outlier ?? '1') === '1' };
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
    const c1 = el('canvas', { width: 650, height: 270 }), c2 = el('canvas', { width: 330, height: 270 });
    const stats = el('div', { class: 'qz-stats' });
    root.append(ctrl, el('div', { class: 'qz-plots' }, [
      el('div', {}, [el('div', { class: 'qz-cap' }, [T.hist]), c1]),
      el('div', {}, [el('div', { class: 'qz-cap' }, [T.curve]), c2])]), stats, el('div', { class: 'qz-note' }, [T.note]));

    let data = null, dataKey = '';
    function draw() {
      st.bits = BITS[+bitIn.value]; st.clip = +clipIn.value; st.kind = kindSel.value; st.scheme = schSel.value; st.out = outCb.checked;
      bitOut.textContent = st.bits + ' Bit'; clipOut.textContent = Math.round(st.clip * 100) + ' %';
      const key = st.kind + st.out; if (key !== dataKey) { data = makeData(st.kind, st.out); dataKey = key; }
      let mn = Infinity, mx = -Infinity; for (const v of data) { if (v < mn) mn = v; if (v > mx) mx = v; }
      // Quantisierungsparameter
      let lo, hi, scale, z, qmin, qmax;
      if (st.scheme === 'sym') {
        const a = Math.max(Math.abs(mn), Math.abs(mx)) * st.clip;
        qmax = 2 ** (st.bits - 1) - 1; qmin = -qmax; scale = a / qmax; z = 0; lo = -a; hi = a;
      } else {
        lo = mn * st.clip; hi = mx * st.clip; if (lo > 0) lo = 0;
        qmin = 0; qmax = 2 ** st.bits - 1; scale = (hi - lo) / qmax; z = Math.round(-lo / scale);
      }
      const Q = v => { let q = Math.round(v / scale) + z; q = Math.min(qmax, Math.max(qmin, q)); return (q - z) * scale; };
      let se = 0, sig = 0, nclip = 0, seCore = 0; const used = new Set();
      data.forEach((v, i) => { const d = Q(v) - v; se += d * d; sig += v * v; if (i < 4000) seCore += d * d;
        if (v < lo - scale / 2 || v > hi + scale / 2) nclip++; used.add(Math.round(Q(v) / scale)); });
      const rmse = Math.sqrt(se / data.length), rmseCore = Math.sqrt(seCore / 4000), sqnr = 10 * Math.log10(sig / Math.max(se, 1e-30));
      const levels = Math.min(2 ** st.bits, 65536);
      // Histogramm
      const g = c1.getContext('2d'), W = c1.width, H = c1.height, P = 28;
      g.clearRect(0, 0, W, H);
      const xmin = st.kind === 'w' ? Math.min(mn, -0.25) : -0.3, xmax = st.kind === 'w' ? Math.max(mx, 0.25) : Math.max(mx, 3);
      const px = v => P + (v - xmin) / (xmax - xmin) * (W - 2 * P);
      const nb = 120, bins = new Array(nb).fill(0);
      for (const v of data) { const b = Math.floor((v - xmin) / (xmax - xmin) * nb); if (b >= 0 && b < nb) bins[b]++; }
      const bmax = Math.max(...bins.slice(st.kind === 'a' ? 1 : 0)) || 1;
      g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(P, 4, px(lo) - P, H - P - 4); g.fillRect(px(hi), 4, W - P - px(hi), H - P - 4);
      for (let b = 0; b < nb; b++) {
        const h = Math.min(1, bins[b] / bmax) * (H - P - 14); const x0 = px(xmin + b / nb * (xmax - xmin));
        g.fillStyle = '#2F6FDF'; g.fillRect(x0, H - P - h, (W - 2 * P) / nb - 0.5, h);
        if (bins[b] > 0 && h < 2) { g.fillStyle = '#D62728'; g.fillRect(x0, H - P - 5, 2.5, 5); }
      }
      if (levels <= 256) {
        g.strokeStyle = 'rgba(230,126,34,0.85)'; g.lineWidth = levels > 64 ? 0.5 : 1.2;
        for (let q = qmin; q <= qmax; q++) { const x = px((q - z) * scale); if (x < P || x > W - P) continue; g.beginPath(); g.moveTo(x, 6); g.lineTo(x, H - P); g.stroke(); }
      } else { g.fillStyle = 'rgba(230,126,34,0.25)'; g.fillRect(px(lo), 6, px(hi) - px(lo), H - P - 6); }
      g.strokeStyle = '#333'; g.lineWidth = 1; g.beginPath(); g.moveTo(P, H - P); g.lineTo(W - P, H - P); g.stroke();
      g.fillStyle = '#333'; g.font = '12px Arial'; g.textAlign = 'center';
      [xmin, 0, xmax].forEach(v => g.fillText(fmt(v, 2), px(v), H - P + 15));
      // Kennlinie
      const k = c2.getContext('2d'), W2 = c2.width, H2 = c2.height, Q2 = 30;
      k.clearRect(0, 0, W2, H2);
      const a0 = st.kind === 'w' ? -Math.max(Math.abs(mn), Math.abs(mx)) : Math.min(0, mn), a1 = Math.max(Math.abs(mn), mx);
      const qx = v => Q2 + (v - a0) / (a1 - a0) * (W2 - Q2 - 10), qy = v => H2 - Q2 - (v - a0) / (a1 - a0) * (H2 - Q2 - 10);
      k.strokeStyle = '#ccc'; k.setLineDash([4, 4]); k.beginPath(); k.moveTo(qx(a0), qy(a0)); k.lineTo(qx(a1), qy(a1)); k.stroke(); k.setLineDash([]);
      k.strokeStyle = '#E67E22'; k.lineWidth = 2; k.beginPath();
      for (let i = 0; i <= 600; i++) { const v = a0 + i / 600 * (a1 - a0); const y = Q(v); i ? k.lineTo(qx(v), qy(y)) : k.moveTo(qx(v), qy(y)); }
      k.stroke();
      k.strokeStyle = '#333'; k.lineWidth = 1; k.beginPath(); k.moveTo(Q2, 6); k.lineTo(Q2, H2 - Q2); k.lineTo(W2 - 6, H2 - Q2); k.stroke();
      k.fillStyle = '#333'; k.font = '12px Arial'; k.textAlign = 'center'; k.fillText(DE ? 'Original' : 'original', (W2 + Q2) / 2, H2 - 8);
      k.save(); k.translate(12, (H2 - Q2) / 2); k.rotate(-Math.PI / 2); k.fillText(DE ? 'quantisiert' : 'quantised', 0, 0); k.restore();
      // Kennzahlen
      const mb = b => fmt(3e6 * b / 8 / 1e6, b < 8 ? 2 : 1) + ' MB';
      stats.innerHTML = `<span><b>${levels.toLocaleString(DE ? 'de-DE' : 'en-US')}</b> ${T.levels} (${used.size} ${T.used})</span>` +
        `<span>${T.rmse}: <b>${fmt(rmse, 4)}</b>${st.out ? ` · ${T.core}: <b>${fmt(rmseCore, 4)}</b>` : ''}</span><span>${T.sqnr}: <b>${fmt(sqnr, 1)} dB</b></span>` +
        `<span>${T.clipped}: <b>${(nclip / data.length * 100).toFixed(2).replace('.', DE ? ',' : '.')} %</b></span>` +
        `<span>${T.size}: FP32 ${mb(32)} → <b>${mb(st.bits)}</b></span>`;
      root.setAttribute('data-ki-state', `${T.bits}=${st.bits}, ${T.tensor}=${st.kind === 'w' ? T.w : T.a}, ${T.scheme}=${st.scheme === 'sym' ? T.sym : T.asym}, ` +
        `${T.clip}=${Math.round(st.clip * 100)} %, ${T.out}=${st.out ? (DE ? 'ja' : 'yes') : (DE ? 'nein' : 'no')} → ${levels} ${T.levels}, ${used.size} ${T.used}, ` +
        `RMSE=${fmt(rmse, 4)}${st.out ? ` (${T.core}: ${fmt(rmseCore, 4)})` : ''}, SQNR=${fmt(sqnr, 1)} dB, ${T.clipped}=${(nclip / data.length * 100).toFixed(2)} %`);
    }
    [bitIn, clipIn].forEach(i => i.addEventListener('input', draw));
    [kindSel, schSel, outCb].forEach(i => i.addEventListener('change', draw));
    root.addEventListener('keydown', e => e.stopPropagation());
    draw();
  }
  window.QUANTISIERUNG = quantisierung;
  (window.NN_WIDGETS = window.NN_WIDGETS || {}).quantisierung = quantisierung;   // bei widgets.js anmelden
})();
