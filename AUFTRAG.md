# Übergabe-Prompt: Die Funktionswerkstatt (Mathematik, Klasse 5–13)

Erst lesen, dann `git pull`, dann am Stand im Repo weiterarbeiten. Gemeinsame Regeln: `DESIGNREGELN.md` im Repo hinnerk-1/nw-lernseiten (verbindlich, besonders „Ein Blick, ohne Scrollen“, Ausrichtung und Kohärenz). Bausteine und Prüfweise wie bei Teilchenkammer, Periodensystem, Codesonne, Spektrum und Zelle.

## Ziel
Ein zentrales Funktionsmodell erklärt Funktionen von Klasse 5 bis 13. Lernende ziehen an Reglern und sehen sofort, was jeder Parameter bewirkt. Fehlvorstellungen werden **durch das Modell selbst** aufgelöst (Funktion und Darstellung), die Karten „Stimmt das?“ stellen das Modell nur passend ein.

**Zunächst nur erklären:** keine Übungen, keine Aufgabenfelder, keine Punkte. Übungen kommen erst später auf ausdrücklichen Wunsch.

## Inhalt
Fünf Funktionsfamilien, jeweils mit Graph, Regler, Formel, Wertetabelle, Alltagsszene und Grenze des Vergleichs:
1. Proportional y = m·x (Klasse 5–7): Äpfel an der Waage.
2. Linear y = m·x + b (Klasse 7–9): Taxi mit Grundgebühr.
3. Quadratisch y = a·(x − d)² + e (Klasse 9–10): Wasserstrahl.
4. Exponentiell y = a·bˣ (Klasse 10–11): Bakterien in der Petrischale.
5. Sinus y = a·sin(b·(x − c)) + d (Klasse 11–13): Riesenrad.

Das Modell löst auf (Details in `RECHERCHE.md`): Vorzeichen bei (x − d), „steil aussehen“ gegen Steigung (y-Achse strecken), quadratisch gegen exponentiell (Differenzen gegen Faktor, Vergleichskurve x²), proportional gegen linear (Zeile y : x), b beim Sinus ist nicht die Periode (Periode 2π/b wird angezeigt).

## Gestaltung
Eigenes Design „Karoheft“: Karopapier, blaue Tinte, rote Korrektur, gelber Marker; Bitter, Nunito Sans, Fira Code. Parameterfarben bedeuten immer dasselbe: Streckung (m, a) blau, Verschiebung nach rechts (d, c) grün, Verschiebung nach oben (b, e, d) violett, Faktor (b) orange.

## Technik
Statisch ohne Build: `index.html`, `style.css`, `app.js`. Repo `hinnerk-1/funktionswerkstatt` (öffentlich) mit GitHub Pages aus `main`. Push über den gh-Helfer im Repo, Commits deutsch und kurz.

## Stand
Siehe Abschnitt „Stand“ unten, nach jeder Änderung aktualisieren.

## Stand
13.12.2026: Befunde aus Prüfbericht umgesetzt: dynamisches Steigungsdreieck, Karte 3 (`2ˣ` vs. `x²`) mit x-Tabelle 0..5, angepasstem Bereich und Schnittpunkt (4 | 16), Sinus-Achse auf `[−2π; 2π]` mit π-Ticks und robuster Periodenklammer, konsistente Grenz- und Negativwerte (`exp` a ≤ 0 / b = 1, `quad` a = 0, `prop`), dynamische Alltagsszenen (Waage, Parabel/Hängebrücke/Gerade, Bakterien, Riesenrad), responsive Familien-Buttons per CSS, Prüfkarten mit „Aufdecken“ + „Im Modell prüfen“ (Fokus/Highlight auf Hinweis), kompaktere Abstände für „Ein Blick, ohne Scrollen“ sowie `aria-valuetext`.
12.12.2026: Erster Stand lokal gebaut und geprüft (Chrome ohne Anzeige, 1180×820, 820×1180, 390×844): fünf Funktionsfamilien mit Graph, Reglern, Formel, Tabelle, Alltagsszene und Grenze, Lernweg Klasse 5–13, sechs Prüfkarten. Nur erklären, keine Übungen. Online seit 12.12.2026: https://hinnerk-1.github.io/funktionswerkstatt/ (Repo hinnerk-1/funktionswerkstatt, Pages aus main).

Offen: Prüfung auf echtem iPad/iPhone; Fehlvorstellungen vor Veröffentlichung gegen Fachliteratur prüfen (siehe `RECHERCHE.md`); weitere Familien (Wurzel, Betrag, gebrochen-rational), Bruchrechnung und Geometrie als eigene Modelle.
