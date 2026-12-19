# Changelog

## 19.12.2026 – Neuer Spielablauf
- Fehler kommen in derselben Runde zurück: drei Fragen später, mit anderer falscher Antwort und halben Punkten (Pitch Duel, Speed Run, Quiz).
- Schwierigkeit passt sich an: nach drei schnellen Treffern eine schwerere Karte mit ähnlicheren Antworten, nach zwei Fehlern eine leichtere.
- Joker, einer pro Runde: Beispielsatz mit Lücke oder 50:50 (bei drei Antworten). Kostet den Kombo-Bonus der Frage, nicht die Serie.
- Finalfrage mit Einsatz: 10, 25 oder 50 % der Rundenpunkte (Pitch Duel, Quiz, Across the Pond).
- Ergebnisseite mit nächstem Schritt („Fehler wiederholen“, „Nächste Stufe: schwerer“, Abschlussrunde) und „Morgen fällig“.
- Tagesauftrag in drei Schritten statt Daily Standup: Wiederholen, Spiel des Tages, Bonusfrage (5× Valuation).
- Funding-Stufen als Kapitel: Die nächste Stufe gibt es erst nach der Abschlussrunde (10 Fragen, 8 müssen sitzen). Bestehende Stände behalten ihre Stufe.
- Wochen-Boss „Due Diligence“ am Sonntag: die zehn Karten mit dem längsten Zögern oder den meisten Fehlern; Sieg bringt eine Trophäe und hebt die Karten eine Stufe.
- Serie mit Puffer sichtbar: „Bridge Round frei“ oder „benutzt“ im Tagesauftrag.
- Bauchgefühl-Bonus: richtig in unter 0,8 Sekunden gibt +25 Punkte; „Instinkt-Treffer“ im Ergebnis.
- Schwierigkeitsgrade neu eingestuft: 40 Karten geändert, erstmals 18 Karten auf A2 (jetzt A2 18, B1 31, B2 74, C1 27).
- Across the Pond: kein doppeltes Thema mehr in Runde 3 (ground floor / first floor).
- Store-Unterlagen für Pitchword neu (store/APPSTORE.md), Screenshots 6,9″ und 6,5″, Skript für die Anbieterangaben.

## 19.12.2026 – Across the Pond, sechs Stile, App-Symbole
- Name: überall „Pitchword“ statt „Wordcraft“ in den sichtbaren Texten.
- Zurückwischen vom linken Rand beendet die Runde (mit Rückfrage) oder führt von der Ergebnisseite nach Hause. Classic hat einen Weg zurück zum neuen Pitchword.
- Übersetzungen geprüft: 11 Karten korrigiert (u. a. Konversionsrate, Wireframe, Aufsichtsratssitzung, pilot run, apartment statt flat).
- Neues Spiel „Across the Pond“: britisches oder amerikanisches Englisch. Drei Runden (Warm-up, Unterwegs, Profi) zu je fünf Fragen, immer drei Antworten, Flagge 🇬🇧/🇺🇸 unter dem Wort, Erklärung nach jeder Antwort, Schwierigkeits- und Tempobonus. 74 Einträge: Alltag, falsche Freunde, Slang, Schreibweise. Vorlesen in der passenden Aussprache.
- Sechs Stil-Varianten in den Optionen und per `/style`: Roadshow, Underwriter, Bookbuilding, Bullhorn, Listing, CapTable – jeweils dunkel und hell.
- App-Symbol wählbar (Garage-Crew und sechs Farbvarianten mit dezentem Schriftzug). In der iPhone-App wechselt das echte Symbol.
- Zähler auf jeder Karte: wie oft das Wort bisher richtig und falsch beantwortet wurde.
- Fortschritt im Spiel benannt („Karte 3 von 10“, „Frage 13 von 15“, „2 von 8 Paaren“), auch für VoiceOver.
- Behoben: Klicks in den Optionen konnten vom Stil-Attribut am Dokument abgefangen werden.

