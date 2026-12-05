/* MLOps-Widget für Kapitel 11 (Teil B): Datenfluss einer KI-Anwendung im Betrieb – von den Maschinen über Ingest,
 * Rohdaten, Labeling, Datenversionierung, Feature Store, Training/Experimente, Model Registry, Optimierung, Rollout
 * und Betrieb bis zum Monitoring und zurück. Bausteine anklicken; Szenarien Schritt für Schritt durchspielen;
 * Werkzeuge (Open Source, AWS, Azure) einblenden. Reines JavaScript, läuft offline.
 * Verwendung:  ::: {.nn-widget data-widget="mlops" data-szenario="frei"}
 *              :::
 */
(function () {
  const LANG = (document.documentElement.lang || 'de').slice(0, 2);
  const DE = LANG === 'de';
  const L = (de, en) => (DE ? de : en);

  // ---------- Bausteine ----------
  // col/row: Position im Raster (Zeile 1 links → rechts, Zeile 2 rechts → links)
  const ST = [
    { id: 'quellen', col: 0, row: 0, t: L('Maschinen &\nSensoren', 'Machines &\nsensors'), a: L('Bilder, GNSS, CAN', 'images, GNSS, CAN'),
      was: L('Kameras, GNSS, Maschinendaten (CAN-Bus/ISOBUS), Drohnen- und Satellitenbilder. Auf den Maschinen läuft das Modell – und genau dort entstehen auch die neuen Daten.',
        'Cameras, GNSS, machine data (CAN bus/ISOBUS), drone and satellite images. The model runs on the machines – and that is exactly where new data is created.'),
      erg: L('Rohdaten mit Metadaten: Zeit, Ort, Maschine, Kamera, Modellversion', 'raw data with metadata: time, location, machine, camera, model version'),
      ohne: L('Ohne Metadaten lassen sich Daten später keiner Kamera, Einstellung oder Modellversion mehr zuordnen.', 'Without metadata, data can no longer be traced to a camera, setting or model version.'),
      os: 'ROS 2, MQTT', aws: 'AWS IoT Core', az: 'Azure IoT Hub' },
    { id: 'ingest', col: 1, row: 0, t: L('Ingest:\nsammeln & prüfen', 'Ingest:\ncollect & check'), a: L('Upload am Hof', 'upload at the farm'),
      was: L('Daten werden eingesammelt – per Mobilfunk, WLAN am Hof oder Datenträger –, auf Vollständigkeit und Format geprüft und weitergereicht. Meist wird ausgewählt, z. B. nur Bilder, bei denen das Modell unsicher war.',
        'Data is collected – via mobile network, Wi-Fi at the farm or storage media –, checked for completeness and format and passed on. Usually a selection is made, e.g. only images on which the model was uncertain.'),
      erg: L('geprüfte Datenpakete', 'validated data packages'),
      ohne: L('Kaputte, doppelte oder falsch formatierte Dateien gelangen unbemerkt ins Training.', 'Broken, duplicate or badly formatted files reach training unnoticed.'),
      os: 'Apache Kafka, Airflow', aws: 'Kinesis, IoT Core', az: 'Event Hubs, Data Factory' },
    { id: 'roh', col: 2, row: 0, t: L('Rohdaten-\nspeicher', 'Raw data\nstore'), a: L('Originale, unverändert', 'originals, unchanged'),
      was: L('Objektspeicher („Data Lake“) für alle Rohdaten im Originalzustand. Rohdaten werden nie überschrieben – jede Aufbereitung erzeugt neue Daten.',
        'Object storage (“data lake”) for all raw data in its original state. Raw data is never overwritten – every processing step creates new data.'),
      erg: L('Bilder und Messreihen im Original', 'original images and measurement series'),
      ohne: L('Wurde beim Aufbereiten überschrieben, lassen sich Fehler in der Aufbereitung nicht mehr korrigieren.', 'If data was overwritten during processing, processing errors can no longer be corrected.'),
      os: 'MinIO (S3-kompatibel), Parquet', aws: 'Amazon S3', az: 'Azure Data Lake Storage' },
    { id: 'label', col: 3, row: 0, t: L('Labeling &\nAufbereitung', 'Labelling &\npreparation'), a: L('Labels, Aufteilung', 'labels, splits'),
      was: L('Fachleute markieren Objekte (Kapitel 7), Daten werden bereinigt und in Training, Validierung und Test aufgeteilt. Die Labelqualität wird stichprobenartig geprüft.',
        'Experts annotate objects (chapter 7), data is cleaned and split into training, validation and test. Label quality is checked on samples.'),
      erg: L('Labels, Datenaufteilung', 'labels, data splits'),
      ohne: L('Fehlerhafte Labels begrenzen die erreichbare Genauigkeit – egal wie gut das Modell ist.', 'Wrong labels cap the achievable accuracy – no matter how good the model is.'),
      os: 'Label Studio, CVAT', aws: 'SageMaker Ground Truth', az: 'Azure ML Data Labeling' },
    { id: 'dver', col: 4, row: 0, t: L('Daten-\nversionierung', 'Data\nversioning'), a: 'data v3',
      was: L('Ein Datensatz bekommt wie Code eine Version: welche Dateien, welche Labels, welche Aufteilung? Die großen Dateien liegen im Speicher, im Git-Repository stehen nur kleine Verweise mit Prüfsummen.',
        'A dataset gets a version just like code: which files, which labels, which splits? The large files stay in storage; the Git repository only holds small pointers with checksums.'),
      erg: L('Datensatzversion, z. B. data v3 (Prüfsumme)', 'dataset version, e.g. data v3 (checksum)'),
      ohne: L('„Mit welchen Daten wurde dieses Modell trainiert?“ lässt sich nicht mehr beantworten – Ergebnisse sind nicht reproduzierbar.', '“Which data was this model trained on?” can no longer be answered – results are not reproducible.'),
      os: 'DVC, lakeFS', aws: L('S3-Versionierung', 'S3 versioning'), az: L('Data Assets (versioniert)', 'data assets (versioned)') },
    { id: 'feat', col: 5, row: 0, t: L('Feature Store /\nVorverarbeitung', 'Feature store /\npreprocessing'), a: L('Vorverarbeitung v2', 'preprocessing v2'),
      was: L('Merkmale werden einmal definiert und dann identisch für das Training (historische Werte) und den Betrieb (aktuelle Werte, schnell abrufbar) bereitgestellt. Bei reiner Bildverarbeitung übernimmt eine festgelegte, versionierte Vorverarbeitung diese Rolle.',
        'Features are defined once and then served identically for training (historical values) and operation (current values, low latency). For pure image processing, a fixed, versioned preprocessing step plays this role.'),
      erg: L('Merkmalsdefinitionen und -werte', 'feature definitions and values'),
      ohne: L('Training-Serving-Skew: Im Betrieb wird anders gerechnet als im Training – das Modell sieht andere Eingaben, als es gelernt hat.', 'Training–serving skew: operation computes inputs differently from training – the model sees inputs it never learned.'),
      os: 'Feast', aws: 'SageMaker Feature Store', az: 'Azure ML Feature Store' },
    { id: 'train', col: 5, row: 1, t: L('Training &\nExperimente', 'Training &\nexperiments'), a: L('Lauf #17 · data v3', 'run #17 · data v3'),
      was: L('Das Training läuft als automatisierte Pipeline. Jeder Lauf wird protokolliert: Code-Version, Datenversion, Hyperparameter, Metriken und die erzeugten Dateien.',
        'Training runs as an automated pipeline. Every run is logged: code version, data version, hyperparameters, metrics and the produced files.'),
      erg: L('protokollierter Lauf mit Modelldatei', 'logged run with model file'),
      ohne: L('Das beste Experiment ist nicht mehr nachvollziehbar („Welche Lernrate war das noch?“).', 'The best experiment cannot be traced any more (“which learning rate was that?”).'),
      os: 'MLflow Tracking, Kubeflow Pipelines', aws: 'SageMaker Training, Pipelines', az: 'Azure ML Jobs, Pipelines' },
    { id: 'reg', col: 4, row: 1, t: 'Model\nRegistry', a: 'v5 @champion',
      was: L('Zentrales Verzeichnis aller Modellversionen mit Herkunft (welcher Lauf), Metriken, Modellkarte und Freigabestatus. Ein Alias wie „champion“ zeigt auf die Version, die produktiv läuft.',
        'Central catalogue of all model versions with lineage (which run), metrics, model card and approval status. An alias such as “champion” points to the version in production.'),
      erg: L('Modellversionen mit Alias, z. B. v5 @champion', 'model versions with alias, e.g. v5 @champion'),
      ohne: L('Modelle liegen als „final_v2_neu.pt“ auf Laptops, und niemand weiß sicher, welches im Feld läuft.', 'Models live on laptops as “final_v2_new.pt”, and nobody knows for sure which one runs in the field.'),
      os: L('MLflow / Kubeflow Model Registry', 'MLflow / Kubeflow model registry'), aws: 'SageMaker Model Registry', az: 'Azure ML Registry' },
    { id: 'opt', col: 3, row: 1, t: L('Optimierung\n(Teil A)', 'Optimisation\n(part A)'), a: L('v5 · INT8-Engine', 'v5 · INT8 engine'),
      was: L('Das freigegebene Modell wird für jede Zielhardware optimiert (Teil A dieses Kapitels): Export, Quantisierung, Engine bauen – und auf dem Zielgerät erneut gemessen.',
        'The approved model is optimised for each target device (part A of this chapter): export, quantisation, engine build – and measured again on the target device.'),
      erg: L('ONNX-Modell / Engine je Gerätetyp', 'ONNX model / engine per device type'),
      ohne: L('Das Modell verfehlt das Zeitbudget – oder die Optimierung hat unbemerkt die Genauigkeit verschlechtert.', 'The model misses the time budget – or optimisation silently degraded accuracy.'),
      os: 'ONNX, TensorRT, OpenVINO', aws: 'SageMaker Neo', az: 'Olive, ONNX Runtime' },
    { id: 'deploy', col: 2, row: 1, t: L('Freigabe &\nRollout', 'Approval &\nrollout'), a: L('v5 · alle Maschinen', 'v5 · all machines'),
      was: L('Automatische Tests und Freigabe, dann schrittweises Ausrollen: erst im Schattenbetrieb, dann auf wenige Maschinen (Canary), dann auf alle. Auf Maschinen per Over-the-Air-Update mit Rückfalloption.',
        'Automated tests and approval, then gradual rollout: shadow mode first, then a few machines (canary), then all. On machines via over-the-air update with a fallback option.'),
      erg: L('Release-Paket und Rollout-Plan', 'release package and rollout plan'),
      ohne: L('Ein fehlerhaftes Modell erreicht alle Maschinen gleichzeitig – und es gibt keinen schnellen Weg zurück.', 'A faulty model reaches all machines at once – and there is no quick way back.'),
      os: 'GitHub Actions, Argo CD, Mender', aws: 'SageMaker Pipelines, IoT Greengrass', az: 'Azure DevOps, IoT Edge' },
    { id: 'serve', col: 1, row: 1, t: L('Betrieb:\nCloud / Edge', 'Operation:\ncloud / edge'), a: L('v5 auf 120 Maschinen', 'v5 on 120 machines'),
      was: L('Das Modell beantwortet Anfragen: als Dienst in der Cloud (REST-API, Batch-Auswertung) oder direkt auf der Maschine (Edge). Jede Vorhersage wird mit Modellversion protokolliert.',
        'The model answers requests: as a cloud service (REST API, batch jobs) or directly on the machine (edge). Every prediction is logged together with the model version.'),
      erg: L('Vorhersagen und Protokoll', 'predictions and log'),
      ohne: L('Ohne Protokoll weiß man im Fehlerfall nicht, welche Version welche Entscheidung getroffen hat.', 'Without a log, nobody knows which version made which decision when something goes wrong.'),
      os: 'KServe, Triton, BentoML', aws: 'SageMaker Endpoints, Greengrass', az: 'Online Endpoints, IoT Edge' },
    { id: 'mon', col: 0, row: 1, t: 'Monitoring', a: L('alles normal', 'all normal'),
      was: L('Überwacht werden die Technik (Latenz, Ausfälle), die Eingabedaten (Drift) und – sobald Rückmeldungen vorliegen – die Qualität der Vorhersagen. Auffälligkeiten lösen einen Alarm oder ein Nachtraining aus.',
        'Monitoring covers the technology (latency, failures), the input data (drift) and – once feedback arrives – the quality of the predictions. Anomalies raise an alert or trigger retraining.'),
      erg: L('Dashboards, Alarme, Auslöser für Nachtraining', 'dashboards, alerts, retraining triggers'),
      ohne: L('Das Modell wird langsam schlechter, und niemand merkt es.', 'The model slowly gets worse, and nobody notices.'),
      os: 'Evidently, Prometheus, Grafana', aws: 'SageMaker Model Monitor, CloudWatch', az: 'Azure ML Monitoring, Azure Monitor' },
  ];
  const BY = Object.fromEntries(ST.map(s => [s.id, s]));

  // ---------- Szenarien ----------
  const SZ = {
    neu: { n: L('Neue Felddaten → neues Modell', 'New field data → new model'), st: [
      ['quellen', L('Daten entstehen im Feld', 'Data is created in the field'), L('Auf 120 Maschinen läuft Modell v5. Bilder, bei denen es unsicher war (Konfidenz nahe der Schwelle), werden mit Zeit, Ort und Modellversion zwischengespeichert.', 'Model v5 runs on 120 machines. Images on which it was uncertain (confidence close to the threshold) are buffered together with time, location and model version.')],
      ['ingest', L('Einsammeln und prüfen', 'Collect and check'), L('Am Hof per WLAN hochgeladen, auf Vollständigkeit geprüft, Duplikate entfernt: 2 300 neue Bilder.', 'Uploaded via Wi-Fi at the farm, checked for completeness, duplicates removed: 2,300 new images.'), { ingest: L('2 300 neue Bilder', '2,300 new images') }],
      ['roh', L('Unverändert ablegen', 'Store unchanged'), L('Die Originalbilder landen im Objektspeicher. Sie werden nie überschrieben.', 'The original images go to object storage. They are never overwritten.')],
      ['label', L('Labeln und prüfen', 'Label and check'), L('Fachleute markieren Unkraut und Kultur; 5 % der Bilder werden ein zweites Mal gelabelt, um die Labelqualität zu prüfen.', 'Experts annotate weeds and crop; 5 % of the images are labelled twice to check label quality.'), { label: L('+2 300 Labels', '+2,300 labels') }],
      ['dver', L('Neue Datensatzversion', 'New dataset version'), L('data v4 = data v3 + 2 300 Bilder. Der Testdatensatz bleibt unverändert, damit altes und neues Modell vergleichbar sind.', 'data v4 = data v3 + 2,300 images. The test set stays unchanged so that old and new model remain comparable.'), { dver: 'data v4' }],
      ['feat', L('Dieselbe Vorverarbeitung', 'Same preprocessing'), L('Die versionierte Vorverarbeitung (Bildgröße, Normierung) wird für Training und Maschine aus derselben Definition erzeugt.', 'The versioned preprocessing (image size, normalisation) is generated for training and machine from the same definition.')],
      ['train', L('Trainingslauf', 'Training run'), L('Die Pipeline startet Lauf #18 mit data v4; Code-Version, Parameter und Metriken werden automatisch protokolliert.', 'The pipeline starts run #18 with data v4; code version, parameters and metrics are logged automatically.'), { train: L('Lauf #18 · data v4', 'run #18 · data v4') }],
      ['reg', L('Kandidat registrieren', 'Register candidate'), L('Modell v6 wird mit dem Alias „challenger“ eingetragen. Auf dem festen Testdatensatz: Recall Unkraut 0,94 statt 0,92 (Beispielwerte).', 'Model v6 is registered with the alias “challenger”. On the fixed test set: weed recall 0.94 instead of 0.92 (example values).'), { reg: 'v5 @champion · v6 @challenger' }],
      ['opt', L('Für die Maschine optimieren', 'Optimise for the machine'), L('Export, INT8-Kalibrierung, Engine für das Zielgerät bauen; Latenz und Recall auf dem Gerät nachmessen (Teil A).', 'Export, INT8 calibration, engine build for the target device; measure latency and recall again on the device (part A).'), { opt: L('v6 · INT8-Engine', 'v6 · INT8 engine') }],
      ['deploy', L('Schrittweise ausrollen', 'Roll out gradually'), L('Erst Schattenbetrieb (v6 rechnet mit, entscheidet aber nicht), dann Canary: 6 von 120 Maschinen erhalten v6 per OTA-Update.', 'First shadow mode (v6 computes alongside but does not decide), then canary: 6 of 120 machines receive v6 via OTA update.'), { deploy: L('Canary: 5 %', 'canary: 5 %') }],
      ['serve', L('Betrieb', 'Operation'), L('Auf den Canary-Maschinen trifft v6 die Entscheidungen. Jede Vorhersage wird mit Modellversion protokolliert.', 'On the canary machines v6 makes the decisions. Every prediction is logged with its model version.'), { serve: L('v5: 114 · v6: 6 Maschinen', 'v5: 114 · v6: 6 machines') }],
      ['mon', L('Vergleichen und entscheiden', 'Compare and decide'), L('Nach zwei Wochen ohne Auffälligkeiten wandert der Alias „champion“ zu v6, und v6 geht auf alle Maschinen. Bei Problemen: Rollback auf v5 – das alte Paket liegt noch auf den Geräten.', 'After two weeks without anomalies the alias “champion” moves to v6, and v6 goes to all machines. If problems occur: roll back to v5 – the old package is still on the devices.'), { reg: L('v6 @champion · v5 Rückfall', 'v6 @champion · v5 fallback'), deploy: L('v6 · alle Maschinen', 'v6 · all machines'), serve: L('v6 auf 120 Maschinen', 'v6 on 120 machines') }],
    ] },
    drift: { n: L('Drift erkannt', 'Drift detected'), st: [
      ['mon', L('Alarm', 'Alert'), L('Seit einer Woche liegt die mittlere Konfidenz deutlich unter dem Normalwert, und die Helligkeitsverteilung der Bilder hat sich verschoben.', 'For a week the mean confidence has been clearly below normal, and the brightness distribution of the images has shifted.'), { mon: L('Alarm: Drift', 'alert: drift') }],
      ['serve', L('Eingrenzen', 'Narrow down'), L('Betroffen sind nur Maschinen mit der neuen Kamerageneration (andere Farbabstimmung). Das ist Datendrift: Die Eingaben ändern sich, der Zusammenhang Bild → Unkraut nicht.', 'Only machines with the new camera generation (different colour tuning) are affected. This is data drift: the inputs change, the relation image → weed does not.')],
      ['quellen', L('Gezielt Daten sammeln', 'Collect data on purpose'), L('Von den betroffenen Maschinen werden gezielt Bilder angefordert – auch solche, bei denen das Modell sicher war.', 'Images are requested specifically from the affected machines – including ones on which the model was confident.')],
      ['label', L('Labeln', 'Label'), L('Die neuen Bilder werden gelabelt; ein Teil wird als zusätzlicher Testdatensatz „neue Kamera“ zurückgehalten.', 'The new images are labelled; part of them is held back as an additional “new camera” test set.'), { label: L('+ Test „neue Kamera“', '+ test “new camera”') }],
      ['dver', L('Neue Datensatzversion', 'New dataset version'), L('data v5 enthält jetzt Bilder beider Kameragenerationen.', 'data v5 now contains images from both camera generations.'), { dver: 'data v5' }],
      ['train', L('Nachtraining', 'Retraining'), L('Lauf #19 mit data v5. Bewertet wird getrennt für alte und neue Kamera – auf der alten darf das Modell nicht schlechter werden.', 'Run #19 with data v5. Evaluation is split by old and new camera – the model must not get worse on the old one.'), { train: L('Lauf #19 · data v5', 'run #19 · data v5') }],
      ['reg', L('Kandidat registrieren', 'Register candidate'), L('v7 wird als „challenger“ eingetragen, mit Metriken für beide Kameras in der Modellkarte.', 'v7 is registered as “challenger”, with metrics for both cameras in the model card.'), { reg: 'v6 @champion · v7 @challenger' }],
      ['deploy', L('Gezielt ausrollen', 'Targeted rollout'), L('v7 geht zuerst auf die Maschinen mit der neuen Kamera, dann auf alle.', 'v7 first goes to the machines with the new camera, then to all.'), { deploy: L('v7 · neue Kamera zuerst', 'v7 · new camera first') }],
      ['mon', L('Referenz aktualisieren', 'Update reference'), L('Der Drift-Alarm verschwindet. Die Referenzverteilung des Monitorings wird auf data v5 umgestellt – sonst meldet es künftig ständig „Drift“.', 'The drift alert disappears. The monitoring reference distribution is switched to data v5 – otherwise it would report “drift” all the time.'), { mon: L('normal (Referenz v5)', 'normal (reference v5)'), reg: L('v7 @champion', 'v7 @champion') }],
    ] },
    lineage: { n: L('Fehler im Feld: Rückverfolgung', 'Error in the field: tracing back'), st: [
      ['serve', L('Meldung aus dem Feld', 'Report from the field'), L('Ein Betrieb meldet: Maschine 17 hat am 12. Mai junge Maispflanzen als Unkraut gespritzt. Das Protokoll der Maschine zeigt: Modell v5, Engine-Prüfsumme 9f3e…', 'A farm reports: machine 17 sprayed young maize plants as weeds on 12 May. The machine log shows: model v5, engine checksum 9f3e…'), { serve: L('Maschine 17: v5', 'machine 17: v5') }],
      ['deploy', L('Welches Paket?', 'Which package?'), L('Release v5 kam am 2. April per OTA auf diese Maschine. Zum Paket gehören auch Vorverarbeitung und Schwellwert.', 'Release v5 reached this machine via OTA on 2 April. Preprocessing and threshold are part of the package.')],
      ['reg', L('Herkunft des Modells', 'Model lineage'), L('Die Registry zeigt: v5 stammt aus Trainingslauf #17.', 'The registry shows: v5 comes from training run #17.')],
      ['train', L('Welcher Lauf?', 'Which run?'), L('Lauf #17: Code-Version a1b2c3, Datensatz data v3, Lernrate 0,001, 120 Epochen.', 'Run #17: code version a1b2c3, dataset data v3, learning rate 0.001, 120 epochs.')],
      ['dver', L('Welche Daten?', 'Which data?'), L('data v3 enthält 41 000 Bilder – darunter kaum Mais im 2-Blatt-Stadium.', 'data v3 contains 41,000 images – hardly any maize at the 2-leaf stage.')],
      ['label', L('Ursache', 'Root cause'), L('Eine Stichprobe zeigt zusätzlich: Einige junge Maispflanzen wurden als Unkraut gelabelt. Ursache: Datenlücke plus Labelfehler.', 'A sample also shows: some young maize plants were labelled as weeds. Root cause: data gap plus labelling errors.'), { label: L('Labelfehler gefunden', 'label errors found') }],
      ['quellen', L('Beheben', 'Fix'), L('Gezielt Bilder junger Maispflanzen sammeln, Labels korrigieren → data v4 → neues Modell (wie im ersten Szenario). Ohne Versionierung wäre diese Kette schon nach Schritt 1 abgerissen.', 'Collect images of young maize on purpose, correct labels → data v4 → new model (as in the first scenario). Without versioning this chain would have broken after step 1.')],
    ] },
  };

  const T = {
    sz: L('Szenario', 'Scenario'), frei: L('Frei erkunden', 'Explore freely'), view: L('Beschriftung', 'Labels'),
    fn: L('Ergebnis', 'Output'), os: 'Open Source', aws: 'AWS', az: 'Azure', step: L('Schritt', 'Step'),
    prev: L('◀ zurück', '◀ back'), next: L('weiter ▶', 'next ▶'), start: L('Start ▶', 'Start ▶'),
    was: L('Was passiert?', 'What happens?'), erg: L('Ergebnis', 'Output'), ohne: L('Ohne diesen Baustein …', 'Without this block …'),
    tools: L('Werkzeuge', 'Tools'), hint: L('Klicken Sie auf einen Baustein – oder wählen Sie oben ein Szenario.', 'Click a block – or choose a scenario above.'),
    fb: 'Feedback', ct: L('Nachtraining auslösen (Continuous Training)', 'trigger retraining (continuous training)'),
    sel: L('ausgewählter Baustein', 'selected block'), none: L('keiner', 'none'),
  };

  // ---------- Geometrie ----------
  const W = 1180, H = 262, BW = 170, BH = 74, X0 = 14, DX = 193, Y = [20, 144];
  const pos = s => ({ x: X0 + s.col * DX, y: Y[s.row] });
  const ctr = s => { const p = pos(s); return { x: p.x + BW / 2, y: p.y + BH / 2 }; };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  function mlops(root) {
    const ds = root.dataset;
    const el = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) k === 'class' ? (e.className = v) : e.setAttribute(k, v); kids.forEach(c => e.append(c)); return e; };
    const sel = (opts, val) => { const s = el('select'); opts.forEach(([v, t]) => { const o = el('option', { value: v }, [t]); if (v === val) o.selected = true; s.append(o); }); return s; };

    const szSel = sel([['frei', T.frei], ...Object.entries(SZ).map(([k, v]) => [k, v.n])], SZ[ds.szenario] ? ds.szenario : 'frei');
    const viewSel = sel([['fn', T.fn], ['os', T.os], ['aws', T.aws], ['az', T.az]], ds.ansicht || 'fn');
    const stepIn = el('input', { type: 'range', min: 0, max: 0, step: 1, value: 0 });
    const selIn = el('input', { type: 'hidden', value: '' });
    const bPrev = el('button', { type: 'button' }, [T.prev]), bNext = el('button', { type: 'button' }, [T.next]);
    const stepLab = el('span', { class: 'ml-steplab' });
    const ctrl = el('div', { class: 'ml-ctrl' }, [
      el('label', { class: 'ml-sl' }, [T.sz, szSel]),
      el('span', { class: 'ml-nav' }, [bPrev, el('label', { class: 'ml-sl' }, [stepLab, stepIn]), bNext]),
      el('label', { class: 'ml-sl' }, [T.view, viewSel]), selIn]);
    const svgBox = el('div', { class: 'ml-svg' });
    const info = el('div', { class: 'ml-info' });
    root.append(ctrl, svgBox, info);

    // statisches Gerüst
    const arrow = (a, b, cls = '') => {
      const A = ctr(a), B = ctr(b); let x1, y1, x2, y2;
      if (a.row === b.row) { const d = Math.sign(B.x - A.x); x1 = A.x + d * BW / 2; x2 = B.x - d * (BW / 2 + 2); y1 = y2 = A.y; }
      else { const d = Math.sign(B.y - A.y); x1 = x2 = A.x; y1 = A.y + d * BH / 2; y2 = B.y - d * (BH / 2 + 2); }
      return `<line class="ml-edge ${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" marker-end="url(#ml-ar)"/>`;
    };
    const order = ['quellen', 'ingest', 'roh', 'label', 'dver', 'feat', 'train', 'reg', 'opt', 'deploy', 'serve', 'mon'];
    let g = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs><marker id="ml-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#888"/></marker></defs>`;
    for (let i = 0; i < order.length - 1; i++) g += arrow(BY[order[i]], BY[order[i + 1]]);
    g += arrow(BY.mon, BY.quellen, 'ml-fb');
    const mc = ctr(BY.mon), tc = ctr(BY.train), yb = Y[1] + BH;
    g += `<path class="ml-edge ml-ct" d="M${mc.x},${yb} L${mc.x},${H - 10} L${tc.x},${H - 10} L${tc.x},${yb + 2}" marker-end="url(#ml-ar)"/>`;
    g += `<text class="ml-elab" x="${(mc.x + tc.x) / 2}" y="${H - 14}" text-anchor="middle">${esc(T.ct)}</text>`;
    g += `<text class="ml-elab" x="${mc.x + 8}" y="${(Y[0] + BH + Y[1]) / 2 + 4}">${T.fb}</text>`;
    // Bereichs-Hinweise
    g += `<text class="ml-zone" x="${X0}" y="12">${L('DATEN', 'DATA')}</text><text class="ml-zone" x="${X0 + 5 * DX + BW}" y="12" text-anchor="end">${L('MODELL', 'MODEL')} ↓</text>`;
    ST.forEach(s => {
      const p = pos(s), lines = s.t.split('\n');
      g += `<g class="ml-box" data-id="${s.id}" tabindex="0"><rect x="${p.x}" y="${p.y}" width="${BW}" height="${BH}" rx="9"/>` +
        lines.map((l, i) => `<text class="ml-t" x="${p.x + BW / 2}" y="${p.y + 20 + i * 16}" text-anchor="middle">${esc(l)}</text>`).join('') +
        `<text class="ml-a" x="${p.x + BW / 2}" y="${p.y + 55}" text-anchor="middle"></text><text class="ml-a" x="${p.x + BW / 2}" y="${p.y + 68}" text-anchor="middle"></text></g>`;
    });
    g += `<circle class="ml-dot" r="9" cx="-50" cy="-50"/></svg>`;
    svgBox.innerHTML = g;
    const svg = svgBox.querySelector('svg'), dot = svg.querySelector('.ml-dot');
    const boxes = Object.fromEntries([...svg.querySelectorAll('.ml-box')].map(b => [b.dataset.id, b]));

    let lastStage = null, anim = null;
    function moveDot(from, to) {
      cancelAnimationFrame(anim);
      if (!to) { dot.setAttribute('cx', -50); return; }
      const B = ctr(BY[to]); const A = from ? ctr(BY[from]) : B; const t0 = performance.now(), D = from && from !== to ? 650 : 1;
      const tick = now => { const u = Math.min(1, (now - t0) / D), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        dot.setAttribute('cx', A.x + (B.x - A.x) * e); dot.setAttribute('cy', A.y - BH / 2 + (B.y - A.y) * e); if (u < 1) anim = requestAnimationFrame(tick); };
      anim = requestAnimationFrame(tick);
    }
    const toolLines = s => { const parts = s.split(', '); if (parts.length < 2) return [s, '']; const h = Math.ceil(parts.length / 2); return [parts.slice(0, h).join(', '), parts.slice(h).join(', ')]; };

    function draw() {
      const sz = SZ[szSel.value], view = viewSel.value;
      stepIn.max = sz ? sz.st.length - 1 : 0;
      const k = sz ? Math.min(+stepIn.value, sz.st.length - 1) : 0;
      [stepIn, bPrev, bNext].forEach(e => (e.disabled = !sz));
      stepLab.textContent = sz ? `${T.step} ${k + 1}/${sz.st.length}` : T.step;
      bPrev.disabled = !sz || k === 0; bNext.disabled = !sz || k === sz.st.length - 1;
      // Beschriftungen: Ergebnis (mit Szenario-Änderungen bis Schritt k) oder Werkzeuge
      const art = Object.fromEntries(ST.map(s => [s.id, s.a]));
      const seen = new Set();
      if (sz) for (let i = 0; i <= k; i++) { const [sid, , , upd] = sz.st[i]; seen.add(sid); if (upd) Object.assign(art, upd); }
      const cur = sz ? sz.st[k][0] : null;
      const chosen = selIn.value && BY[selIn.value] ? selIn.value : null;
      ST.forEach(s => {
        const b = boxes[s.id], [a1, a2] = b.querySelectorAll('.ml-a');
        const lab = view === 'fn' ? [art[s.id], ''] : toolLines(s[view]);
        if (view === 'fn' && lab[0].length > 24 && lab[0].includes(' · ')) { const p = lab[0].split(' · '); lab[0] = p[0]; lab[1] = p.slice(1).join(' · '); }
        a1.textContent = lab[0]; a2.textContent = lab[1];
        b.classList.toggle('changed', view === 'fn' && art[s.id] !== s.a);
        b.classList.toggle('cur', s.id === cur); b.classList.toggle('seen', seen.has(s.id) && s.id !== cur);
        b.classList.toggle('chosen', s.id === chosen); b.classList.toggle('tools', view !== 'fn');
      });
      if (cur !== lastStage) { moveDot(lastStage, cur); lastStage = cur; }
      // Infotext
      const show = BY[chosen || cur || ''];
      const detail = s => `<div class="ml-detail"><h4>${esc(s.t.replace('\n', ' ').replace('- ', ''))}</h4>` +
        `<p><b>${T.was}</b> ${esc(s.was)}</p>${sz ? '' : `<p><b>${T.erg}:</b> ${esc(s.erg)}</p>`}<p class="ml-ohne"><b>${T.ohne}</b> ${esc(s.ohne)}</p>` +
        `<p class="ml-tools"><b>${T.tools}:</b> <span>${T.os}: ${esc(s.os)}</span><span>AWS: ${esc(s.aws)}</span><span>Azure: ${esc(s.az)}</span></p></div>`;
      let h = '';
      if (sz) { const [sid, tt, tx] = sz.st[k];
        h += `<div class="ml-story"><div class="ml-sn">${T.step} ${k + 1}/${sz.st.length} · ${esc(BY[sid].t.replace('\n', ' ').replace('- ', ''))}</div><h4>${esc(tt)}</h4><p>${esc(tx)}</p></div>`; }
      h += show ? detail(show) : `<div class="ml-detail ml-hint">${T.hint}</div>`;
      info.innerHTML = h; info.classList.toggle('two', !!sz);
      const nm = s => s.t.replace('\n', ' ').replace('- ', '');
      root.setAttribute('data-ki-state', `${T.sz}=${sz ? sz.n : T.frei}` +
        (sz ? `, ${T.step} ${k + 1}/${sz.st.length} (${nm(BY[sz.st[k][0]])}): ${sz.st[k][1]} – ${sz.st[k][2]}` : '') +
        `; ${T.sel}=${show ? nm(show) : T.none}; ${T.view}=${{ fn: T.fn, os: T.os, aws: 'AWS', az: 'Azure' }[view]}` +
        `; ${L('Beschriftungen', 'labels')}: ` + ST.map(s => `${nm(s)}=${view === 'fn' ? art[s.id] : s[view]}`).join(', '));
    }

    szSel.addEventListener('change', () => { stepIn.value = 0; selIn.value = ''; lastStage = null; draw(); });
    viewSel.addEventListener('change', draw);
    stepIn.addEventListener('input', () => { selIn.value = ''; draw(); });
    selIn.addEventListener('input', draw);
    const go = d => { stepIn.value = Math.max(0, Math.min(+stepIn.max, +stepIn.value + d)); stepIn.dispatchEvent(new Event('input', { bubbles: true })); };
    bPrev.addEventListener('click', () => go(-1)); bNext.addEventListener('click', () => go(1));
    Object.entries(boxes).forEach(([id, b]) => {
      const pick = () => { selIn.value = selIn.value === id ? '' : id; selIn.dispatchEvent(new Event('input', { bubbles: true })); };
      b.addEventListener('click', pick);
      b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
    });
    root.addEventListener('keydown', e => e.stopPropagation());
    draw();
  }
  window.MLOPS = mlops;
  (window.NN_WIDGETS = window.NN_WIDGETS || {}).mlops = mlops;   // bei widgets.js anmelden
})();
