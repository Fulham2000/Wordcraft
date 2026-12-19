# Pitchword – Design- und Entwicklungsplan

Stand 19.12.2026 · aus Wordcraft wird Pitchword · Zielplattform: iPhone (App Store), Web als Testversion

> „Wir bauen keine Vokabel-App, wir bauen ein Startup, das zufällig Englisch beibringt.
> Jede richtige Antwort erhöht den Unternehmenswert. Das Ziel ist der Börsengang.“

## Entscheidungen

| Thema | Entscheidung |
|---|---|
| Name | **Pitchword**. „Pitch“ bleibt als Teil, „word“ steht für Vokabeln. Den Vorschlag VocPitch haben wir verworfen. Eine Websuche fand keine App mit diesem Namen; die formale Markenprüfung (DPMA, EUIPO, USPTO) steht noch aus. |
| Kategorien | 10 Kategorien, **ohne Krypto**. Stattdessen gibt es Growth & Marketing. |
| Plattform | Nur iPhone über Capacitor 8. Die Webversion dient zum Testen in Safari. |
| Wordcraft | Die alte App bleibt als „Wordcraft Classic“ (wordcraft.html) erreichbar. Einstellungen und Lernstand werden übernommen. |
| Figuren | Gründer und Roboter („Garage-Crew“) aus der Vorlage, freigestellt, auf der Startseite, in der Stufen-Feier und im App-Icon. |

## 1. Startseite und Spielübersicht

Aufbau von oben nach unten:

1. **Kopfzeile:** Marke „Pitch*word*“, Unternehmenswert als Pill (z. B. $179K), Uptime-Serie 🔥. Beide Pills führen zum Portfolio.
2. **Garage-Szene:** Gründer und Roboter mit Sprechblase „Begriff des Tages“. Der Begriff wechselt täglich, Antippen spricht ihn aus.
3. **Funding-Karte:** Stufe x von 9, Fortschrittsbalken, Betrag bis zur nächsten Runde und deren Freischaltung, Daily KPI (Tagesziel).
4. **Zwei große Kacheln:**
   - **Daily Standup:** 5 Karten, einmal am Tag doppelte Valuation.
   - **Review Queue:** heute fällige Karten, „Morgen fällig: N Karten“ und ein Info-Fenster zur Wiederholung.
5. **Alle 20 Spiele als Widget-Raster** in vier Gruppen (drei Spalten, unter 360 px zwei):

| Gruppe | Farbe | Fokus |
|---|---|---|
| Build | Cyan | Wortbedeutung |
| Ship | Lime | Tempo |
| Scale | Violett | Kontext und Sätze |
| Exit | Gold | Boss- und Spezialrunden |

Jede Kachel zeigt eins von drei Dingen:
- den Rekord mit Medaille,
- „ab Series A“, wenn das Spiel noch gesperrt ist (Schloss, gedimmt),
- „bald“, wenn das Spiel noch nicht gebaut ist.

Das **Spiel der Woche** belegt eine doppelt breite Kachel und wechselt montags. Die Tab-Leiste unten ist eine schwebende Glas-Pille mit Home, Spiele, Portfolio und Optionen. Im Spiel blendet der Fokusmodus Kopf und Tabs aus.

**Suchtfaktor ohne Dark Patterns:**
- sichtbarer Fortschritt
- Kombos
- Tagesziel
- Serie mit einem Wartungsfenster pro Woche
- Freischaltungen

Es gibt keine Käufe, keine Werbung und keine künstlichen Wartezeiten.

## 2. Inhalte und Struktur

| ID | Kategorie | Beispiele |
|---|---|---|
| ai | Tech & AI | training data, inference, hallucination |
| biz | Business & IPO | runway, burn rate, cap table |
| growth | Growth & Marketing | churn, conversion rate, growth hack |
| slang | Valley Slang | to move the needle, ship it, 10x |
| product | Product & Design | user story, wireframe, MVP |
| code | Code & DevOps | to deploy, rollback, tech debt |
| robots | Robots & Hardware | actuator, payload, firmware |
| meetings | Meetings & Email | agenda, action item, to circle back |
| money | Money & Markets | valuation, dilution, bear market |
| bay | Daily Life in the Bay | commute, rent hike, farmers market |

**Karte (JSON, eine Datei je Kategorie, wird erst bei Bedarf geladen):**

