/* Widgets für Kapitel 12 (KI & Gesellschaft). Reines JavaScript, läuft offline.
 *  fairness – Kreditscore für zwei Gruppen mit unterschiedlicher Grundrate: Schwellen je Gruppe, Fairness-Kriterien im Konflikt
 *             ::: {.nn-widget data-widget="fairness"}
 *  aiact    – Quiz: Welche Risikoklasse des EU AI Act hat dieser Anwendungsfall?
 *             ::: {.nn-widget data-widget="aiact"}
 * Alle Daten sind synthetisch; die Zuordnungen im Quiz sind vereinfacht und keine Rechtsberatung.
 */
(function () {
  const DE = (document.documentElement.lang || 'de').slice(0, 2) === 'de';
  const L = (de, en) => (DE ? de : en);
  const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) k === 'class' ? (e.className = v) : e.setAttribute(k, v); kids.forEach(c => e.append(c)); return e; };
  const lab = (t, inp, cls = 'lw-sl') => el('label', { class: cls }, [t, inp]);
  const btn = t => el('button', { type: 'button' }, [t]);
  const guard = root => root.addEventListener('keydown', e => e.stopPropagation());
  const fire = i => i.dispatchEvent(new Event('input', { bubbles: true }));
  const fmt = (x, d = 2) => (DE ? x.toFixed(d).replace('.', ',') : x.toFixed(d));
  const pct = x => Math.round(100 * x) + ' %';
  function rand(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const RED = '#D62728', GREEN = '#1f9d6b', BLUE = '#2F6FDF', ORANGE = '#E67E22';

  // ======================================================================= 1) Fairness-Labor
  function fairness(root) {
    // Beta(a,b) mit ganzzahligen Parametern = a-kleinste von a+b-1 Gleichverteilten
    const beta = (r, a, b) => { const u = []; for (let i = 0; i < a + b - 1; i++) u.push(r()); u.sort((x, y) => x - y); return u[a - 1]; };
    function gruppe(seed, a, b, n) { const r = rand(seed), P = []; for (let i = 0; i < n; i++) { const s = beta(r, a, b); P.push([s, r() < s]); } return P; }
    const G = { A: gruppe(11, 3, 2, 600), B: gruppe(23, 2, 3, 600) };   // Score = Rückzahlwahrscheinlichkeit -> kalibriert
    const tA = el('input', { type: 'range', min: 0.05, max: 0.95, step: 0.01, value: 0.5 });
    const tB = el('input', { type: 'range', min: 0.05, max: 0.95, step: 0.01, value: 0.5 });
    const oA = el('b'), oB = el('b');
    const b1 = btn(L('gleiche Schwelle', 'same threshold')), b2 = btn(L('gleiche Zusagequote', 'equal approval rate')), b3 = btn(L('gleiche Trefferquote', 'equal true positive rate'));
    root.append(el('div', { class: 'lw-ctrl' }, [lab(el('span', {}, [L('Schwelle Gruppe A: ', 'threshold group A: '), oA]), tA),
      lab(el('span', {}, [L('Schwelle Gruppe B: ', 'threshold group B: '), oB]), tB), el('span', { class: 'lw-btns' }, [b1, b2, b3])]));
    const cA = el('canvas', { width: 420, height: 200, class: 'mf-can' }), cB = el('canvas', { width: 420, height: 200, class: 'mf-can' });
    const tab = el('div', { style: 'font-size:0.68em; margin: 4px auto 0; max-width: 980px;' });
    root.append(el('div', { class: 'mf-box' }, [cA, cB]), tab);
    function kenn(P, t) {
      const pos = P.filter(p => p[1]), neg = P.filter(p => !p[1]), zu = P.filter(p => p[0] >= t);
      return { quote: zu.length / P.length, tpr: pos.filter(p => p[0] >= t).length / pos.length, fpr: neg.filter(p => p[0] >= t).length / neg.length,
        prec: zu.length ? zu.filter(p => p[1]).length / zu.length : 0, grund: pos.length / P.length };
    }
    function zeichne(c, P, t, name, col) {
      const g = c.getContext('2d'), W = c.width, H = c.height, nb = 20, hp = new Array(nb).fill(0), hn = new Array(nb).fill(0);
      P.forEach(([s, y]) => { const k = Math.min(nb - 1, Math.floor(s * nb)); (y ? hp : hn)[k]++; });
      const mx = Math.max(...hp.map((v, i) => v + hn[i])), x = s => 20 + s * (W - 30), bw = (W - 30) / nb, yb = H - 34, sc = (yb - 30) / mx;
      g.clearRect(0, 0, W, H); g.font = '12px Arial';
      for (let i = 0; i < nb; i++) {
        const dim = (i + 0.5) / nb < t ? 0.35 : 1;
        g.globalAlpha = dim; g.fillStyle = GREEN; g.fillRect(x(i / nb) + 1, yb - hp[i] * sc, bw - 2, hp[i] * sc);
        g.fillStyle = RED; g.fillRect(x(i / nb) + 1, yb - (hp[i] + hn[i]) * sc, bw - 2, hn[i] * sc); g.globalAlpha = 1;
      }
      g.strokeStyle = '#999'; g.beginPath(); g.moveTo(20, yb); g.lineTo(W - 10, yb); g.stroke();
      [0, 0.5, 1].forEach(v => { g.fillStyle = '#333'; g.fillText(DE ? String(v).replace('.', ',') : v, x(v) - 6, yb + 14); });
      g.fillText(L('Score (geschätzte Rückzahlwahrscheinlichkeit)', 'score (estimated repayment probability)'), 30, H - 4);
      g.strokeStyle = '#222'; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x(t), 22); g.lineTo(x(t), yb); g.stroke(); g.setLineDash([]); g.lineWidth = 1;
      g.fillStyle = '#222'; g.fillText(L('Zusage →', 'approve →'), Math.min(x(t) + 4, W - 70), 34);
      g.fillStyle = col; g.font = 'bold 13px Arial'; g.fillText(`${L('Gruppe', 'group')} ${name} (${L('Grundrate', 'base rate')} ${pct(kenn(P, t).grund)})`, 22, 16);
      g.font = '11px Arial'; g.fillStyle = GREEN; g.fillText(L('■ zahlt zurück', '■ repays'), W - 110, 16); g.fillStyle = RED; g.fillText(L('■ fällt aus', '■ defaults'), W - 110, 30);
    }
    function suche(fn, ziel) { let best = 0.5, d = 9; for (let t = 0.05; t <= 0.951; t += 0.01) { const v = fn(kenn(G.B, t)); if (Math.abs(v - ziel) < d) { d = Math.abs(v - ziel); best = t; } } return best.toFixed(2); }
    function draw() {
      const a = +tA.value, b = +tB.value, KA = kenn(G.A, a), KB = kenn(G.B, b);
      oA.textContent = fmt(a); oB.textContent = fmt(b);
      zeichne(cA, G.A, a, 'A', BLUE); zeichne(cB, G.B, b, 'B', ORANGE);
      const rows = [
        [L('Zusagequote', 'approval rate'), 'quote', L('demografische Parität', 'demographic parity')],
        [L('Trefferquote (von allen, die zurückzahlen würden, bekommen eine Zusage)', 'true positive rate (of all who would repay, share approved)'), 'tpr', L('Chancengleichheit', 'equal opportunity')],
        [L('Fehlzusagen (von allen, die ausfallen, bekommen eine Zusage)', 'false positive rate (of all who default, share approved)'), 'fpr', L('mit Trefferquote: ausgeglichene Fehler', 'with TPR: equalised odds')],
        [L('Präzision (von allen Zusagen zahlen zurück)', 'precision (of all approved, share who repay)'), 'prec', L('prädiktive Parität', 'predictive parity')]];
      const ok = d => Math.abs(d) < 0.03;
      tab.innerHTML = `<table style="width:100%; border-collapse:collapse"><tr style="border-bottom:1px solid #999"><th style="text-align:left">${L('Kennzahl', 'metric')}</th><th>A</th><th>B</th><th>${L('Differenz', 'difference')}</th><th style="text-align:left">${L('Kriterium', 'criterion')}</th></tr>` +
        rows.map(([t, k, kr]) => { const d = KA[k] - KB[k]; return `<tr><td>${t}</td><td style="text-align:center">${pct(KA[k])}</td><td style="text-align:center">${pct(KB[k])}</td>` +
          `<td style="text-align:center; font-weight:bold; color:${ok(d) ? GREEN : RED}">${(d > 0 ? '+' : '') + Math.round(100 * d)} %-P.</td><td>${ok(d) ? '✓ ' : '✗ '}${kr}</td></tr>`; }).join('') +
        `<tr><td colspan="5" style="color:#555; padding-top:3px">${L('Kalibrierung ist in beiden Gruppen erfüllt: Der Score ist die tatsächliche Rückzahlwahrscheinlichkeit.', 'Calibration holds in both groups: the score is the actual repayment probability.')}</td></tr></table>`;
      const erf = rows.filter(([, k]) => ok(KA[k] - KB[k])).map(r => r[2]);
      root.setAttribute('data-ki-state', `${L('Fairness-Labor (Kreditscore, zwei Gruppen, Grundraten', 'fairness lab (credit score, two groups, base rates')} A ${pct(KA.grund)}, B ${pct(KB.grund)}): ` +
        `${L('Schwellen', 'thresholds')} A ${fmt(a)}, B ${fmt(b)}; ${L('Zusagequote', 'approval rate')} ${pct(KA.quote)}/${pct(KB.quote)}, TPR ${pct(KA.tpr)}/${pct(KB.tpr)}, FPR ${pct(KA.fpr)}/${pct(KB.fpr)}, ` +
        `${L('Präzision', 'precision')} ${pct(KA.prec)}/${pct(KB.prec)}; ${L('erfüllt (±3 Prozentpunkte)', 'satisfied (±3 percentage points)')}: ${erf.join(', ') || L('keines', 'none')}`);
    }
    [tA, tB].forEach(i => i.addEventListener('input', draw));
    b1.onclick = () => { tB.value = tA.value; fire(tB); };
    b2.onclick = () => { tB.value = suche(k => k.quote, kenn(G.A, +tA.value).quote); fire(tB); };
    b3.onclick = () => { tB.value = suche(k => k.tpr, kenn(G.A, +tA.value).tpr); fire(tB); };
    guard(root); draw();
  }

  // ======================================================================= 2) AI-Act-Quiz
  const KL = { v: [L('verboten', 'prohibited'), RED], h: [L('hohes Risiko', 'high risk'), ORANGE], t: [L('Transparenzpflicht', 'transparency obligation'), '#B8930A'], m: [L('minimales Risiko', 'minimal risk'), GREEN] };
  const FAELLE = [
    ['m', L('Ein Spot-Sprayer erkennt Unkraut per Kamera und spritzt nur dort, wo Unkraut steht.', 'A spot sprayer detects weeds with a camera and only sprays where weeds grow.'),
      L('Weder verboten noch in der Hochrisiko-Liste. Der AI Act bringt keine neuen Pflichten – Maschinen- und Pflanzenschutzrecht gelten natürlich weiter.', 'Neither prohibited nor on the high-risk list. The AI Act adds no new obligations – machinery and plant protection law still apply.')],
    ['t', L('Der Chatbot einer Landwirtschaftskammer beantwortet Fragen zu Förderanträgen.', "A chamber of agriculture's chatbot answers questions about subsidy applications."),
      L('Menschen müssen erkennen können, dass sie mit einer KI sprechen (Art. 50). Sonst keine besonderen Pflichten.', 'People must be able to tell that they are talking to an AI (Art. 50). Otherwise no special obligations.')],
    ['h', L('Eine Software bewertet Bewerbungen von Saisonarbeitskräften und sortiert sie vor.', 'Software scores applications from seasonal workers and pre-sorts them.'),
      L('Personalauswahl gehört zu den Hochrisiko-Bereichen (Anhang III, Beschäftigung): Risikomanagement, Datenqualität, Dokumentation, menschliche Aufsicht.', 'Recruitment is one of the high-risk areas (Annex III, employment): risk management, data quality, documentation, human oversight.')],
    ['v', L('Eine Kamera im Melkstand erkennt die Emotionen der Mitarbeitenden, um ihre Motivation zu bewerten.', 'A camera in the milking parlour recognises the emotions of employees to assess their motivation.'),
      L('Emotionserkennung am Arbeitsplatz ist verboten (Art. 5), außer aus medizinischen oder Sicherheitsgründen.', 'Emotion recognition in the workplace is prohibited (Art. 5), except for medical or safety reasons.')],
    ['h', L('Eine Bank prüft per KI die Kreditwürdigkeit einer Hofnachfolgerin für einen Privatkredit.', 'A bank uses AI to assess the creditworthiness of a farm successor for a personal loan.'),
      L('Kreditwürdigkeitsprüfung natürlicher Personen ist ein Hochrisiko-Anwendungsfall (Anhang III).', 'Creditworthiness assessment of natural persons is a high-risk use case (Annex III).')],
    ['v', L('Eine Behörde vergibt Punkte für „gutes Verhalten“ und kürzt bei niedrigem Wert Leistungen in ganz anderen Lebensbereichen.', 'An authority awards points for "good behaviour" and cuts benefits in unrelated areas of life when the score is low.'),
      L('Social Scoring mit solchen Nachteilen ist verboten (Art. 5).', 'Social scoring with such detrimental effects is prohibited (Art. 5).')],
    ['t', L('Ein Lohnunternehmen erstellt mit generativer KI ein realistisches Video, in dem ein bekannter Politiker scheinbar für seine Dienste wirbt.', 'A contractor uses generative AI to create a realistic video in which a well-known politician appears to advertise its services.'),
      L('Deepfakes müssen als künstlich erzeugt gekennzeichnet werden (Art. 50). Unabhängig davon verletzt das Video vermutlich Persönlichkeitsrechte.', 'Deepfakes must be labelled as artificially generated (Art. 50). Independently of that, the video probably violates personality rights.')],
    ['m', L('Ein Betrieb sagt den Ertrag seiner Schläge aus Satelliten- und Wetterdaten vorher.', 'A farm predicts the yield of its fields from satellite and weather data.'),
      L('Ertragsprognose für die eigene Planung: minimales Risiko, keine neuen Pflichten.', 'Yield forecasting for its own planning: minimal risk, no new obligations.')],
    ['h', L('Eine KI bewertet Prüfungen und entscheidet mit über die Zulassung zum Masterstudium.', 'An AI grades exams and helps decide admission to a master’s programme.'),
      L('Zugang zu Bildung und Bewertung von Lernergebnissen sind Hochrisiko-Bereiche (Anhang III).', 'Access to education and evaluation of learning outcomes are high-risk areas (Annex III).')],
    ['m', L('Ein E-Mail-Programm sortiert Spam automatisch aus.', 'An e-mail program automatically filters out spam.'),
      L('Klassisches Beispiel für minimales Risiko.', 'Classic example of minimal risk.')],
  ];
  function aiact(root) {
    const idxIn = el('input', { type: 'hidden', value: 0 }), antIn = el('input', { type: 'hidden', value: '' });
    const karte = el('div', { style: 'font-size:0.8em; padding:14px 18px; margin:10px auto; max-width:900px; background:#F4F6FA; border-left:5px solid #2F6FDF; border-radius:6px; min-height:58px' });
    const knoepfe = Object.entries(KL).map(([k, [t, c]]) => { const b = btn(t); b.dataset.k = k; b.style.borderColor = c; b.style.color = c; b.style.fontWeight = 'bold'; return b; });
    const weiter = btn(L('nächster Fall →', 'next case →')), neu = btn(L('neu starten', 'restart'));
    const rueck = el('div', { style: 'font-size:0.7em; max-width:900px; margin:8px auto; min-height:70px' });
    const info = el('div', { class: 'lw-stats' });
    root.append(el('div', { class: 'lw-ctrl' }, [el('span', { class: 'lw-btns' }, knoepfe), idxIn, antIn]), karte, rueck, el('div', { class: 'lw-ctrl' }, [el('span', { class: 'lw-btns' }, [weiter, neu])]), info);
    function draw() {
      const i = Math.min(+idxIn.value, FAELLE.length - 1), ant = antIn.value.split(','), [loes, text, erkl] = FAELLE[i], a = ant[i];
      const richtig = FAELLE.filter((f, j) => ant[j] === f[0]).length, beantwortet = ant.filter(x => x).length;
      karte.innerHTML = `<b>${L('Fall', 'Case')} ${i + 1}/${FAELLE.length}:</b> ${text}`;
      knoepfe.forEach(b => { b.disabled = !!a; b.style.background = a && b.dataset.k === loes ? '#E3F4EC' : a && b.dataset.k === a ? '#FBE3E3' : ''; });
      rueck.innerHTML = a ? `<b style="color:${a === loes ? GREEN : RED}">${a === loes ? L('Richtig', 'Correct') : L('Nicht ganz', 'Not quite')}: ${KL[loes][0]}.</b> ${erkl}` :
        `<span style="color:#666">${L('Welche Risikoklasse hat dieser Fall nach dem EU AI Act?', 'Which risk class does this case have under the EU AI Act?')}</span>`;
      weiter.disabled = !a || i === FAELLE.length - 1;
      info.innerHTML = `<span>${L('richtig', 'correct')}: <b>${richtig}/${beantwortet}</b></span><span style="color:#777">${L('vereinfachte Zuordnung, keine Rechtsberatung', 'simplified classification, not legal advice')}</span>`;
      root.setAttribute('data-ki-state', `${L('AI-Act-Quiz', 'AI Act quiz')}: ${L('Fall', 'case')} ${i + 1}/${FAELLE.length} ${L('„', '"')}${text}${L('“', '"')}; ` +
        (a ? `${L('Antwort', 'answer')}: ${KL[a][0]} – ${a === loes ? L('richtig', 'correct') : L('falsch, richtig wäre', 'wrong, correct is') + ' ' + KL[loes][0]}` : L('noch nicht beantwortet', 'not answered yet')) +
        `; ${L('Punkte', 'score')} ${richtig}/${beantwortet}`);
    }
    knoepfe.forEach(b => (b.onclick = () => { const ant = antIn.value.split(','); ant[+idxIn.value] = b.dataset.k; antIn.value = ant.join(','); fire(antIn); }));
    weiter.onclick = () => { idxIn.value = Math.min(+idxIn.value + 1, FAELLE.length - 1); fire(idxIn); };
    neu.onclick = () => { antIn.value = ''; idxIn.value = 0; fire(idxIn); };
    [idxIn, antIn].forEach(i => i.addEventListener('input', draw));
    guard(root); draw();
  }

  window.GESWIDGETS = { fairness, aiact };
  Object.assign(window.NN_WIDGETS = window.NN_WIDGETS || {}, window.GESWIDGETS);   // bei widgets.js anmelden
})();
