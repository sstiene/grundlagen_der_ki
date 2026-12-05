/* Kursangaben für den gemeinsamen Motor (kapitelNN/widgets.js): KI-Tutor, Lernsession, Feedback.
 * Das ist die einzige kursspezifische JavaScript-Datei – widgets.js ist in allen Vorlesungen identisch.
 * Geladen von index.html und kapitelNN/widgets.html (vor widgets.js). Nach Änderungen alle Kapitel neu rendern
 * (das Lernskript bettet die Datei ein).
 */
window.KURS = {
  id: 'grundlagen_der_ki',                              // = Repository-Name
  repo: 'https://github.com/sstiene/grundlagen_der_ki', // Feedback-Issues, Link zur Tutor-Anleitung
  url: 'https://sstiene.github.io/grundlagen_der_ki/',  // veröffentlichte Seite (auch für tools/downloads.py)
  titel: { de: 'Grundlagen der Künstlichen Intelligenz', en: 'Foundations of Artificial Intelligence' },
  art: { de: 'Vorlesung', en: 'lecture' },              // Art der Veranstaltung …
  artGen: { de: 'der Vorlesung', en: 'the lecture' },   // … im Genitiv bzw. mit Artikel …
  artZu: { de: 'zur Vorlesung', en: 'about the lecture' }, // … und mit „zu“ (nur DE genutzt)
  niveau: { de: 'Bachelor-Niveau', en: 'bachelor level' },
  kontext: { de: 'Studiengang mit Agrar-Bezug', en: 'programme with an agricultural focus' },
  beispiel: { de: 'Gib mir ein Beispiel aus der Landwirtschaft.', en: 'Give me an example from agriculture.' },
  thema: { de: 'zum Gradientenabstieg', en: 'on gradient descent' },          // Beispiel „Zeig mir die Folie …“
  themaWo: { de: 'Wo wird der Gradientenabstieg erklärt?', en: 'Where is gradient descent explained?' },
  // Lernsession: Dateiformat und Präfix im Browser-Speicher. Für diese Vorlesung bleiben die bisherigen Werte,
  // damit gespeicherte Sessions gültig bleiben; neue Vorlesungen lassen beide Zeilen weg (Standard aus id).
  sessionFormat: 'grundlagen-ki-lernsession',
  speicherPraefix: ''
};