```json
{ "id": "code-002", "cat": "code", "en": "to deploy", "de": "bereitstellen, ausrollen",
  "ex": "We deploy every Friday.", "exDe": "Wir rollen jeden Freitag aus.",
  "level": "B1", "register": "neutral" }
```

**Regeln:**
- Genau 150 Karten je Kategorie, also 1.500 insgesamt.
- Ungefähre Verteilung nach Niveau: 40 % B1, 40 % B2, 20 % C1.
- Register: neutral, formal oder slang. Das braucht das Spiel „Slang or Formal?“.
- Keine Marken- oder Personennamen.
- `node scripts/check-content.mjs` prüft Pflichtfelder, doppelte IDs und Begriffe sowie die Anzahl je Kategorie. Fehler brechen den Build ab.

## 3. Gamification und Progression

**Unternehmenswert statt XP.** Jede richtige Antwort bringt Dollar, und zwar abhängig von der aktuellen Stufe:

| # | Stufe | ab | pro richtige Antwort | schaltet frei |
|---|---|---|---|---|
| 1 | Garage | $0 | $1K | 3 Starterspiele |
| 2 | Pre-Seed | $50K | $5K | alle Build-Spiele |
| 3 | Seed | $500K | $25K | alle Ship-Spiele |
| 4 | Series A | $5M | $100K | Scale-Spiele |
| 5 | Series B | $25M | $300K | Boss: Shark Tank |
| 6 | Series C | $100M | $1,5M | Unicorn Hunt |
| 7 | Unicorn | $1B | $8M | Hackathon |
| 8 | Global Expansion | $5B | $20M | Roadmap |
| 9 | **IPO** | $10B | – | IPO Roadshow, Glocke läuten |

**Multiplikatoren:**
- Kombo: ab 3 richtigen in Folge ×1,5, ab 5 ×2, ab 10 ×3.
- Die erste richtige Antwort auf eine Karte zählt doppelt.
- Daily Standup zählt doppelt.
- Bis zum IPO braucht man etwa 2.000 richtige Antworten, mit Kombos weniger. Das sind einige Wochen täglichen Spielens.

**Weitere Elemente:**
- **Trophäen:** 9 Stufen-Trophäen, 7 Tage Uptime, 30 Tage Uptime (Zero Downtime), KPI erreicht.
- **Rekorde und Medaillen:** je Spiel Bestwert sowie Bronze, Silber oder Gold. Die Medaille richtet sich nach den Punkten im Verhältnis zur Kartenzahl.
- **Uptime:** Serie aufeinanderfolgender Lerntage. Ein verpasster Tag pro Kalenderwoche wird automatisch als Wartungsfenster überbrückt.
- **Feier:** Bei jeder neuen Funding-Runde erscheint eine Sheet-Ansicht mit Gründer, Roboter und Pokal (Unicorn 🦄, IPO 🔔), dazu Haptik.
- **Portfolio:**
  - 30-Tage-Kurve des Unternehmenswerts
  - Anzahl gelernter Karten, Trefferquote, Uptime
  - Leiter der Funding-Runden, Trophäen, Fortschritt je Kategorie

**Wiederholung (aus Wordcraft übernommen):**
- Leitner-System mit Stufen 0 bis 5 und Abständen von 1, 3, 7, 14 und 30 Tagen. Eine falsche Antwort setzt die Karte auf Stufe 0 und morgen wieder fällig.
- Jede Runde mischt etwa 60 % fällige Karten, dann neue, dann den Rest.

## 4. Die 20 Spiele

Alle Spiele nutzen dieselbe Runden-Engine (`createRound`):
- Richtung: EN→DE, DE→EN oder gemischt
- Wiederholung, Valuation, Kombo, Haptik, Ton
- Ergebnisseite mit verpassten Karten

