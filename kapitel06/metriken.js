/* Schwellwert-Widget für Kapitel 6: zwei Score-Verteilungen (negativ/positiv), Schwellwert, Wahrheitsmatrix,
 * Metriken, ROC- und Precision-Recall-Kurve. Reines JavaScript, läuft offline.
 * Verwendung:  ::: {.nn-widget data-widget="schwellwert" data-d="2" data-prev="0.1" data-t="0.5"}
 *              :::
 * data-d: Trennschärfe (Abstand der Verteilungen), data-prev: Anteil Positiver, data-t: Schwellwert (Wahrscheinlichkeit)
 */
(function () {
  const LANG = (document.documentElement.lang || 'de').slice(0, 2);
  const T = LANG === 'de' ? {
    d: 'Trennschärfe des Modells', prev: 'Anteil Unkraut', t: 'Schwellwert', pos: 'Unkraut', neg: 'kein Unkraut',
    truth: 'Wahrheit', pred: 'Vorhersage', score: 'Score (Wahrscheinlichkeit für „Unkraut“)', n: 'von 1000 Bildausschnitten',
    acc: 'Accuracy', prec: 'Precision', rec: 'Recall', spec: 'Spezifität', f1: 'F1', ba: 'Balanced Accuracy', mcc: 'MCC',
    fpr: 'Falsch-Positiv-Rate', base: 'Raten', sum: (a) => `Das Modell sprüht ${a.pp}×: davon ${a.tp}× auf Unkraut, ${a.fp}× unnötig. ${a.fn} Unkräuter bleiben stehen.`,
    na: '–',
  } : {
    d: 'Separability of the model', prev: 'Share of weed', t: 'Threshold', pos: 'weed', neg: 'no weed',
    truth: 'Truth', pred: 'Prediction', score: 'score (probability of "weed")', n: 'of 1000 image patches',
    acc: 'Accuracy', prec: 'Precision', rec: 'Recall', spec: 'Specificity', f1: 'F1', ba: 'Balanced accuracy', mcc: 'MCC',
    fpr: 'False positive rate', base: 'guessing', sum: (a) => `The model sprays ${a.pp}×: ${a.tp}× on weeds, ${a.fp}× unnecessarily. ${a.fn} weeds are missed.`,
    na: '–',
  };
  const C = { tp: '#1f9d6b', fp: '#E67E22', fn: '#D62728', tn: '#2F6FDF' };
  const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x);
    const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; };
  const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
  const fmt = (v, d = 2) => (isFinite(v) ? v.toFixed(d) : T.na).replace('.', LANG === 'de' ? ',' : '.');

  function schwellwert(root) {
    const ds = root.dataset;
    const st = { d: +(ds.d ?? 2), prev: +(ds.prev ?? 0.1), t: +(ds.t ?? 0.5) };
    const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) k === 'style' ? (e.style.cssText = v) : e.setAttribute(k, v); kids.forEach(c => e.append(c)); return e; };
    function slider(label, min, max, step, key, show) {
      const out = el('b', {}, [show(st[key])]);
      const inp = el('input', { type: 'range', min, max, step, value: st[key] });
      inp.addEventListener('input', () => { st[key] = +inp.value; out.textContent = show(st[key]); draw(); });
      return el('label', { class: 'sw-sl' }, [el('span', {}, [label]), inp, out]);
    }
    const pct = v => (v * 100).toFixed(v < 0.1 ? 1 : 0).replace('.', LANG === 'de' ? ',' : '.') + ' %';
    const ctrl = el('div', { class: 'sw-ctrl' }, [
      slider(T.t, 0.01, 0.99, 0.01, 't', v => fmt(v)),
      slider(T.prev, 0.01, 0.5, 0.01, 'prev', pct),
      slider(T.d, 0, 4, 0.1, 'd', v => fmt(v, 1)),
    ]);
    const DW = 560, DH = 165, RW = 230;
    const dist = el('canvas', { width: DW * 2, height: DH * 2, style: `width:${DW}px;height:${DH}px` });
    const cm = el('div', { class: 'sw-cm' }), met = el('div', { class: 'sw-met' }), sum = el('div', { class: 'sw-sum' });
    const roc = el('canvas', { width: RW * 2, height: RW * 2, style: `width:${RW}px;height:${RW}px` });
    const pr = el('canvas', { width: RW * 2, height: RW * 2, style: `width:${RW}px;height:${RW}px` });
    root.classList.add('sw');
    root.append(el('div', { class: 'sw-wrap' }, [
      el('div', { class: 'sw-left' }, [ctrl, dist, el('div', { class: 'sw-row' }, [cm, met]), sum]),
      el('div', { class: 'sw-right' }, [roc, pr])]));
    root.addEventListener('keydown', e => { if (e.target.matches('input')) e.stopPropagation(); });

    // Modell: Scores im Logit-Raum, negativ ~ N(-d/2, 1), positiv ~ N(d/2, 1); Wahrscheinlichkeit = Sigmoid(Score)
    const rates = zt => ({ tpr: 1 - Phi(zt - st.d / 2), fpr: 1 - Phi(zt + st.d / 2) });
    function counts() {
      const P = Math.round(1000 * st.prev), N = 1000 - P, zt = Math.log(st.t / (1 - st.t)), r = rates(zt);
      const tp = Math.round(P * r.tpr), fp = Math.round(N * r.fpr);
      return { P, N, tp, fn: P - tp, fp, tn: N - fp };
    }
    function curve() {      // ROC/PR über alle Schwellwerte
      const pts = []; for (let z = 8; z >= -8; z -= 0.05) { const r = rates(z); pts.push(r); }
      return pts;
    }
    function axes(ctx, W, xl, yl) {
      ctx.strokeStyle = '#999'; ctx.lineWidth = 1; ctx.strokeRect(30, 6, W - 36, W - 36);
      ctx.fillStyle = '#555'; ctx.font = '11px Arial'; ctx.textAlign = 'center'; ctx.fillText(xl, 30 + (W - 36) / 2, W - 6);
      ctx.save(); ctx.translate(11, 6 + (W - 36) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(yl, 0, 0); ctx.restore();
      ctx.fillText('0', 30, W - 18); ctx.fillText('1', W - 6, W - 18); ctx.textAlign = 'right'; ctx.fillText('1', 27, 14);
    }
    function draw() {
      const c = counts(), zt = Math.log(st.t / (1 - st.t));
      // --- Verteilungen (Höhe proportional zur Klassengröße)
      let ctx = dist.getContext('2d'); ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, DW, DH);
      const z0 = -6, z1 = 6, X = z => (z - z0) / (z1 - z0) * DW, B = DH - 24;
      const g = (z, m) => Math.exp(-0.5 * (z - m) ** 2) / Math.sqrt(2 * Math.PI);
      const sc = (B - 10) / (0.4 * Math.max(1 - st.prev, st.prev));
      const band = (m, w, left, col) => {
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(X(left ? z0 : zt), B);
        for (let z = left ? z0 : zt; z <= (left ? zt : z1); z += 0.04) ctx.lineTo(X(z), B - w * g(z, m) * sc);
        ctx.lineTo(X(left ? zt : z1), B); ctx.closePath(); ctx.fill();
      };
      band(-st.d / 2, 1 - st.prev, true, C.tn + '40'); band(-st.d / 2, 1 - st.prev, false, C.fp + '80');
      band(st.d / 2, st.prev, false, C.tp + '80'); band(st.d / 2, st.prev, true, C.fn + '90');
      [[-st.d / 2, 1 - st.prev, C.tn], [st.d / 2, st.prev, C.tp]].forEach(([m, w, col]) => {
        ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
        for (let z = z0; z <= z1; z += 0.04) { const y = B - w * g(z, m) * sc; z === z0 ? ctx.moveTo(X(z), y) : ctx.lineTo(X(z), y); } ctx.stroke();
      });
      ctx.strokeStyle = '#000'; ctx.setLineDash([6, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(zt), 4); ctx.lineTo(X(zt), B); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#999'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, B); ctx.lineTo(DW, B); ctx.stroke();
      ctx.fillStyle = '#333'; ctx.font = '11px Arial'; ctx.textAlign = 'center';
      [0.01, 0.1, 0.5, 0.9, 0.99].forEach(p => { const z = Math.log(p / (1 - p)); ctx.fillText(fmt(p, 2), X(z), B + 12); });
      ctx.fillText(T.score, DW / 2, DH - 1);
      ctx.textAlign = 'left'; ctx.font = 'bold 12px Arial'; ctx.fillStyle = C.tn; ctx.fillText('— ' + T.neg, 6, 14); ctx.fillStyle = C.tp; ctx.fillText('— ' + T.pos, 6, 29);
      // --- Wahrheitsmatrix
      const cell = (v, k, lab) => `<td style="background:${C[k]}22;border:2px solid ${C[k]}"><b style="color:${C[k]}">${v}</b><small>${lab}</small></td>`;
      cm.innerHTML = `<table><tr><td></td><th colspan="2">${T.pred}</th></tr><tr><td></td><th>${T.pos}</th><th>${T.neg}</th></tr>` +
        `<tr><th>${T.pos}</th>${cell(c.tp, 'tp', 'TP')}${cell(c.fn, 'fn', 'FN')}</tr>` +
        `<tr><th>${T.neg}</th>${cell(c.fp, 'fp', 'FP')}${cell(c.tn, 'tn', 'TN')}</tr></table><div class="sw-n">${T.truth}: ${T.pos} ${c.P} · ${T.neg} ${c.N} (${T.n})</div>`;
      // --- Metriken
      const acc = (c.tp + c.tn) / 1000, prec = c.tp / (c.tp + c.fp), rec = c.tp / (c.tp + c.fn), spec = c.tn / (c.tn + c.fp);
      const f1 = 2 * prec * rec / (prec + rec), ba = (rec + spec) / 2;
      const den = Math.sqrt((c.tp + c.fp) * (c.tp + c.fn) * (c.tn + c.fp) * (c.tn + c.fn));
      const mcc = den > 0 ? (c.tp * c.tn - c.fp * c.fn) / den : 0;
      const bar = (v, col) => `<span class="sw-bar"><i style="width:${Math.max(0, Math.min(1, isFinite(v) ? v : 0)) * 100}%;background:${col}"></i></span>`;
      met.innerHTML = [[T.acc, acc, '#555'], [T.prec, prec, C.fp], [T.rec, rec, C.tp], [T.spec, spec, C.tn], [T.f1, f1, '#8E44AD'], [T.ba, ba, '#555'], [T.mcc, mcc, '#555']]
        .map(([n, v, col]) => `<div><span>${n}</span>${bar(v, col)}<b>${fmt(v)}</b></div>`).join('');
      sum.textContent = T.sum({ pp: c.tp + c.fp, tp: c.tp, fp: c.fp, fn: c.fn });
      // --- ROC
      const pts = curve(), Wd = RW - 36, px = v => 30 + v * Wd, py = v => 6 + (1 - v) * Wd;
      const auc = Phi(st.d / Math.SQRT2);
      ctx = roc.getContext('2d'); ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, RW, RW); axes(ctx, RW, T.fpr, T.rec);
      ctx.strokeStyle = '#bbb'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(px(0), py(0)); ctx.lineTo(px(1), py(1)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.tn; ctx.lineWidth = 2.5; ctx.beginPath(); pts.forEach((r, i) => i ? ctx.lineTo(px(r.fpr), py(r.tpr)) : ctx.moveTo(px(r.fpr), py(r.tpr))); ctx.stroke();
      const r0 = rates(zt); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(px(r0.fpr), py(r0.tpr), 5, 0, 7); ctx.fill();
      ctx.font = 'bold 12px Arial'; ctx.textAlign = 'right'; ctx.fillStyle = C.tn; ctx.fillText(`ROC · AUC = ${fmt(auc)}`, RW - 10, RW - 40);
      // --- PR (Precision gegen Recall), AP numerisch
      ctx = pr.getContext('2d'); ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, RW, RW); axes(ctx, RW, T.rec, T.prec);
      const p = st.prev; let ap = 0, lastR = 0;
      ctx.strokeStyle = '#bbb'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(px(0), py(p)); ctx.lineTo(px(1), py(p)); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.fp; ctx.lineWidth = 2.5; ctx.beginPath(); let first = true;
      pts.forEach(r => { const den2 = p * r.tpr + (1 - p) * r.fpr; if (den2 < 1e-9) return; const pv = p * r.tpr / den2;
        ap += (r.tpr - lastR) * pv; lastR = r.tpr; first ? ctx.moveTo(px(r.tpr), py(pv)) : ctx.lineTo(px(r.tpr), py(pv)); first = false; });
      ctx.stroke();
      if (isFinite(prec)) { ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(px(rec), py(prec), 5, 0, 7); ctx.fill(); }
      ctx.font = 'bold 12px Arial'; ctx.textAlign = 'right'; ctx.fillStyle = C.fp; ctx.fillText(`PR · AP = ${fmt(ap)}`, RW - 10, 22);
      ctx.font = '11px Arial'; ctx.fillStyle = '#999'; ctx.fillText(`${T.base} = ${fmt(p)}`, RW - 10, py(p) - 4);
      root.setAttribute('data-ki-state', `${T.t}=${fmt(st.t)}, ${T.prev}=${pct(st.prev)}, ${T.d}=${fmt(st.d, 1)} → TP=${c.tp}, FN=${c.fn}, FP=${c.fp}, TN=${c.tn}; ` +
        `${T.acc}=${fmt(acc)}, ${T.prec}=${fmt(prec)}, ${T.rec}=${fmt(rec)}, ${T.spec}=${fmt(spec)}, F1=${fmt(f1)}, ${T.ba}=${fmt(ba)}, MCC=${fmt(mcc)}, ROC-AUC=${fmt(auc)}, AP=${fmt(ap)}`);
    }
    draw();
  }
  window.SCHWELLWERT = schwellwert;
  (window.NN_WIDGETS = window.NN_WIDGETS || {}).schwellwert = schwellwert;   // bei widgets.js anmelden
})();
