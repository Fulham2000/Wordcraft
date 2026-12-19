# Pitchword · App Store

> **Pitchword 6.0 (19.12.2026):** Die App heißt jetzt Pitchword. Vor der Einreichung offen:
> Anbieterangaben in `src/_sys/legal.js` eintragen (dann erscheint das Impressum), Händlerstatus (EU/DSA) in App Store Connect,
> Store-Texte und Screenshots für Pitchword neu, Markenprüfung „Pitchword“, Nutzungsrechte am Bild von Gründer und Roboter,
> „Auf Mac verfügbar“ abschalten, Test auf iPad im Kompatibilitätsmodus. Die Texte unten beschreiben noch die Classic-Version.

Pitchword erscheint ausschließlich als iPhone-App im Apple App Store. Bundle-ID: `com.wordcraft.vokabeln` (lässt sich nach dem Anlegen in App Store Connect nicht mehr ändern). Nur iPhone, nur Hochformat, ab iOS 15.

## Bauen

- Jeder Push baut auf GitHub (Actions → „iOS-Build“) die App für den Simulator, ohne Signatur. So fallen Fehler im nativen Teil sofort auf.
- Für TestFlight und den Store auf einem Mac: `npm ci`, `npm run ios:sync`, dann `npm run ios:open`. In Xcode das eigene Team wählen und über Product → Archive hochladen.
- Dateien unter `ios/App/App/public` werden erzeugt und nicht von Hand bearbeitet.
- Bei jedem Update in Xcode „Version“ (`MARKETING_VERSION`, z. B. 5.3) erhöhen und „Build“ (`CURRENT_PROJECT_VERSION`) hochzählen.

## Vor der Einreichung

- Kontaktdaten in `springs.js` bei `legalContact` und in `privacy.html` eintragen (Name, Adresse, E-Mail). Erst dann erscheinen Impressum und Kontakt in der App.
- Datenschutz-URL in App Store Connect: https://vokabel-lernstudio.vercel.app/privacy.html
- Support-URL: dieselbe Seite oder eine eigene Kontaktseite.
- Auf mindestens einem kleinen und einem großen iPhone testen: VoiceOver, größte Textgröße, Stummschalter, Sicherung speichern und laden, Teilen nach einem Turniersieg.

## Store-Eintrag (Deutsch)

**Name** (max. 30): Pitchword – Englisch-Vokabeln

**Untertitel** (max. 30): Turniere von A2 bis C1

**Werbetext** (max. 170): Englisch-Vokabeln als Show: Sieben Turniere mit Dates, Pub-Quiz und Büro-Chaos – auf deinem Sprachniveau von A2 bis C1. Ohne Konto, ohne Werbung.

**Beschreibung**:

Pitchword macht Englisch-Vokabeln zum Spiel. Über 3.000 Karten aus Alltag, Reisen, Beruf, Nachrichten und Redewendungen – mit Beispielsätzen, Aussprache und einer Wiederholung, die sich merkt, was dir noch schwerfällt.

PLAYGROUND MIT TURNIEREN
Sieben Shows mit je drei Runden: vom Dating-Abend über das Pub-Quiz bis zur Büro-Show. Jede Nachricht ist eine Vokabelkarte. Wähle dein Sprachniveau – A2, B1, B2 oder C1 – und gewinne bis zu 200 XP pro Sieg.

LERNEN, WIE ES DIR PASST
• Quick Spin, Daily Five und Mix für zwischendurch
• Second Chance und Smart Repetition für schwierige Wörter
• Englisch → Deutsch, Deutsch → Englisch oder gemischt
• Eigene Karten hinzufügen und Lieblingswörter sammeln

MOTIVATION
• Tagesziel, Serien und Medaillen
• Charts mit deinen Rekorden
• Maskottchen und mehrere Farbwelten, hell und dunkel
• Haptik bei richtigen und falschen Antworten

PRIVAT
Kein Konto, keine Werbung, kein Tracking. Dein Lernstand bleibt auf deinem iPhone und lässt sich als Datei sichern.

**Schlüsselwörter** (max. 100): englisch,vokabeln,lernen,wortschatz,quiz,sprachen,redewendungen,b1,b2,c1,trainer

**Kategorie**: Bildung · Zweitkategorie: Lernspiele/Quiz (Spiele → Quiz) oder Referenz

**Preis**: kostenlos · keine In-App-Käufe

## Grafiken (Ordner `ios/`)

- `6.9/` – 6 Screenshots 1320 × 2868 (iPhone 6,9″, Pflicht)
- `6.5/` – 6 Screenshots 1284 × 2778 (iPhone 6,5″)
- App-Symbol 1024 × 1024 liegt im Xcode-Projekt (`AppIcon.appiconset`).

## App-Datenschutz (App Store Connect)

- „Erfassen Sie Daten von dieser App?“ → **Nein, wir erfassen keine Daten.**
- Kein Tracking, keine Werbung, keine Analyse-SDKs, kein Konto (deshalb keine Kontolöschung nötig).
- Das Datenschutz-Manifest `PrivacyInfo.xcprivacy` ist im Projekt enthalten.
- Export-Compliance: `ITSAppUsesNonExemptEncryption` = Nein (in Info.plist gesetzt).

## Altersfreigabe

Fragebogen: keine Gewalt, kein Glücksspiel, keine Käufe, keine Interaktion zwischen Nutzern. Die Shows erwähnen Dating und Pub (Getränke) ohne Darstellung von Alkoholkonsum – bei „Gelegentliche/schwache Bezüge auf Alkohol“ ergibt sich voraussichtlich 12+, sonst 4+/9+.

## Hinweise für die Prüfung (App Review)

> Pitchword ist eine Lern-App für englische Vokabeln. Kein Konto nötig, alle Inhalte sind sofort verfügbar. Die Turniere finden sich unter „Play“. Haptik und Teilen nutzen die iOS-Funktionen; Sicherungen werden über das Teilen-Menü in „Dateien“ gespeichert.

## Prüfliste

- [ ] Kontaktdaten in `legalContact` und `privacy.html` eingetragen
- [ ] Apple-Entwicklerkonto, App in App Store Connect mit Bundle-ID `com.wordcraft.vokabeln` angelegt
- [ ] Test auf echten iPhones (klein und groß), VoiceOver, größte Textgröße
- [ ] Archiv über Xcode hochgeladen, TestFlight-Test
- [ ] Texte, Screenshots, App-Datenschutz, Altersfreigabe und Prüfhinweis eingetragen
- [ ] Zur Prüfung einreichen
