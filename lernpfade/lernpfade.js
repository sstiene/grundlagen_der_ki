/* Lernpfade – kleine Übungsmodule mit Ergebniskontrolle (Ergebnis eintragen → nächster Schritt).
 * Reines JavaScript, läuft offline und auf GitHub Pages. Inhalte: module/*.js (LP.modul({...})) und pfade.js (LP.pfad({...})).
 * Richtige Antworten stehen nur als Prüfsumme in den Moduldateien (cyrb53 über "modul|schritt|normierte Antwort");
 * neue Prüfsummen erzeugt tools/lernpfad_hash.py. Fortschritt nur im Browser (localStorage) und als Datei (Export/Import).
 * Seiten: index.html (Pfade und Pfadkarte), modul.html?m=<modul>&p=<pfad> (ein Modul Schritt für Schritt); optional &lang=de|en.
 */
(function () {
  const LP = window.LP = window.LP || {};
  LP.MODULE = LP.MODULE || {}; LP.PFADE = LP.PFADE || [];
  LP.modul = m => { LP.MODULE[m.id] = m; };
  LP.pfad = p => { LP.PFADE.push(p); };

  // ---------- Sprache ----------
  let LANG = (navigator.language || 'de').startsWith('de') ? 'de' : 'en';
  try { LANG = localStorage.getItem('uebersichtLang') || LANG; } catch (e) { }
  // ?lang=de|en in der Adresse (z. B. Links aus Tutorials und Folien) hat Vorrang und wird gemerkt
  const LANG_URL = new URLSearchParams(location.search).get('lang');
  if (LANG_URL === 'de' || LANG_URL === 'en') { LANG = LANG_URL; try { localStorage.setItem('uebersichtLang', LANG); } catch (e) { } }
  const LX = () => (LANG === 'de' ? 0 : 1);
  const T = x => (Array.isArray(x) ? (x[LX()] != null ? x[LX()] : x[0]) : (x == null ? '' : x));
  const TX = {
    de: {
      titel: 'Lernpfade', unter: 'Kleine Übungsmodule zum Praktikum: Aufgabe lösen, Ergebnis eintragen, weiter. Wer richtig liegt, kommt zum nächsten Schritt.',
      xp: 'XP', stufe: 'Stufe', module: 'Module', fertig: 'fertig', start: 'Starten', weiter: 'Weiter', zurueck: '← Alle Lernpfade', pfad: 'Lernpfad',
      gesperrt: 'Erst das vorige Modul abschließen', min: 'Min.', schritte: 'Schritte', katalog: 'Alle Module', katalogKurz: 'Jedes Modul frei wählbar, geordnet nach Herkunft.',
      herkunft: { 0: 'Ergänzungen', 1: 'Aufgabenblatt 1 · Arbeiten mit Daten', 2: 'Aufgabenblatt 2 · Daten bereinigen', 3: 'Aufgabenblatt 3 · Clustering', 4: 'Aufgabenblatt 4 · Klassifikation', 5: 'Aufgabenblatt 5 · Neuronale Netze mit PyTorch', 6: 'Aufgabenblatt 6 · Coding Agents' },
      lernziele: 'Lernziele', daten: 'Daten', folien: 'Folien zum Thema', kapitel: 'Kapitel', pruefen: 'Prüfen', richtig: 'Richtig!', falsch: 'Noch nicht richtig.', ungueltig: 'Bitte eine Zahl eingeben.',
      hinweis: '💡 Hinweis', kiHinweis: '🤖 KI-Hinweis', ueberspringen: 'Überspringen', uebersprungen: 'übersprungen', speichern: 'Speichern und weiter', mehrText: 'Bitte etwas ausführlicher antworten.',
      pruefpunkte: 'Prüfen Sie Ihre Antwort: Haben Sie an Folgendes gedacht?', ihrErgebnis: 'Ihre Eingabe', kopieren: 'kopieren', kopiert: 'kopiert ✓', eingabe: 'Ihre Antwort',
      modulFertig: 'Modul abgeschlossen!', naechstes: 'Nächstes Modul ▶', zumPfad: 'Zur Pfadkarte', markdown: '⬇ Antworten als Markdown', fehlerfrei: 'Fehlerfrei',
      abzeichen: 'Abzeichen', keineAbz: 'Noch keine – schließen Sie ein Modul ab.', exp: '💾 Fortschritt sichern', imp: '📂 Fortschritt laden', reset: 'Fortschritt löschen',
      resetFrage: 'Wirklich den gesamten Fortschritt in diesem Browser löschen? Klicken Sie zum Bestätigen erneut.', geladen: 'Fortschritt geladen.', fehlerDatei: 'Die Datei ist kein Lernpfad-Fortschritt.',
      speicherHinweis: 'Ihr Fortschritt bleibt nur in diesem Browser. Sichern Sie ihn als Datei, wenn Sie den Rechner wechseln.',
      unbekannt: 'Dieses Modul gibt es nicht.', versuche: n => `${n} Versuch${n === 1 ? '' : 'e'}`, xpPlus: n => `+${n} XP`,
      ki: (m, s, f, a) => `Ich bearbeite das Übungsmodul „${m}“, Schritt „${s}“. Aufgabe: ${f}${a ? ` Meine letzte Antwort „${a}“ war falsch.` : ''} Gib mir einen Hinweis zum Vorgehen, ohne die Lösung zu verraten.`,
      kopiertKi: 'Frage für die KI in die Zwischenablage kopiert.', schritt: 'Schritt', von: 'von',
    },
    en: {
      titel: 'Learning paths', unter: 'Small exercise modules for the lab course: solve the task, enter the result, move on. Only a correct result unlocks the next step.',
      xp: 'XP', stufe: 'Level', module: 'modules', fertig: 'done', start: 'Start', weiter: 'Next', zurueck: '← All learning paths', pfad: 'Learning path',
      gesperrt: 'Finish the previous module first', min: 'min', schritte: 'steps', katalog: 'All modules', katalogKurz: 'Pick any module, ordered by origin.',
      herkunft: { 0: 'Extras', 1: 'Exercise sheet 1 · Working with data', 2: 'Exercise sheet 2 · Cleaning data', 3: 'Exercise sheet 3 · Clustering', 4: 'Exercise sheet 4 · Classification', 5: 'Exercise sheet 5 · Neural networks in PyTorch', 6: 'Exercise sheet 6 · Coding agents' },
      lernziele: 'Learning objectives', daten: 'Data', folien: 'Slides on this topic', kapitel: 'Chapter', pruefen: 'Check', richtig: 'Correct!', falsch: 'Not right yet.', ungueltig: 'Please enter a number.',
      hinweis: '💡 Hint', kiHinweis: '🤖 AI hint', ueberspringen: 'Skip', uebersprungen: 'skipped', speichern: 'Save and continue', mehrText: 'Please answer in a little more detail.',
      pruefpunkte: 'Check your answer: did you think of the following?', ihrErgebnis: 'Your input', kopieren: 'copy', kopiert: 'copied ✓', eingabe: 'Your answer',
      modulFertig: 'Module completed!', naechstes: 'Next module ▶', zumPfad: 'Back to the path map', markdown: '⬇ Answers as Markdown', fehlerfrei: 'Flawless',
      abzeichen: 'Badges', keineAbz: 'None yet – complete a module.', exp: '💾 Save progress', imp: '📂 Load progress', reset: 'Delete progress',
      resetFrage: 'Really delete all progress in this browser? Click again to confirm.', geladen: 'Progress loaded.', fehlerDatei: 'This file is not a learning path progress file.',
      speicherHinweis: 'Your progress stays in this browser only. Save it as a file if you switch computers.',
      unbekannt: 'This module does not exist.', versuche: n => `${n} attempt${n === 1 ? '' : 's'}`, xpPlus: n => `+${n} XP`,
      ki: (m, s, f, a) => `I am working on the exercise module “${m}”, step “${s}”. Task: ${f}${a ? ` My last answer “${a}” was wrong.` : ''} Give me a hint on how to proceed without revealing the solution.`,
      kopiertKi: 'Question for the AI copied to the clipboard.', schritt: 'Step', von: 'of',
    },
  };
  const L = () => TX[LANG] || TX.de;
  LP.T = T; LP.L = L;

  // ---------- Prüfsumme (cyrb53, identisch in tools/lernpfad_hash.py) ----------
  function cyrb53(str, seed = 0) {
    let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
    for (let i = 0, ch; i < str.length; i++) { ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  // Normierung der Eingabe – muss zu normiere() in tools/lernpfad_hash.py passen
  function normZahl(s, n) {
    s = String(s).trim().replace(/[\s'%]/g, '').replace(/[−–]/g, '-');
    if (/^-?\d{1,3}([.,]\d{3}){2,}$/.test(s) || (n === 0 && /^-?\d{1,3}[.,]\d{3}$/.test(s))) s = s.replace(/[.,]/g, '');   // Tausendertrennzeichen
    s = s.replace(',', '.');
    if (!/^-?\d*\.?\d+(e-?\d+)?$/i.test(s)) return null;
    const v = Number(s); if (!isFinite(v)) return null;
    const r = Math.round(v * Math.pow(10, n)) / Math.pow(10, n);
    return (Object.is(r, -0) ? 0 : r).toFixed(n);
  }
  const normText = s => String(s).toLowerCase().replace(/[`"'„“”‚‘’«»]/g, '').replace(/\s+/g, '').replace(/\.+$/, '');
  LP.pruefe = (mid, st, eingabe) => {          // → true/false/null (null = ungültige Zahl)
    let norm;
    if (st.typ === 'zahl') { norm = normZahl(eingabe, st.nachkomma || 0); if (norm == null) return null; }
    else if (st.typ === 'text') norm = normText(eingabe);
    else if (st.typ === 'wahl') norm = 'o' + eingabe;
    else return true;
    return (st.ok || []).includes(cyrb53(`${mid}|${st.id}|${norm}`));
  };
  LP._hash = cyrb53; LP._normZahl = normZahl; LP._normText = normText;

  // ---------- Fortschritt ----------
  const KID = (window.KURS && window.KURS.id) || 'kurs', KEY = 'lernpfade:' + KID, FORMAT = KID + '-lernpfade';
  let S = null;
  function lade() { try { S = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { S = null; } if (!S || typeof S !== 'object' || !S.m) S = { v: 1, m: {} }; return S; }
  function sichere() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  const ms = id => (S.m[id] = S.m[id] || { s: {} });
  const schrittFertig = (mid, st) => { const x = (S.m[mid] || { s: {} }).s[st.id]; return !!(x && x.st); };
  const modulFertig = id => { const m = LP.MODULE[id]; return !!(m && m.schritte.every(st => schrittFertig(id, st))); };
  const modulFehlerfrei = id => { const m = LP.MODULE[id]; if (!modulFertig(id)) return false;
    return m.schritte.every(st => { const x = S.m[id].s[st.id]; return ['info', 'reflexion'].includes(st.typ) || (x.st === 'ok' && x.v === 1 && !x.h); }); };
  function xpVon(mid, st) {
    const x = (S.m[mid] || { s: {} }).s[st.id]; if (!x || !x.st) return 0;
    if (st.typ === 'info') return 0; if (x.st === 'skip') return 0; if (st.typ === 'reflexion') return 5;
    return x.v === 1 && !x.h ? 10 : 5;
  }
  function gesamtXp() { lade(); let xp = 0; Object.keys(LP.MODULE).forEach(id => { LP.MODULE[id].schritte.forEach(st => xp += xpVon(id, st)); if (modulFertig(id)) xp += 20; }); return xp; }
  LP.stand = () => { lade(); const xp = gesamtXp(); return { xp, stufe: Math.floor(xp / 100) + 1, rest: xp % 100 }; };
  LP.modulFertig = id => { lade(); return modulFertig(id); };

  // ---------- Hilfen ----------
  const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e[k] = v; else e.setAttribute(k, v); }
    (Array.isArray(kids) ? kids : [kids]).forEach(c => c != null && e.append(c)); return e; };
  const plain = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return d.textContent.replace(/\s+/g, ' ').trim(); };
  const param = k => new URLSearchParams(location.search).get(k);
  const setzen = r => { if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([r]).catch(() => { }); };
  function pfadModule(p) { return p.abschnitte.flatMap(a => a.module).filter(id => LP.MODULE[id]); }
  function katalog() {
    const gruppen = {}; Object.values(LP.MODULE).forEach(m => { (gruppen[m.blatt || 0] = gruppen[m.blatt || 0] || []).push(m.id); });
    return { id: 'alle', frei: true, icon: '🗂️', titel: [TX.de.katalog, TX.en.katalog], kurz: [TX.de.katalogKurz, TX.en.katalogKurz],
      abschnitte: Object.keys(gruppen).map(Number).sort((a, b) => (a || 99) - (b || 99)).map(b => ({ titel: [TX.de.herkunft[b], TX.en.herkunft[b]], module: gruppen[b] })) };
  }
  const allePfade = () => LP.PFADE.concat([katalog()]);
  const pfadVon = id => allePfade().find(p => p.id === id);
  function offen(p, id) {             // in einem Pfad: Modul frei, wenn das vorige abgeschlossen ist
    if (p.frei) return true; const l = pfadModule(p), i = l.indexOf(id); return i <= 0 || modulFertig(l[i - 1]) || modulFertig(id);
  }
  function kiFragen(text, meldeEl) {
    if (window.KI_TUTOR_FRAGE) return window.KI_TUTOR_FRAGE(text);
    try { navigator.clipboard.writeText(text); if (meldeEl) meldeEl.textContent = L().kopiertKi; } catch (e) { }
  }
  function sprachKnoepfe(root) {
    root.querySelectorAll('.sprache button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.l === LANG);
      b.onclick = () => { LANG = b.dataset.l; try { localStorage.setItem('uebersichtLang', LANG); } catch (e) { } location.reload(); }; });
    document.documentElement.lang = LANG;
    document.querySelectorAll('[data-de]').forEach(e => { e.innerHTML = e.dataset[LANG] || e.dataset.de; });
  }
  function xpLeiste() {
    const s = LP.stand();
    return el('div', { class: 'lp-xp', title: `${s.xp} XP` }, [el('span', { class: 'lp-stufe' }, [`${L().stufe} ${s.stufe}`]),
      el('span', { class: 'lp-xpbar' }, [el('i', { style: `width:${s.rest}%` })]), el('b', {}, [`${s.xp} ${L().xp}`])]);
  }

  // ---------- Übersicht: Pfade und Pfadkarte ----------
  function uebersicht(root) {
    lade(); const pid = param('p'), p = pid && pfadVon(pid);
    root.innerHTML = '';
    if (!p) {
      const g = el('div', { class: 'lp-pfade' });
      allePfade().forEach(pp => {
        const l = pfadModule(pp), f = l.filter(modulFertig).length, pr = l.length ? Math.round(100 * f / l.length) : 0;
        const k = el('a', { class: 'lp-pfadkachel' + (pp.frei ? ' frei' : ''), href: `?p=${pp.id}` }, [
          el('div', { class: 'lp-pk-kopf' }, [el('span', { class: 'lp-icon' }, [pp.icon || '🧭']), el('div', {}, [el('div', { class: 'lp-num' }, [pp.frei ? L().katalog : L().pfad]), el('h2', {}, [T(pp.titel)])])]),
          el('p', {}, [T(pp.kurz)]),
          el('div', { class: 'lp-fortschritt' }, [el('i', { style: `width:${pr}%` })]),
          el('div', { class: 'lp-meta' }, [`${f}/${l.length} ${L().module} ${L().fertig}`, el('span', { class: 'lp-los' }, [f ? L().weiter + ' ▶' : L().start + ' ▶'])])]);
        g.append(k);
      });
      root.append(g, abzeichen(), werkzeuge());
      return;
    }
    // Pfadkarte
    const l = pfadModule(p), f = l.filter(modulFertig).length;
    root.append(el('div', { class: 'lp-kartenkopf' }, [el('a', { href: 'index.html', class: 'lp-zurueck' }, [L().zurueck]),
      el('h2', {}, [(p.icon || '🧭') + ' ' + T(p.titel)]), el('p', {}, [T(p.kurz)]),
      el('div', { class: 'lp-fortschritt gross' }, [el('i', { style: `width:${l.length ? 100 * f / l.length : 0}%` })]),
      el('div', { class: 'lp-meta' }, [`${f}/${l.length} ${L().module} ${L().fertig}`])]));
    let n = 0; const naechstes = l.find(id => !modulFertig(id) && offen(p, id));
    p.abschnitte.forEach(a => {
      const sec = el('section', { class: 'lp-abschnitt' }, [el('h3', {}, [T(a.titel)])]);
      if (a.kurz) sec.append(el('p', { class: 'lp-abs-kurz' }, [T(a.kurz)]));
      const pfad = el('div', { class: 'lp-weg' });
      a.module.filter(id => LP.MODULE[id]).forEach(id => {
        const m = LP.MODULE[id], fe = modulFertig(id), auf = offen(p, id), ff = fe && modulFehlerfrei(id);
        const cls = 'lp-knoten ' + (fe ? 'fertig' : auf ? 'offen' : 'zu') + (id === naechstes ? ' jetzt' : '') + ' pos' + (n++ % 4);
        const inner = [el('span', { class: 'lp-kreis' }, [fe ? (ff ? '★' : '✓') : auf ? (m.icon || '▶') : '🔒']),
          el('span', { class: 'lp-kn-text' }, [el('b', {}, [T(m.titel)]), el('small', {}, [`${m.schritte.length} ${L().schritte} · ~${m.dauer || 10} ${L().min}` + (m.bonus ? ' · Bonus' : '')])])];
        pfad.append(auf ? el('a', { class: cls, href: `modul.html?m=${id}&p=${p.id}` }, inner) : el('span', { class: cls, title: L().gesperrt }, inner));
      });
      sec.append(pfad); root.append(sec);
    });
  }
  function abzeichen() {
    const box = el('section', { class: 'lp-abzeichen' }, [el('h3', {}, [L().abzeichen])]), row = el('div', { class: 'lp-abz-reihe' });
    LP.PFADE.forEach(p => { const l = pfadModule(p); if (l.length && l.every(modulFertig)) row.append(el('span', { class: 'lp-abz gold', title: T(p.titel) }, ['🏅 ' + T(p.titel)])); });
    Object.keys(LP.MODULE).forEach(id => { if (modulFertig(id)) row.append(el('span', { class: 'lp-abz' + (modulFehlerfrei(id) ? ' stern' : ''), title: modulFehlerfrei(id) ? L().fehlerfrei : '' },
      [(modulFehlerfrei(id) ? '★ ' : '✓ ') + T(LP.MODULE[id].titel)])); });
    box.append(row.childNodes.length ? row : el('p', { class: 'lp-leise' }, [L().keineAbz])); return box;
  }
  function werkzeuge() {
    const meld = el('span', { class: 'lp-leise' }, [L().speicherHinweis]);
    const exp = el('button', { type: 'button', onclick: () => {
      const blob = new Blob([JSON.stringify({ format: FORMAT, version: 1, gespeichert: new Date().toISOString(), m: lade().m }, null, 1)], { type: 'application/json' });
      const a = el('a', { href: URL.createObjectURL(blob), download: `lernpfade-${new Date().toISOString().slice(0, 10)}.json` }); document.body.append(a); a.click(); a.remove(); } }, [L().exp]);
    const imp = el('button', { type: 'button', onclick: () => {
      const i = el('input', { type: 'file', accept: '.json,application/json' });
      i.onchange = async () => { try { const d = JSON.parse(await i.files[0].text()); if (d.format !== FORMAT || !d.m) throw 0;
        lade(); Object.assign(S.m, d.m); sichere(); meld.textContent = L().geladen; setTimeout(() => location.reload(), 600); } catch (e) { meld.textContent = L().fehlerDatei; } };
      i.click(); } }, [L().imp]);
    let scharf = false;
    const del = el('button', { type: 'button', class: 'lp-gefahr', onclick: () => { if (!scharf) { scharf = true; meld.textContent = L().resetFrage; return; }
      S = { v: 1, m: {} }; sichere(); location.reload(); } }, [L().reset]);
    return el('section', { class: 'lp-werkzeuge' }, [exp, imp, del, meld]);
  }

  // ---------- Modul: Schritt für Schritt ----------
  function modulSeite(root) {
    lade(); const mid = param('m'), m = LP.MODULE[mid], p = pfadVon(param('p') || '') || null;
    root.innerHTML = '';
    if (!m) { root.append(el('p', {}, [L().unbekannt]), el('a', { href: 'index.html' }, [L().zurueck])); return; }
    document.title = T(m.titel) + ' · ' + L().titel;
    const kopf = el('div', { class: 'lp-modulkopf' }, [
      el('a', { class: 'lp-zurueck', href: p ? `index.html?p=${p.id}` : 'index.html' }, [p ? '← ' + T(p.titel) : L().zurueck]),
      el('h1', {}, [(m.icon ? m.icon + ' ' : '') + T(m.titel)]), el('p', { class: 'lp-kurz' }, [T(m.kurz)])]);
    const info = el('div', { class: 'lp-info' });
    if (m.lernziele) info.append(el('div', {}, [el('b', {}, [L().lernziele]), el('ul', {}, m.lernziele.map(z => el('li', { html: T(z) })))]));
    const neben = el('div', {});
    if (m.daten) neben.append(el('p', { html: `<b>${L().daten}:</b> ${T(m.daten)}` }));
    if (m.kapitel && m.kapitel.length) neben.append(el('p', {}, [el('b', {}, [L().folien + ': ']), ...m.kapitel.map((k, i) => {
      const nn = String(k).padStart(2, '0'); return el('a', { href: `../kapitel${nn}/kapitel${nn}${LANG === 'de' ? '' : '.en'}.html`, class: 'lp-kap' }, [`${L().kapitel} ${k}`]); })]));
    neben.append(el('p', { class: 'lp-leise' }, [`${m.schritte.length} ${L().schritte} · ~${m.dauer || 10} ${L().min}`]));
    info.append(neben);
    const balken = el('div', { class: 'lp-schrittbalken' }), liste = el('div', { class: 'lp-schritte' }), ende = el('div', {});
    let halt = null;   // gerade gelöster Schritt: Rückmeldung zeigen, nächster Schritt erst nach „Weiter“
    root.append(kopf, info, balken, liste, ende);

    function zeichne(fokus) {
      lade(); balken.innerHTML = ''; liste.innerHTML = ''; ende.innerHTML = '';
      const aktuell = m.schritte.findIndex(st => !schrittFertig(mid, st)), hi = halt ? m.schritte.findIndex(st => st.id === halt) : -1;
      m.schritte.forEach((st, i) => {
        const x = (S.m[mid] || { s: {} }).s[st.id];
        balken.append(el('span', { class: 'lp-punkt' + (x && x.st ? (x.st === 'skip' ? ' skip' : ' ok') : i === aktuell ? ' jetzt' : ''), title: T(st.titel) }));
        if ((hi >= 0 && i > hi) || (hi < 0 && aktuell >= 0 && i > aktuell)) { liste.append(el('div', { class: 'lp-schritt zu' }, [el('span', { class: 'lp-nr' }, [String(i + 1)]), el('span', {}, ['🔒 ' + T(st.titel)])])); return; }
        liste.append(schrittKarte(st, i, hi < 0 && i === aktuell, i === hi));
      });
      if (aktuell < 0 && hi < 0) ende.append(abschluss());
      setzen(liste);
      if (fokus) { const f = liste.querySelector('.lp-schritt.aktiv'); if (f) { f.scrollIntoView({ behavior: 'smooth', block: 'center' }); const inp = f.querySelector('input, textarea'); if (inp) setTimeout(() => inp.focus({ preventScroll: true }), 300); } }
    }

    function schrittKarte(st, i, aktiv, frisch) {
      const x = ms(mid).s[st.id] = ms(mid).s[st.id] || {}, fertig = !!x.st;
      const karte = el('div', { class: 'lp-schritt' + (aktiv ? ' aktiv' : '') + (frisch ? ' aktiv frisch' : '') + (fertig ? ' erledigt' + (x.st === 'skip' ? ' skip' : '') : '') });
      const kopfzeile = el('div', { class: 'lp-schrittkopf' }, [el('span', { class: 'lp-nr' }, [fertig ? (x.st === 'skip' ? '↷' : '✓') : String(i + 1)]),
        el('b', {}, [T(st.titel)]), fertig ? el('span', { class: 'lp-leise' }, [x.st === 'skip' ? L().uebersprungen : (['zahl', 'text', 'wahl'].includes(st.typ) ? L().versuche(x.v || 1) : '')]) : null]);
      karte.append(kopfzeile);
      const koerper = el('div', { class: 'lp-koerper' });
      if (fertig && !aktiv && !frisch) { koerper.hidden = true; kopfzeile.style.cursor = 'pointer'; kopfzeile.onclick = () => { koerper.hidden = !koerper.hidden; setzen(koerper); }; }
      if (st.text) koerper.append(el('div', { class: 'lp-text', html: T(st.text) }));
      if (st.code) {
        const pre = el('pre', { class: 'lp-code' }, [el('code', {}, [st.code])]);
        const kb = el('button', { type: 'button', class: 'lp-kopier', onclick: () => { try { navigator.clipboard.writeText(st.code); kb.textContent = L().kopiert; } catch (e) { } } }, [L().kopieren]);
        koerper.append(el('div', { class: 'lp-codebox' }, [kb, pre]));
      }
      if (st.frage) koerper.append(el('div', { class: 'lp-frage', html: T(st.frage) }));
      const meld = el('div', { class: 'lp-meldung' });
      const knoepfe = el('div', { class: 'lp-knoepfe' });
      const weiterK = () => el('button', { type: 'button', class: 'lp-haupt', onclick: () => { halt = null; zeichne(true); } }, [L().weiter + ' ▶']);
      const loesung = () => { if (st.erklaerung) koerper.append(el('div', { class: 'lp-erkl', html: T(st.erklaerung) })); };

      if (st.typ === 'info') {
        if (!fertig) knoepfe.append(el('button', { type: 'button', class: 'lp-haupt', onclick: () => { x.st = 'ok'; sichere(); zeichne(true); } }, [L().weiter + ' ▶']));
      } else if (st.typ === 'reflexion') {
        const ta = el('textarea', { rows: 4, placeholder: L().eingabe }); ta.value = x.t || '';
        ta.addEventListener('keydown', e => e.stopPropagation());
        koerper.append(ta);
        const zeigePunkte = () => { if (st.pruefpunkte) koerper.append(el('div', { class: 'lp-erkl' }, [el('b', {}, [L().pruefpunkte]), el('ul', {}, st.pruefpunkte.map(q => el('li', { html: T(q) })))])); };
        if (fertig) { ta.readOnly = true; zeigePunkte(); if (frisch) knoepfe.append(weiterK()); }
        else knoepfe.append(el('button', { type: 'button', class: 'lp-haupt', onclick: () => {
          if (ta.value.trim().length < (st.min || 30)) { meld.className = 'lp-meldung nein'; meld.textContent = L().mehrText; return; }
          x.t = ta.value.trim(); x.st = 'txt'; sichere(); halt = st.id; zeichne(false); aktualisiereXp(); } }, [L().speichern]));
      } else {
        let feld;
        if (st.typ === 'wahl') {
          feld = el('div', { class: 'lp-optionen' });
          st.optionen.forEach((o, j) => { const b = el('button', { type: 'button', class: 'lp-option' + (fertig && x.a === String(j) ? ' gewaehlt' : ''), html: `<b>${'ABCDEFGH'[j]}</b> ${T(o)}` });
            if (fertig) b.disabled = true; else b.onclick = () => pruefe(String(j), b); feld.append(b); });
        } else {
          const inp = el('input', { type: 'text', inputmode: st.typ === 'zahl' ? 'decimal' : 'text', placeholder: st.platzhalter ? T(st.platzhalter) : L().eingabe, autocomplete: 'off', spellcheck: 'false' });
          if (fertig) { inp.value = x.a || ''; inp.readOnly = true; }
          inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' && !fertig) pruefe(inp.value, inp); });
          feld = el('div', { class: 'lp-eingabe' }, [inp, st.einheit ? el('span', { class: 'lp-einheit' }, [T(st.einheit)]) : null]);
          if (!fertig) feld.append(el('button', { type: 'button', class: 'lp-haupt', onclick: () => pruefe(inp.value, inp) }, [L().pruefen]));
        }
        koerper.append(feld);
        if (fertig) { if (x.st === 'ok') { meld.className = 'lp-meldung ja'; meld.textContent = L().richtig + (frisch ? ' ' + L().xpPlus(xpVon(mid, st)) : ''); } loesung(); if (frisch) knoepfe.append(weiterK()); }
        else {
          const hl = st.hinweise || [];
          if (hl.length) knoepfe.append(el('button', { type: 'button', onclick: () => { x.h = Math.min(hl.length, (x.h || 0) + 1); sichere(); zeigeHinweise(); } }, [L().hinweis]));
          knoepfe.append(el('button', { type: 'button', onclick: () => kiFragen(L().ki(T(m.titel), T(st.titel), plain(T(st.frage || st.text)), x.letzte), meld) }, [L().kiHinweis]));
          if ((x.f || 0) >= 3) knoepfe.append(el('button', { type: 'button', class: 'lp-leise-k', onclick: () => { x.st = 'skip'; sichere(); zeichne(true); } }, [L().ueberspringen]));
          const hbox = el('div', { class: 'lp-hinweise' }); koerper.append(hbox);
          if (x.f) { meld.className = 'lp-meldung nein'; meld.textContent = `${L().falsch} (${L().versuche(x.f)})`; }
          const zeigeHinweise = () => { hbox.innerHTML = ''; hl.slice(0, x.h || 0).forEach((h, k) => hbox.append(el('div', { class: 'lp-hinweis', html: `<b>${L().hinweis.replace('💡 ', '💡 ')} ${k + 1}:</b> ${T(h)}` }))); setzen(hbox); };
          zeigeHinweise();
        }
        function pruefe(wert, quelle) {
          if (String(wert).trim() === '') return;
          const r = LP.pruefe(mid, st, wert);
          if (r === null) { meld.className = 'lp-meldung nein'; meld.textContent = L().ungueltig; return; }
          x.v = (x.v || 0) + 1;
          if (r) { x.st = 'ok'; x.a = String(wert).trim(); sichere(); halt = st.id; zeichne(false); aktualisiereXp();
            return; }
          x.f = (x.f || 0) + 1; x.letzte = String(wert).trim(); sichere();
          meld.className = 'lp-meldung nein'; meld.textContent = L().falsch + (x.f >= 3 ? '' : '');
          if (quelle && quelle.classList) { quelle.classList.remove('wackeln'); void quelle.offsetWidth; quelle.classList.add('wackeln'); }
          if (x.f === 3) zeichne(false);
        }
      }
      koerper.append(meld, knoepfe);
      karte.append(koerper);
      return karte;
    }

    function abschluss() {
      const idx = p ? pfadModule(p).indexOf(mid) : -1, nxt = idx >= 0 ? pfadModule(p)[idx + 1] : null;
      const box = el('div', { class: 'lp-abschluss' }, [el('div', { class: 'lp-pokal' }, [modulFehlerfrei(mid) ? '🌟' : '🎉']), el('h2', {}, [L().modulFertig]),
        modulFehlerfrei(mid) ? el('p', {}, ['★ ' + L().fehlerfrei]) : null]);
      const kn = el('div', { class: 'lp-knoepfe zentriert' });
      if (nxt) kn.append(el('a', { class: 'lp-haupt', href: `modul.html?m=${nxt}&p=${p.id}` }, [L().naechstes]));
      kn.append(el('a', { class: 'lp-knopf', href: p ? `index.html?p=${p.id}` : 'index.html' }, [L().zumPfad]));
      kn.append(el('button', { type: 'button', onclick: markdown }, [L().markdown]));
      box.append(kn); return box;
    }
    function markdown() {
      const zeilen = [`# ${plain(T(m.titel))}`, ''];
      m.schritte.forEach((st, i) => { const x = (S.m[mid].s[st.id]) || {}; if (st.typ === 'info') return;
        zeilen.push(`## ${i + 1}. ${plain(T(st.titel))}`, '', plain(T(st.frage || st.text)), '');
        if (st.typ === 'wahl') zeilen.push(`**${L().eingabe}:** ${x.a != null ? plain(T(st.optionen[Number(x.a)])) : '–'}`, '');
        else zeilen.push(`**${L().eingabe}:** ${x.st === 'skip' ? '(' + L().uebersprungen + ')' : (x.t || x.a || '–')}`, ''); });
      const blob = new Blob([zeilen.join('\n')], { type: 'text/markdown' });
      const a = el('a', { href: URL.createObjectURL(blob), download: `${mid}.md` }); document.body.append(a); a.click(); a.remove();
    }
    function aktualisiereXp() { const alt = document.querySelector('.lp-xp'); if (alt) alt.replaceWith(xpLeiste()); }
    zeichne(false);
  }

  // ---------- Start ----------
  function start() {
    sprachKnoepfe(document);
    const xpPlatz = document.getElementById('lp-xp'); if (xpPlatz) xpPlatz.append(xpLeiste());
    const r1 = document.getElementById('lp-uebersicht'); if (r1) uebersicht(r1);
    const r2 = document.getElementById('lp-modul'); if (r2) modulSeite(r2);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
})();