| # | Spiel | Gruppe | ab | Mechanik | Status |
|---|---|---|---|---|---|
| 1 | Pitch Duel | Build | Garage | Zwei Bedeutungen, eine stimmt. Tippen oder Karte zur Seite wischen. | ✅ live |
| 2 | Merge Conflict | Build | Garage | Vier Paare je Board verbinden. Der erste Versuch zählt. | ✅ live |
| 3 | Term Sheet | Build | Pre-Seed | Lückentext im Beispielsatz, vier Optionen | Phase 3 |
| 4 | Due Diligence | Build | Pre-Seed | Stimmt die Übersetzung? Wahr oder falsch, drei Leben | Phase 3 |
| 5 | Jargon Decoder | Build | Pre-Seed | Buchstaben-Kacheln in die richtige Reihenfolge tippen | Phase 3 |
| 6 | Speed Run | Ship | Garage | 60 Sekunden, drei Optionen, so viele wie möglich | ✅ live |
| 7 | Ticker Tape | Ship | Seed | Wörter laufen wie ein Börsenticker vorbei; passende „kaufen“ | Phase 3 |
| 8 | Bug Bash | Ship | Seed | Falsch geschriebene Wörter wegtippen, bevor sie „deployen“ | Phase 3 |
| 9 | Hot Deploy | Ship | Seed | Englisch tippen auf Zeit, Tippfehler-Toleranz 1 | Phase 3 |
| 10 | Latency | Ship | Seed | Wort hören (Systemstimme), Bedeutung antippen, Reaktionszeit in ms | Phase 3 |
| 11 | Standup | Scale | Series A | Team-Chat: die passende Antwort wählen | Phase 3 |
| 12 | Cold Email | Scale | Series A | Satzbausteine einer E-Mail ordnen (Drag & Drop) | Phase 3 |
| 13 | Slang or Formal? | Scale | Series A | Nach Register sortieren: Board-Meeting oder Kaffeeküche | Phase 3 |
| 14 | Prompt Craft | Scale | Series A | KI-Prompt mit dem passenden Fachwort vervollständigen | Phase 3 |
| 15 | Whiteboard | Scale | Series A | Begriff aus Emoji-Hinweisen erraten | Phase 3 |
| 16 | Shark Tank | Exit | Series B | Wöchentliche Boss-Runde, 15 Fragen aus allen Kategorien, drei Leben | Phase 3 |
| 17 | Unicorn Hunt | Exit | Series C | Seltene C1-Karten mit fünffacher Valuation | Phase 3 |
| 18 | Hackathon | Exit | Unicorn | 24 Runden zu je 5 Sekunden, steigende Schwierigkeit | Phase 3 |
| 19 | Roadmap | Exit | Global | Etappenrennen über 5 Tage, eine Etappe pro Tag | Phase 3 |
| 20 | IPO Roadshow | Exit | IPO | 10 Städte × 10 Kategorien; Fehler kosten Kursprozente | Phase 3 |

**Neues Spiel anlegen:**
1. Datei `src/games/<id>.js` mit `export default { run(round, ui), stop() }` anlegen.
2. In `registry.js` `built: true` setzen.

Mehr ist nicht nötig. Spielmodule werden erst beim Start geladen (`import()`).

## 5. Design und UI/UX

**Design-Tokens** (`src/ui/tokens.css`):
- **Dunkel (Standard):** Grund #0B0D12, Flächen rgba(255,255,255,.06) mit Blur, Linien in 10 % Weiß.
- **Hell:** Grund #F5F6F8, Glasflächen in 72 % Weiß.
- **Neon-Akzente:** Cyan #22D3EE, Lime, Violett #A78BFA, Gold. Jede Spielgruppe hat ihre Farbe über `[data-tone]`.
- **Glas:** `backdrop-filter: blur`, feine Kante, sanftes Glühen.
- **Neumorphismus:** Buttons mit `raise` und `press`-Schatten; beim Drücken sinken sie leicht ein.
- **Theme:** Auto (folgt dem System), Dunkel oder Hell. Die Statusleisten-Farbe passt sich an.

**Typografie und Bedienung:**
- Systemschrift mit Dynamic Type (`font: -apple-system-body`). Zahlen in Tabellenziffern.
- Touch-Ziele mindestens 44 pt; Safe Areas oben und unten; getestet bei 320, 390 und 430 px Breite.
- Bewegung: Seitenübergänge, Gewinn-Animation „+$5K“, schwebender Roboter. Ausschaltbar in den Optionen und automatisch aus bei „Bewegung reduzieren“.

**Haptik** (Capacitor Haptics, im Web `vibrate` als Ersatz):

| Moment | Haptik |
|---|---|
| Antippen | leichtes Tippen |
| richtig | Erfolg |
| falsch | Warnung |
| Kombo 5 / 10 | mittlerer / starker Impuls |
| neue Funding-Runde | Erfolgsmuster |

**Ton:** kurze WebAudio-Klänge für richtig, falsch, Ticken und neue Stufe, abschaltbar.

**Aussprache:** Systemstimme mit wählbarem Akzent, US oder UK.

