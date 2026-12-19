# Changelog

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
- „Wordcraft Classic“ nur noch in der Webversion (in der App gab es keinen Weg zurück).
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
- Wordcraft wird zu **Pitchword**: Englisch für Tech, Startups und das Silicon Valley. Die bisherige App bleibt als „Wordcraft Classic“ (wordcraft.html) erreichbar.
- Fortschritt als Unternehmenswert: neun Funding-Runden von Garage bis IPO, jede schaltet Spiele frei. Combos (×1,5 / ×2 / ×3), Daily KPI, Uptime-Serie mit einem Wartungsfenster pro Woche, Trophäen.
- Startseite: Funding-Karte, Daily Standup (5 Karten, doppelte Valuation), Review Queue mit „Morgen fällig“, 20 Spielkacheln in vier Gruppen (Build, Ship, Scale, Exit), Spiel der Woche.
- Drei spielbare Kernspiele: Pitch Duel (Tippen oder Wischen), Merge Conflict (Paare verbinden), Speed Run (60 Sekunden). Die übrigen 17 folgen.
- 10 Kategorien mit zunächst je 15 Karten (Ziel 150 je Kategorie), Wiederholung nach 1, 3, 7, 14 und 30 Tagen.
- Look: Glas, weiche Schatten, Neonfarben; Dunkel, Hell oder System; Bewegung reduzierbar; Haptik, Töne und Aussprache (US oder UK).
- Übernahme aus Wordcraft: Einstellungen, Lernstand passender Begriffe und ein Startkapital aus früheren richtigen Antworten. Die alten Daten bleiben unverändert.
- Werkzeuge: `node scripts/check-content.mjs` prüft die Wortkarten; `npm run ios:sync` kopiert jetzt auch `src/` nach www.