## 19.12.2026 – Pitchword 6.0: Design- und Code-Audit
- Neuer Look: OLED-Schwarz (#0A0A0A), feine Lichtkanten, metallischer Schriftzug, Monospace für Zahlen, Zeitangaben und Versionen (`v6.0.0`).
- Command-Bar: schwebende Leiste mit ⌘-Knopf, wird beim Scrollen kompakt.
- Command Palette: ⌘-Knopf, nach oben wischen auf der Leiste oder ⌘K / „/“ auf einer Tastatur. Befehle wie `/game start speed-run`, `/stats`, `/theme dark`, `/sound`.
- Portfolio: Aktivitätsraster der letzten 17 Wochen.
- Mikro-Interaktionen: Puls und Partikel bei richtigen Antworten, Karten-Flip bei neuen Stufen und Trophäen, Fokusmodus blendet die Leiste weich aus.
- Klänge: weiche, gedämpfte Töne statt Piepser.
- Behoben: App wurde doppelt gestartet (unterschiedliche Modul-Adressen), dadurch doppelte Ereignisse; „Merge Conflict“ speicherte die beste Kombo nicht; Ton blieb nach Sperrbildschirm stumm; fehlgeschlagenes Spiel-Laden ließ den Fokusmodus hängen.
- Leistung: wichtige Module werden vorgeladen, keine Unschärfe-Effekte pro Kachel, kein `background-attachment: fixed`.
- Aufgeräumt: ungenutzte Maskottchen- und Icon-Dateien entfernt.

## 19.12.2026 – Pitchword 6.0: App-Store-Prüfung
- iPhone-App zeigt nur fertige Spiele (keine Platzhalter „bald“); Freischaltungen nennen nur verfügbare Spiele. Die Webversion zeigt weiterhin alle 20.
- Datenschutz öffnet sich als Ansicht in der App mit „Schließen“; Datenschutzerklärung auf Pitchword umgeschrieben, mit Link zurück zur App.
- Impressum erscheint, sobald die Anbieterangaben in `src/_sys/legal.js` eingetragen sind.
- „Pitchword Classic“ nur noch in der Webversion (in der App gab es keinen Weg zurück).
- Backup in der iPhone-App als echte Datei über das Teilen-Menü.
- Große Textgrößen: Kopfzeile, Tab-Leiste (feste Größe wie bei iOS), Optionen, Spielraster, Portfolio und Sprechblase laufen nicht mehr über.
- Startbild dunkel mit Schriftzug, dunkler App-Hintergrund ohne weißes Aufblitzen.
- Boss-Spiel heißt „Demo Day“ statt eines geschützten Sendungsnamens.
- iOS: Version 6.0, Gerätevoraussetzung arm64.

## 19.12.2026 – App-Icon
- Neues App-Icon: Gründer und Roboter mit dem Schriftzug „Pitchword“ (iPhone und Web).
- Name unter dem Icon auf dem iPhone: Pitchword (App-Kennung bleibt gleich).

## 19.12.2026 – Garage-Crew
- Startseite: Gründer und Roboter als Garage-Szene mit „Begriff des Tages“ (täglich neu, antippen zum Anhören).
- Die Feier bei einer neuen Funding-Runde zeigt beide Figuren mit Pokal.

## 19.12.2026 – Pitchword Phase 1
- Die App heißt jetzt **Pitchword**: Englisch für Tech, Startups und das Silicon Valley. Die bisherige App bleibt als „Pitchword Classic“ (wordcraft.html) erreichbar.
- Fortschritt als Unternehmenswert: neun Funding-Runden von Garage bis IPO, jede schaltet Spiele frei. Combos (×1,5 / ×2 / ×3), Daily KPI, Uptime-Serie mit einem Wartungsfenster pro Woche, Trophäen.
- Startseite: Funding-Karte, Daily Standup (5 Karten, doppelte Valuation), Review Queue mit „Morgen fällig“, 20 Spielkacheln in vier Gruppen (Build, Ship, Scale, Exit), Spiel der Woche.
- Drei spielbare Kernspiele: Pitch Duel (Tippen oder Wischen), Merge Conflict (Paare verbinden), Speed Run (60 Sekunden). Die übrigen 17 folgen.
- 10 Kategorien mit zunächst je 15 Karten (Ziel 150 je Kategorie), Wiederholung nach 1, 3, 7, 14 und 30 Tagen.
- Look: Glas, weiche Schatten, Neonfarben; Dunkel, Hell oder System; Bewegung reduzierbar; Haptik, Töne und Aussprache (US oder UK).
- Übernahme aus der Vorgängerversion: Einstellungen, Lernstand passender Begriffe und ein Startkapital aus früheren richtigen Antworten. Die alten Daten bleiben unverändert.
- Werkzeuge: `node scripts/check-content.mjs` prüft die Wortkarten; `npm run ios:sync` kopiert jetzt auch `src/` nach www.
