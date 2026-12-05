/* Widgets für Kapitel 2 (Modellbildung und Maschinelles Lernen). Reines JavaScript, läuft offline.
 *  modellfit – Gerade an Parzellendaten (N-Düngung → Ertrag) anpassen: von Hand mit Schiebereglern,
 *              mit Gradientenabstieg Schritt für Schritt oder analytisch (kleinste Quadrate)
 *              ::: {.nn-widget data-widget="modellfit" data-daten="a"}      (a = 0–160 kg N/ha, b = 0–280 mit Sättigung)
 *  rl        – Bestärkendes Lernen (Q-Learning): ein Feldroboter lernt den Weg vom Hof zur Ladestation
 *              ::: {.nn-widget data-widget="rl"}
 * Alle Daten sind synthetisch (Beispielwerte, keine Versuchsergebnisse).
 */
(function () {
  const DE = (document.documentElement.lang || 'de').slice(0, 2) === 'de';
  const L = (de, en) => (DE ? de : en);
  const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === 'class' ? (e.className = v) : e.setAttribute(k, v); kids.forEach(c => e.append(c)); return e; };
  const sel = (opts, val) => { const s = el('select'); opts.forEach(([v, t]) => { const o = el('option', { value: v }, [t]); if (String(v) === String(val)) o.selected = true; s.append(o); }); return s; };
  const lab = (t, inp, cls = 'lw-sl') => el('label', { class: cls }, [t, inp]);
  const guard = root => root.addEventListener('keydown', e => e.stopPropagation());
  const fire = i => i.dispatchEvent(new Event('input', { bubbles: true }));
  const fmt = (x, d = 2) => (DE ? x.toFixed(d).replace('.', ',') : x.toFixed(d));
  function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  // ======================================================================= 1) Modell an Daten anpassen
  function daten(kind) {
    const r = rand(kind === 'b' ? 11 : 4), nmax = kind === 'b' ? 280 : 160, pts = [];
    for (let n = 0; n <= nmax; n += 40) for (let k = 0; k < 2; k++) {
      const N = Math.max(0, n + (r() - 0.5) * 12);
      pts.push([N, 10.2 - 6.0 * Math.exp(-0.011 * N) + 0.38 * gauss(r)]);
    }
    return pts;
  }
  function modellfit(root) {
    const ds = root.dataset;
    const dSel = sel([['a', L('Versuch A: 0–160 kg N/ha', 'trial A: 0–160 kg N/ha')], ['b', L('Versuch B: 0–280 kg N/ha', 'trial B: 0–280 kg N/ha')]], ds.daten || 'a');
    const wIn = el('input', { type: 'range', min: -2, max: 6, step: 0.01, value: 0.5 }), bIn = el('input', { type: 'range', min: 0, max: 12, step: 0.01, value: 8 });
    const lrSel = sel([['0.01', '0,01'.replace(',', DE ? ',' : '.')], ['0.05', DE ? '0,05' : '0.05'], ['0.2', DE ? '0,2' : '0.2'], ['1', '1']], '0.05');
    const b1 = el('button', { type: 'button' }, [L('1 Schritt', '1 step')]), b10 = el('button', { type: 'button' }, [L('10 Schritte', '10 steps')]),
      bLs = el('button', { type: 'button' }, [L('kleinste Quadrate', 'least squares')]), b0 = el('button', { type: 'button' }, [L('zurücksetzen', 'reset')]);
    const wOut = el('b'), bOut = el('b');
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Daten', 'data'), dSel), lab(el('span', {}, [L('Steigung w = ', 'slope w = '), wOut]), wIn), lab(el('span', {}, [L('Achsenabschnitt b = ', 'intercept b = '), bOut]), bIn)]));
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Lernrate', 'learning rate'), lrSel), el('span', { class: 'lw-btns' }, [el('span', { class: 'mf-gd' }, [L('Gradientenabstieg:', 'gradient descent:')]), b1, b10, bLs, b0])]));
    const can = el('canvas', { width: 560, height: 300, class: 'mf-can' }), hist = el('canvas', { width: 240, height: 300, class: 'mf-can' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'mf-box' }, [can, hist]), info);
    let P = daten(dSel.value), H = [];
    const X = p => p[0] / 100;
    const mse = (w, b) => P.reduce((s, p) => s + (w * X(p) + b - p[1]) ** 2, 0) / P.length;
    function ls() { const m = P.length, sx = P.reduce((s, p) => s + X(p), 0), sy = P.reduce((s, p) => s + p[1], 0),
      sxx = P.reduce((s, p) => s + X(p) ** 2, 0), sxy = P.reduce((s, p) => s + X(p) * p[1], 0);
      const w = (m * sxy - sx * sy) / (m * sxx - sx * sx); return [w, (sy - w * sx) / m]; }
    function step(n) {
      const lr = +lrSel.value; let w = +wIn.value, b = +bIn.value;
      for (let k = 0; k < n; k++) {
        let gw = 0, gb = 0; P.forEach(p => { const e = w * X(p) + b - p[1]; gw += 2 * e * X(p) / P.length; gb += 2 * e / P.length; });
        w -= lr * gw; b -= lr * gb; H.push(mse(w, b));
      }
      wIn.value = w; bIn.value = b; fire(wIn);
    }
    function draw() {
      const w = +wIn.value, b = +bIn.value, g = can.getContext('2d'), W = can.width, Hh = can.height;
      const nmax = dSel.value === 'b' ? 300 : 180, px = n => 46 + n / nmax * (W - 60), py = y => Hh - 34 - y / 12 * (Hh - 50);
      g.clearRect(0, 0, W, Hh); g.font = '12px Arial'; g.fillStyle = '#333'; g.strokeStyle = '#999'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(46, 10); g.lineTo(46, Hh - 34); g.lineTo(W - 10, Hh - 34); g.stroke();
      for (let y = 0; y <= 12; y += 2) { g.fillText(y, 26, py(y) + 4); g.strokeStyle = '#eee'; g.beginPath(); g.moveTo(47, py(y)); g.lineTo(W - 10, py(y)); g.stroke(); }
      for (let n = 0; n <= nmax; n += 50) g.fillText(n, px(n) - 8, Hh - 18);
      g.fillText(L('N-Düngung (kg N/ha)', 'N fertiliser (kg N/ha)'), W / 2 - 60, Hh - 3);
      g.save(); g.translate(12, Hh / 2 + 30); g.rotate(-Math.PI / 2); g.fillText(L('Ertrag (t/ha)', 'yield (t/ha)'), 0, 0); g.restore();
      g.strokeStyle = '#D62728'; g.lineWidth = 1.3;
      P.forEach(p => { g.beginPath(); g.moveTo(px(p[0]), py(p[1])); g.lineTo(px(p[0]), py(w * X(p) + b)); g.stroke(); });
      g.strokeStyle = '#1f9d6b'; g.lineWidth = 3; g.beginPath(); g.moveTo(px(0), py(b)); g.lineTo(px(nmax), py(w * nmax / 100 + b)); g.stroke();
      g.fillStyle = '#222'; P.forEach(p => { g.beginPath(); g.arc(px(p[0]), py(p[1]), 4, 0, 7); g.fill(); });
      g.fillStyle = '#1f9d6b'; g.font = 'bold 13px Arial'; g.fillText(`ŷ = ${fmt(w)} · N/100 + ${fmt(b)}`, 56, 22);
      // Fehlerverlauf
      const h = hist.getContext('2d'), hw = hist.width, hh = hist.height; h.clearRect(0, 0, hw, hh); h.font = '12px Arial'; h.fillStyle = '#333';
      h.fillText(L('Fehler (MSE) je Schritt', 'error (MSE) per step'), 10, 16);
      const hs = H.slice(-60);
      if (hs.length > 1) {
        const mx = Math.max(...hs, 0.01), mn = 0;
        h.strokeStyle = '#8E44AD'; h.lineWidth = 2; h.beginPath();
        hs.forEach((v, i) => { const x = 12 + i / (hs.length - 1) * (hw - 24), y = hh - 20 - Math.min(1, (v - mn) / (mx - mn)) * (hh - 50); i ? h.lineTo(x, y) : h.moveTo(x, y); }); h.stroke();
        h.fillStyle = '#666'; h.fillText(fmt(hs[hs.length - 1], 3), hw - 60, hh - 6);
      } else { h.fillStyle = '#888'; h.fillText(L('→ Gradientenabstieg starten', '→ start gradient descent'), 10, 40); }
      const [wl, bl] = ls(), e = mse(w, b), eb = mse(wl, bl);
      wOut.textContent = fmt(w); bOut.textContent = fmt(b);
      const warn = H.length > 1 && H[H.length - 1] > H[H.length - 2] * 1.0001;
      info.innerHTML = `<span>${L('Fehler (MSE)', 'error (MSE)')}: <b>${fmt(e, 3)}</b></span><span>${L('bestmöglich mit einer Geraden', 'best possible with a line')}: <b>${fmt(eb, 3)}</b></span><span>${L('Schritte', 'steps')}: <b>${H.length}</b></span>` +
        (warn ? `<span class="mf-warn">${L('Fehler steigt – Lernrate zu groß?', 'error rises – learning rate too large?')}</span>` : '');
      root.setAttribute('data-ki-state', `${dSel.options[dSel.selectedIndex].text}; ${L('Gerade', 'line')} ŷ = ${fmt(w)}·N/100 + ${fmt(b)}; MSE ${fmt(e, 3)} ` +
        `(${L('Optimum', 'optimum')} ${fmt(eb, 3)} ${L('bei', 'at')} w = ${fmt(wl)}, b = ${fmt(bl)}); ${L('Lernrate', 'learning rate')} ${lrSel.value}`);
    }
    dSel.addEventListener('change', () => { P = daten(dSel.value); H = []; draw(); });
    [wIn, bIn].forEach(i => i.addEventListener('input', e => { if (e.isTrusted) H = []; draw(); }));
    lrSel.addEventListener('change', draw);
    b1.onclick = () => step(1); b10.onclick = () => step(10);
    bLs.onclick = () => { const [w, b] = ls(); wIn.value = w; bIn.value = b; H = []; fire(wIn); };
    b0.onclick = () => { wIn.value = 0.5; bIn.value = 8; H = []; fire(wIn); };
    guard(root); draw();
  }

  // ======================================================================= 2) Q-Learning in einer Rasterwelt
  const WELT = ['.....#Z', '..~~.#.', '..~~...', '.##..#.', 'S......'];
  const GW = 7, GH = 5, ACT = [[0, -1], [1, 0], [0, 1], [-1, 0]], PFEIL = ['↑', '→', '↓', '←'];
  function rl(root) {
    const eps = el('input', { type: 'range', min: 0, max: 0.5, step: 0.05, value: 0.2 }), alpha = el('input', { type: 'range', min: 0.05, max: 1, step: 0.05, value: 0.5 }),
      gamma = el('input', { type: 'range', min: 0.5, max: 0.99, step: 0.01, value: 0.9 });
    const eO = el('b'), aO = el('b'), gO = el('b');
    const log = el('input', { type: 'hidden', value: '[]' });
    const b1 = el('button', { type: 'button' }, [L('+1 Episode', '+1 episode')]), b10 = el('button', { type: 'button' }, ['+10']), b100 = el('button', { type: 'button' }, ['+100']),
      b0 = el('button', { type: 'button' }, [L('neu starten', 'restart')]);
    root.append(el('div', { class: 'lw-ctrl' }, [lab(el('span', {}, [L('Erkundung ε = ', 'exploration ε = '), eO]), eps), lab(el('span', {}, [L('Lernrate α = ', 'learning rate α = '), aO]), alpha),
      lab(el('span', {}, [L('Weitblick γ = ', 'discount γ = '), gO]), gamma), el('span', { class: 'lw-btns' }, [b1, b10, b100, b0]), log]));
    const can = el('canvas', { width: GW * 70, height: GH * 70, class: 'rl-can' }), chart = el('canvas', { width: 300, height: GH * 70, class: 'rl-can' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'mf-box' }, [can, chart]), info,
      el('p', { class: 'em-note' }, [L('Belohnung: −1 je Schritt, −5 in der nassen Senke (blau), +20 an der Ladestation. Braune Felder sind Hindernisse. Farbe = gelernter Wert des Feldes, Pfeil = beste Aktion nach heutigem Wissen.',
        'Reward: −1 per step, −5 in the wet hollow (blue), +20 at the charging station. Brown cells are obstacles. Colour = learned value of the cell, arrow = best action according to current knowledge.')]));
    let Q, R, rewards, last;
    const cell = (x, y) => WELT[y][x];
    let S0; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (cell(x, y) === 'S') S0 = [x, y];
    const argmax = (q, r) => { const m = Math.max(...q), c = q.map((v, i) => [v, i]).filter(v => v[0] === m); return c[Math.floor(r() * c.length)][1]; };
    function envStep(s, a) {
      let [x, y] = s; const nx = x + ACT[a][0], ny = y + ACT[a][1];
      if (nx >= 0 && ny >= 0 && nx < GW && ny < GH && cell(nx, ny) !== '#') { x = nx; y = ny; }
      const c = cell(x, y); return [[x, y], c === 'Z' ? 20 : c === '~' ? -5 : -1, c === 'Z'];
    }
    function episode(e, a, g) {
      let s = S0, tot = 0, path = [s];
      for (let t = 0; t < 80; t++) {
        const i = s[1] * GW + s[0], act = R() < e ? Math.floor(R() * 4) : argmax(Q[i], R);
        const [s2, r, done] = envStep(s, act), j = s2[1] * GW + s2[0];
        Q[i][act] += a * (r + (done ? 0 : g * Math.max(...Q[j])) - Q[i][act]);
        tot += r; s = s2; path.push(s); if (done) break;
      }
      rewards.push(tot); last = path;
    }
    function replay() {
      Q = Array.from({ length: GW * GH }, () => [0, 0, 0, 0]); R = rand(7); rewards = []; last = null;
      let L0 = []; try { L0 = JSON.parse(log.value || '[]'); } catch (e) {}
      L0.forEach(([n, e, a, g]) => { for (let k = 0; k < n; k++) episode(e, a, g); });
    }
    function greedy() {
      let s = S0, path = [s], tot = 0, seen = new Set();
      for (let t = 0; t < 40; t++) { const i = s[1] * GW + s[0]; if (seen.has(i)) return { path, ok: false, tot }; seen.add(i);
        const m = Math.max(...Q[i]), a = Q[i].indexOf(m); const [s2, r, done] = envStep(s, a); tot += r; s = s2; path.push(s); if (done) return { path, ok: true, tot }; }
      return { path, ok: false, tot };
    }
    function draw() {
      eO.textContent = fmt(+eps.value); aO.textContent = fmt(+alpha.value); gO.textContent = fmt(+gamma.value);
      const g = can.getContext('2d'), s = 70; g.clearRect(0, 0, can.width, can.height);
      const V = Q.map(q => Math.max(...q)), vis = Q.map(q => q.some(v => v !== 0));
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const c = cell(x, y), i = y * GW + x;
        let col = '#eef5e6';
        if (c === '#') col = '#5b4636'; else if (c === '~') col = '#9cc7e8';
        g.fillStyle = col; g.fillRect(x * s, y * s, s - 2, s - 2);
        if (c !== '#' && c !== 'Z' && vis[i]) { const v = Math.max(-1, Math.min(1, V[i] / 15)); g.fillStyle = v >= 0 ? `rgba(31,157,107,${0.15 + 0.6 * v})` : `rgba(214,39,40,${0.15 + 0.6 * -v})`; g.fillRect(x * s, y * s, s - 2, s - 2);
          g.fillStyle = '#222'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; g.fillText(PFEIL[Q[i].indexOf(Math.max(...Q[i]))], x * s + s / 2, y * s + s / 2 + 2);
          g.font = '11px Arial'; g.fillText(fmt(V[i], 1), x * s + s / 2, y * s + s - 10); }
      }
      const lbl = (p, t, c) => { g.fillStyle = c; g.fillRect(p[0] * s + 6, p[1] * s + 6, s - 14, 18); g.fillStyle = '#fff'; g.font = 'bold 11px Arial'; g.textAlign = 'center'; g.fillText(t, p[0] * s + s / 2 - 1, p[1] * s + 19); };
      lbl(S0, L('Hof', 'farm'), '#1f9d6b'); lbl([6, 0], L('Laden', 'charge'), '#D62728');
      if (last) { g.strokeStyle = 'rgba(230,126,34,0.85)'; g.lineWidth = 3; g.setLineDash([6, 4]); g.beginPath();
        last.forEach((p, k) => { const X = p[0] * s + s / 2 + 6, Y = p[1] * s + s / 2 + 8; k ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); g.setLineDash([]); }
      // Belohnung je Episode
      const c2 = chart.getContext('2d'), W = chart.width, H = chart.height; c2.clearRect(0, 0, W, H); c2.font = '12px Arial'; c2.fillStyle = '#333'; c2.textAlign = 'left';
      c2.fillText(L('Belohnung je Episode', 'reward per episode'), 8, 16);
      if (rewards.length) {
        const mn = Math.min(-80, ...rewards), mx = 15, py = v => H - 24 - (v - mn) / (mx - mn) * (H - 50);
        c2.strokeStyle = '#ddd'; c2.beginPath(); c2.moveTo(30, py(0)); c2.lineTo(W - 6, py(0)); c2.stroke(); c2.fillStyle = '#888'; c2.fillText('0', 14, py(0) + 4); c2.fillText(String(Math.round(mn)), 4, py(mn) + 4);
        c2.strokeStyle = '#2F6FDF'; c2.lineWidth = 1.5; c2.beginPath();
        rewards.forEach((v, i) => { const x = 30 + i / Math.max(1, rewards.length - 1) * (W - 40); i ? c2.lineTo(x, py(v)) : c2.moveTo(x, py(v)); }); c2.stroke();
        c2.fillStyle = '#666'; c2.fillText(`${L('Episoden', 'episodes')}: ${rewards.length}`, 30, H - 6);
      } else { c2.fillStyle = '#888'; c2.fillText(L('→ Episoden starten', '→ run episodes'), 8, 40); }
      const gr = greedy(), n = rewards.length;
      info.innerHTML = `<span>${L('Episoden', 'episodes')}: <b>${n}</b></span>` + (n ? `<span>${L('letzte Episode', 'last episode')}: <b>${last.length - 1}</b> ${L('Schritte', 'steps')}, ${L('Belohnung', 'reward')} <b>${rewards[n - 1]}</b></span>` : '') +
        `<span>${L('beste bekannte Strategie', 'best known policy')}: <b>${gr.ok ? `${gr.path.length - 1} ${L('Schritte', 'steps')}, ${L('Belohnung', 'reward')} ${gr.tot}` : L('erreicht das Ziel noch nicht', 'does not reach the goal yet')}</b></span>`;
      root.setAttribute('data-ki-state', `Q-Learning: ${n} ${L('Episoden', 'episodes')}, ε=${eps.value}, α=${alpha.value}, γ=${gamma.value}; ` +
        (n ? `${L('letzte Episode', 'last episode')} ${last.length - 1} ${L('Schritte', 'steps')}, ${L('Belohnung', 'reward')} ${rewards[n - 1]}; ` : '') +
        `${L('gierige Strategie', 'greedy policy')}: ${gr.ok ? `${gr.path.length - 1} ${L('Schritte', 'steps')}, ${L('Belohnung', 'reward')} ${gr.tot} (${L('Optimum: 10 Schritte, Belohnung 11', 'optimum: 10 steps, reward 11')})` : L('erreicht das Ziel nicht', 'does not reach the goal')}`);
    }
    function run(n) {
      let L0 = []; try { L0 = JSON.parse(log.value || '[]'); } catch (e) {}
      const p = [+eps.value, +alpha.value, +gamma.value], lastB = L0[L0.length - 1];
      if (lastB && lastB[1] === p[0] && lastB[2] === p[1] && lastB[3] === p[2]) lastB[0] += n; else L0.push([n, ...p]);
      for (let k = 0; k < n; k++) episode(...p);
      log.value = JSON.stringify(L0); draw();
    }
    [eps, alpha, gamma].forEach(i => i.addEventListener('input', draw));
    log.addEventListener('input', () => { replay(); draw(); });
    b1.onclick = () => run(1); b10.onclick = () => run(10); b100.onclick = () => run(100);
    b0.onclick = () => { log.value = '[]'; fire(log); };
    guard(root); replay(); draw();
  }

  window.MLWIDGETS = { modellfit, rl };
  Object.assign(window.NN_WIDGETS = window.NN_WIDGETS || {}, window.MLWIDGETS);   // bei widgets.js anmelden
})();
