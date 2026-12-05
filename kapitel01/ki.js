/* Widgets für Kapitel 1 (Was ist KI?). Reines JavaScript, läuft offline.
 *  regeln – Regelbasiertes Schließen (Vorwärtsverkettung) über eine kleine Wissensbasis zum Pflanzenschutz:
 *           Fakten an-/abhaken, Regeln Schritt für Schritt feuern lassen, Begründung ansehen   ::: {.nn-widget data-widget="regeln"}
 *  suche  – Wegsuche eines Feldroboters auf einer Rasterkarte: Breitensuche, Tiefensuche, Dijkstra, Greedy, A*;
 *           Hindernisse und nasse Stellen per Klick ändern   ::: {.nn-widget data-widget="suche" data-algo="bfs"}
 * Alle Inhalte sind vereinfachte Lehrbeispiele, keine Pflanzenschutzempfehlung.
 */
(function () {
  const DE = (document.documentElement.lang || 'de').slice(0, 2) === 'de';
  const L = (de, en) => (DE ? de : en);
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === 'class' ? (e.className = v) : e.setAttribute(k, v); kids.forEach(c => e.append(c)); return e; };
  const sel = (opts, val) => { const s = el('select'); opts.forEach(([v, t]) => { const o = el('option', { value: v }, [t]); if (String(v) === String(val)) o.selected = true; s.append(o); }); return s; };
  const lab = (t, inp, cls = 'lw-sl') => el('label', { class: cls }, [t, inp]);
  const guard = root => root.addEventListener('keydown', e => e.stopPropagation());
  const fire = i => i.dispatchEvent(new Event('input', { bubbles: true }));

  // ======================================================================= 1) Regelbasiertes Schließen
  const FAKTEN = [
    ['af', L('Ackerfuchsschwanz auf Schlag 12 gefunden', 'black-grass found on field 12'), true],
    ['kamille', L('Kamille auf Schlag 12 gefunden', 'chamomile found on field 12'), false],
    ['lagerA', L('Herbizid A ist auf Lager', 'herbicide A is in stock'), true],
    ['nass', L('Boden ist wassergesättigt', 'soil is waterlogged'), false],
    ['wind', L('Wind über 5 m/s', 'wind above 5 m/s'), false],
    ['regen', L('Regen in den nächsten 6 h angesagt', 'rain forecast within 6 h'), false],
  ];
  const ABGELEITET = {
    schadgras: L('Schadgras vorhanden', 'grass weed present'), dikot: L('zweikeimblättriges Unkraut vorhanden', 'broad-leaved weed present'),
    unkraut: L('Unkraut vorhanden', 'weeds present'), mittelA: L('Herbizid A geeignet', 'herbicide A suitable'),
    mittelB: L('Herbizid B geeignet', 'herbicide B suitable'), befahrbar: L('Schlag befahrbar', 'field trafficable'),
    wetter: L('Wetter erlaubt Spritzen', 'weather allows spraying'), spritzeA: L('➜ Empfehlung: mit A behandeln', '➜ recommendation: treat with A'),
    spritzeB: L('➜ Empfehlung: mit B behandeln', '➜ recommendation: treat with B'), verschieben: L('➜ Empfehlung: Behandlung verschieben', '➜ recommendation: postpone treatment'),
  };
  // Regeln: wenn alle Bedingungen gelten → Folgerung. „!x“ = x ist nicht bekannt (geschlossene Welt, nur für Grundfakten)
  const REGELN = [
    ['R1', ['af'], 'schadgras', L('Ackerfuchsschwanz ist ein Schadgras', 'black-grass is a grass weed')],
    ['R2', ['kamille'], 'dikot', L('Kamille ist zweikeimblättrig', 'chamomile is broad-leaved')],
    ['R3', ['schadgras'], 'unkraut', L('ein Schadgras ist ein Unkraut', 'a grass weed is a weed')],
    ['R4', ['dikot'], 'unkraut', L('zweikeimblättriges Unkraut ist ein Unkraut', 'a broad-leaved weed is a weed')],
    ['R5', ['schadgras', 'lagerA'], 'mittelA', L('A wirkt gegen Schadgräser', 'A acts against grass weeds')],
    ['R6', ['dikot'], 'mittelB', L('B wirkt gegen Zweikeimblättrige', 'B acts against broad-leaved weeds')],
    ['R7', ['!nass'], 'befahrbar', L('nicht nass → befahrbar', 'not waterlogged → trafficable')],
    ['R8', ['!wind', '!regen'], 'wetter', L('kein Wind, kein Regen', 'no wind, no rain')],
    ['R9', ['mittelA', 'befahrbar', 'wetter'], 'spritzeA', L('Mittel, Boden und Wetter passen', 'product, soil and weather fit')],
    ['R10', ['mittelB', 'befahrbar', 'wetter'], 'spritzeB', L('Mittel, Boden und Wetter passen', 'product, soil and weather fit')],
    ['R11', ['unkraut', 'nass'], 'verschieben', L('Unkraut da, aber Boden nass', 'weeds present but soil waterlogged')],
  ];
  const name = k => (k[0] === '!' ? L('nicht ', 'not ') + name(k.slice(1)) : (ABGELEITET[k] || (FAKTEN.find(f => f[0] === k) || [0, k])[1]));
  function regeln(root) {
    const boxes = FAKTEN.map(([k, t, d]) => { const c = el('input', { type: 'checkbox', 'data-k': k }); c.checked = d; return [k, c, t]; });
    const schritt = el('input', { type: 'range', min: 0, max: 11, step: 1, value: 0 });
    const bStep = el('button', { type: 'button' }, [L('1 Schritt ▶', '1 step ▶')]), bAll = el('button', { type: 'button' }, [L('alles ableiten ⏭', 'derive all ⏭')]),
      b0 = el('button', { type: 'button' }, [L('zurück ↺', 'reset ↺')]);
    root.append(el('div', { class: 'lw-ctrl' }, [el('span', { class: 'lw-btns' }, [bStep, bAll, b0]), lab(L('Schritt', 'step'), schritt)]));
    const fCol = el('div', { class: 'rg-col' }, [el('b', {}, [L('Fakten (beobachtet)', 'facts (observed)')]), ...boxes.map(([k, c, t]) => el('label', { class: 'rg-f' }, [c, ' ' + t]))]);
    const rCol = el('div', { class: 'rg-col rg-regeln' }), dCol = el('div', { class: 'rg-col' });
    root.append(el('div', { class: 'rg-box' }, [fCol, rCol, dCol]));
    function folge() { // vollständige Vorwärtsverkettung in fester Reihenfolge
      const base = new Set(boxes.filter(b => b[1].checked).map(b => b[0])), wm = new Set(base), seq = [];
      let neu = true;
      while (neu) { neu = false;
        for (const [id, cond, concl] of REGELN) {
          if (wm.has(concl)) continue;
          if (cond.every(c => (c[0] === '!' ? !base.has(c.slice(1)) : wm.has(c)))) { wm.add(concl); seq.push([id, cond, concl]); neu = true; break; }
        }
      }
      return { base, seq };
    }
    function draw() {
      const { base, seq } = folge(); schritt.max = seq.length;
      const k = Math.min(+schritt.value, seq.length), done = seq.slice(0, k), wm = new Set([...base, ...done.map(s => s[2])]);
      const next = seq[k];
      rCol.innerHTML = `<b>${L('Regeln (Wissensbasis)', 'rules (knowledge base)')}</b>` + REGELN.map(([id, cond, concl, txt]) => {
        const st = done.find(s => s[0] === id) ? 'ok' : (next && next[0] === id ? 'next' : '');
        return `<div class="rg-r ${st}"><b>${id}</b> ${L('wenn', 'if')} ${cond.map(c => `<i class="${(c[0] === '!' ? !base.has(c.slice(1)) : wm.has(c)) ? 'w' : ''}">${esc(name(c))}</i>`).join(L(' und ', ' and '))} → <u>${esc(name(concl))}</u></div>`;
      }).join('');
      dCol.innerHTML = `<b>${L('Abgeleitete Fakten', 'derived facts')} (${k}/${seq.length})</b>` +
        (done.length ? done.map(([id, cond, concl]) => `<div class="rg-d${/^spritze|^verschieben/.test(concl) ? ' end' : ''}"><span>${esc(name(concl))}</span><small>${L('weil', 'because')} ${id}: ${cond.map(c => esc(name(c))).join(' + ')}</small></div>`).join('')
          : `<p class="em-note">${L('Noch nichts abgeleitet. Klicken Sie auf „1 Schritt“.', 'Nothing derived yet. Click “1 step”.')}</p>`) +
        (k === seq.length && k > 0 && !done.some(s => /^spritze|^verschieben/.test(s[2])) ? `<p class="em-note">${L('Keine Empfehlung ableitbar – es fehlen Voraussetzungen.', 'No recommendation can be derived – preconditions are missing.')}</p>` : '');
      root.setAttribute('data-ki-state', `${L('Fakten', 'facts')}: ${[...base].map(name).join(', ') || '–'}; ${L('abgeleitet', 'derived')} (${k}/${seq.length}): ` +
        (done.map(s => `${name(s[2])} [${s[0]}]`).join(', ') || '–'));
    }
    bStep.onclick = () => { schritt.value = Math.min(+schritt.max, +schritt.value + 1); fire(schritt); };
    bAll.onclick = () => { schritt.value = schritt.max; fire(schritt); };
    b0.onclick = () => { schritt.value = 0; fire(schritt); };
    boxes.forEach(b => b[1].addEventListener('change', e => { if (e.isTrusted) schritt.value = 0; draw(); }));   // beim Laden einer Lernsession Schritt behalten
    schritt.addEventListener('input', draw);
    guard(root); draw();
  }

  // ======================================================================= 2) Suche auf einer Rasterkarte
  const W = 16, H = 10;
  const KARTE = [ // . frei, # Hindernis (Graben/Hecke), ~ nass (Kosten 5), S Start (Hof), Z Ziel
    '................',
    '..........~~~.Z.',
    '...#######~~~...',
    '.........#~~~...',
    '.........#......',
    '..####...#......',
    '.....#...####...',
    '.....#..........',
    '.S...#..........',
    '................'];
  function suche(root) {
    const ds = root.dataset;
    const aSel = sel([['bfs', L('Breitensuche', 'breadth-first search')], ['dfs', L('Tiefensuche', 'depth-first search')], ['ucs', L('Dijkstra (Kosten)', 'Dijkstra (cost)')],
      ['greedy', L('Greedy (nur Heuristik)', 'greedy (heuristic only)')], ['astar', 'A*']], ds.algo || 'bfs');
    const karte = el('input', { type: 'hidden', value: KARTE.join('') });
    const schritt = el('input', { type: 'range', min: 0, max: 100, step: 1, value: 100 });
    const bPlay = el('button', { type: 'button' }, ['▶']), bEnd = el('button', { type: 'button' }, ['⏭']), bReset = el('button', { type: 'button' }, [L('Karte zurücksetzen', 'reset map')]);
    root.append(el('div', { class: 'lw-ctrl' }, [lab(L('Verfahren', 'algorithm'), aSel), karte, lab(L('Schritt', 'step'), schritt), el('span', { class: 'lw-btns' }, [bPlay, bEnd, bReset])]));
    const can = el('canvas', { width: W * 34, height: H * 34, class: 'sc-can' }), info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'sc-box' }, [can]), info,
      el('p', { class: 'em-note sc-note' }, [L('Klick auf ein Feld: frei → Hindernis → nass (Kosten 5) → frei. Grün = Hof (Start), Rot = Ziel.', 'Click a cell: free → obstacle → wet (cost 5) → free. Green = farm (start), red = goal.')]));
    const cell = (m, x, y) => m[y * W + x];
    function run(m, algo) {
      let S, Z; for (let i = 0; i < m.length; i++) { if (m[i] === 'S') S = i; if (m[i] === 'Z') Z = i; }
      const cost = i => (m[i] === '~' ? 5 : 1), h = i => Math.abs(i % W - Z % W) + Math.abs(Math.floor(i / W) - Math.floor(Z / W));
      const g = new Map([[S, 0]]), par = new Map([[S, -1]]), order = [], closed = new Set();
      let front = [[S, 0, 0]], cnt = 0, found = false;
      while (front.length) {
        let k = 0;
        if (algo === 'dfs') k = front.length - 1;
        else if (algo !== 'bfs') { let best = Infinity; front.forEach((f, j) => { const v = algo === 'ucs' ? f[1] : algo === 'greedy' ? h(f[0]) : f[1] + h(f[0]); if (v < best - 1e-9 || (v === best && f[2] < front[k][2])) { best = v; k = j; } }); }
        const [u, gu] = front.splice(k, 1)[0];
        if (closed.has(u)) continue; closed.add(u); order.push([u, front.map(f => f[0])]);
        if (u === Z) { found = true; break; }
        const x = u % W, y = Math.floor(u / W);
        for (const [dx, dy] of (algo === 'dfs' ? [[0, -1], [-1, 0], [0, 1], [1, 0]] : [[1, 0], [0, -1], [-1, 0], [0, 1]])) {
          const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
          const v = ny * W + nx; if (m[v] === '#' || closed.has(v)) continue;
          const gv = gu + cost(v);
          if (algo === 'bfs' || algo === 'dfs' || algo === 'greedy') { if (par.has(v) && algo !== 'dfs') continue; par.set(v, u); g.set(v, gv); front.push([v, gv, ++cnt]); }
          else if (!g.has(v) || gv < g.get(v)) { g.set(v, gv); par.set(v, u); front.push([v, gv, ++cnt]); }
        }
      }
      const path = []; if (found) { let c = Z; while (c !== -1) { path.unshift(c); c = par.get(c); } }
      const pc = path.slice(1).reduce((a, i) => a + cost(i), 0);
      return { order, path, found, pc, S, Z };
    }
    let R = null, timer = null;
    function compute() { R = run(karte.value, aSel.value); schritt.max = R.order.length; }
    function draw() {
      const m = karte.value, g = can.getContext('2d'), s = 34, k = Math.min(+schritt.value, R.order.length);
      g.clearRect(0, 0, can.width, can.height);
      const seen = new Map(); R.order.slice(0, k).forEach(([u], i) => seen.set(u, i));
      const front = k > 0 && k <= R.order.length ? new Set(R.order[k - 1][1]) : new Set();
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const c = cell(m, x, y), i = y * W + x;
        g.fillStyle = c === '#' ? '#5b4636' : c === '~' ? '#9cc7e8' : '#eaf3dc';
        g.fillRect(x * s, y * s, s - 1, s - 1);
        if (seen.has(i) && c !== 'S' && c !== 'Z') { g.fillStyle = `rgba(47,111,223,${0.18 + 0.35 * seen.get(i) / Math.max(1, k)})`; g.fillRect(x * s, y * s, s - 1, s - 1); }
        if (front.has(i)) { g.strokeStyle = '#E67E22'; g.lineWidth = 2.5; g.strokeRect(x * s + 2, y * s + 2, s - 5, s - 5); }
        if (c === '#') { g.strokeStyle = '#3e2f24'; g.lineWidth = 1; g.beginPath(); g.moveTo(x * s + 4, y * s + s - 6); g.lineTo(x * s + s - 6, y * s + 4); g.stroke(); }
      }
      if (k >= R.order.length && R.found) {
        g.strokeStyle = '#D62728'; g.lineWidth = 4; g.beginPath();
        R.path.forEach((p, j) => { const px = (p % W) * s + s / 2, py = Math.floor(p / W) * s + s / 2; j ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke();
      }
      for (const [i, col, t] of [[R.S, '#1f9d6b', L('Hof', 'farm')], [R.Z, '#D62728', L('Ziel', 'goal')]]) {
        const x = i % W, y = Math.floor(i / W); g.fillStyle = col; g.fillRect(x * s + 3, y * s + 3, s - 7, s - 7);
        g.fillStyle = '#fff'; g.font = 'bold 10px Arial'; g.textAlign = 'center'; g.fillText(t, x * s + s / 2, y * s + s / 2 + 4);
      }
      const done = k >= R.order.length;
      info.innerHTML = `<span>${L('untersuchte Felder', 'expanded cells')}: <b>${k}</b>${done ? '' : ' …'}</span>` +
        (done ? (R.found ? `<span>${L('Weglänge', 'path length')}: <b>${R.path.length - 1}</b> ${L('Felder', 'cells')}</span><span>${L('Wegkosten', 'path cost')}: <b>${R.pc}</b></span>`
          : `<span><b>${L('kein Weg gefunden', 'no path found')}</b></span>`) : '');
      root.setAttribute('data-ki-state', `${aSel.options[aSel.selectedIndex].text}: ${L('untersuchte Felder', 'expanded cells')} ${k}/${R.order.length}` +
        (R.found ? `, ${L('Weglänge', 'path length')} ${R.path.length - 1}, ${L('Wegkosten', 'path cost')} ${R.pc} (${L('nasse Felder kosten 5', 'wet cells cost 5')})` : `, ${L('kein Weg', 'no path')}`));
    }
    const stop = () => { if (timer) { clearInterval(timer); timer = null; bPlay.textContent = '▶'; } };
    bPlay.onclick = () => { if (timer) return stop(); if (+schritt.value >= +schritt.max) schritt.value = 0;
      bPlay.textContent = '⏸'; timer = setInterval(() => { if (+schritt.value >= +schritt.max) return stop(); schritt.value = +schritt.value + 1; fire(schritt); }, 60); };
    bEnd.onclick = () => { stop(); schritt.value = schritt.max; fire(schritt); };
    bReset.onclick = () => { stop(); karte.value = KARTE.join(''); fire(karte); };
    can.addEventListener('click', e => {
      const r = can.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * W), y = Math.floor((e.clientY - r.top) / r.height * H);
      const i = y * W + x, m = karte.value.split(''); if (m[i] === 'S' || m[i] === 'Z') return;
      m[i] = m[i] === '.' ? '#' : m[i] === '#' ? '~' : '.'; stop(); karte.value = m.join(''); fire(karte);
    });
    aSel.addEventListener('change', () => { stop(); compute(); schritt.value = schritt.max; draw(); });
    karte.addEventListener('input', () => { compute(); schritt.value = schritt.max; draw(); });
    schritt.addEventListener('input', draw);
    guard(root); compute(); schritt.value = schritt.max; draw();
  }

  window.KIWIDGETS = { regeln, suche };
  Object.assign(window.NN_WIDGETS = window.NN_WIDGETS || {}, window.KIWIDGETS);   // bei widgets.js anmelden
})();