**Barrierefreiheit:**
- `aria-live` für Ergebnisse, Labels an allen Icon-Buttons, `lang="en"` an englischen Begriffen.
- Kontraste nach WCAG AA in beiden Themes.

**Übernommene Wordcraft-Optionen, neu gestaltet:**
- Rundenlänge, Richtung (EN→DE / DE→EN / gemischt), Tagesziel
- Automatisch weiter, Fehler wiederholen
- Ton, Haptik, Aussprache, Bewegung
- Backup sichern und laden (JSON-Datei), Zurücksetzen, Datenschutz

## 6. Architektur und Code-Struktur

```
index.html            Hülle: Kopf, main, Tab-Leiste, lädt src/app.js als ES-Modul
sw.js                 Offline-Cache der Webversion (in der iPhone-App nicht aktiv)
wordcraft.html        Wordcraft Classic
src/
  app.js              Einstieg: Look, Kopfzeile, Tabs, Seitenwechsel, Spielstart (Fokusmodus)
  core/
    store.js          Zustand in localStorage (pitchword-v1), Prüfung, Übernahme aus Wordcraft, Uptime
    srs.js            Wiederholung nach Leitner, Kartenauswahl, Ablenker
    valuation.js      Stufen, Kombo, Gewinn, Trophäen, Geldformat
    feedback.js       Haptik, Ton, Aussprache
  content/
    categories.js     10 Kategorien, Laden der Karten bei Bedarf
    <kategorie>.json  Karten je Kategorie
  games/
    registry.js       die 20 Spiele, Gruppen, Freischaltung
    _engine.js        gemeinsame Runden-Engine
    <spiel>.js        ein Modul je Spiel
  ui/
    tokens.css        Farben, Schatten, Radien (dunkel und hell)
    app.css           Komponenten
    dom.js            Helfer, Icons, Toast, Sheet
    home.js           Startseite
    play.js           Spiel-HUD, Ergebnis, Stufen-Feier
    pages.js          Spiele, Portfolio, Optionen
  img/                Gründer und Roboter (WebP)
scripts/
  build-web.mjs       kopiert die Web-App inklusive src/ nach www/ (webDir für Capacitor)
  check-content.mjs   prüft die Karten
ios/                  Xcode-Projekt (Capacitor)
```

**Grundsätze:**
- Kein Framework und kein Bundler. Nur ES-Module, damit die App schnell startet und leicht zu warten ist.
- Alles lokal, ohne Konto und ohne Tracking. Daten bleiben auf dem Gerät.
- Der Zustand ist ein JSON-Objekt (`pitchword-v1`) mit valuation, cards, records, days, trophies und prefs. Unbekannte oder kaputte Werte werden beim Laden bereinigt.
- **Übernahme aus Wordcraft:**
  - Einstellungen werden übernommen.
  - Der Lernstand passender Begriffe wird übernommen; „deploy“ passt zu „to deploy“.
  - Startkapital: $1.000 je früherer richtiger Antwort, höchstens $499K.
  - Die alten Daten bleiben unverändert.
- iPhone-Build: `npm ci` und `npm run ios:sync`. Generierte Dateien unter `ios/App/App/public` nicht von Hand bearbeiten.

## 7. Fahrplan

| Phase | Inhalt | Status |
|---|---|---|
| 1 | Kern, Startseite, 3 Spiele, Standup, Review, Portfolio, Optionen, Übernahme, 150 Startkarten | ✅ live (19.12.2026) |
| 1b | Garage-Crew (Startseite, Feier), App-Icon mit Schriftzug, Name „Pitchword“ auf dem iPhone | ✅ live |
| 2 | Inhalte auf 150 je Kategorie (1.500 Karten), Prüfung von Niveau und Register | als Nächstes |
| 3 | Spiele 3 bis 20 in der Reihenfolge der Freischaltung (zuerst Build, dann Ship, Scale, Exit) | geplant |
| 4 | Feinschliff: Widget „Begriff des Tages“, Erinnerung, Spotlight-Suche, Store-Screenshots | geplant |
| 5 | App Store: Markenprüfung, Texte, Datenschutzangaben, TestFlight, Einreichung | geplant |

**Qualität in jeder Phase:**
- Playwright-Test über alle Seiten und Spiele bei 320, 390 und 430 px, hell und dunkel.
- Keine Konsolenfehler; Übernahme aus Wordcraft geprüft.
- `check-content` ohne Fehler; CHANGELOG-Eintrag.
