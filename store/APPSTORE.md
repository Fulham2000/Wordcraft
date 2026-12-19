# Pitchword · Einreichung im App Store

Stand 19.12.2026 · Version 6.0 (Build 1) · nur iPhone, nur Hochformat, ab iOS 15 · kostenlos, keine Käufe.
Alles in eckigen Klammern ist ein **Platzhalter**, den nur du füllen kannst.

## 1. Was noch fehlt (in dieser Reihenfolge)

| Nr. | Aufgabe | Wer | Stand |
|---|---|---|---|
| 1 | Apple Developer Program (99 $/Jahr), als Einzelperson oder Firma | du | offen |
| 2 | Anbieterangaben eintragen: `node scripts/set-legal.mjs "[NAME]" "[ANSCHRIFT]" "[E-MAIL]"` | du | offen, Skript liegt bereit |
| 3 | Bundle-ID festlegen (siehe Abschnitt 2), danach App in App Store Connect anlegen | du | Entscheidung offen |
| 4 | EU-Händlerstatus (Digital Services Act) in App Store Connect angeben: [HÄNDLER ja/nein] | du | offen |
| 5 | Markenprüfung „Pitchword“ (DPMA, EUIPO) | du | offen |
| 6 | Nutzungsrechte am Bild von Gründer und Roboter klären | du | offen |
| 7 | Mehr Inhalt: derzeit 150 Karten und 4 Spiele. Apple lehnt Apps mit zu wenig Inhalt ab (Richtlinie 4.2). Empfehlung: erst mit etwa 500 Karten einreichen | wir | offen |
| 8 | Test auf echten iPhones, klein und groß (Abschnitt 8) | du | offen |
| 9 | Archiv in Xcode bauen und zu TestFlight hochladen (Abschnitt 3) | du, auf einem Mac | offen |
| 10 | Store-Eintrag ausfüllen (Abschnitte 4 bis 7) | du, Texte liegen bereit | vorbereitet |
| 11 | Zur Prüfung einreichen | du | offen |

Schon erledigt: iPhone-Projekt mit Capacitor, Datenschutz-Manifest, Export-Angabe, App-Symbol 1024 px und sechs wählbare Symbole, Datenschutzseite, Screenshots, Simulator-Build auf GitHub bei jedem Push.

## 2. Bundle-ID

Im Projekt steht `com.wordcraft.vokabeln`. Sie ist für Nutzer unsichtbar, lässt sich aber nach dem Anlegen in App Store Connect nie mehr ändern.

- Noch nicht angelegt: jetzt auf `[com.DEINNAME.pitchword]` umstellen (zwei Stellen: `capacitor.config.json` und Xcode-Projekt).
- Schon angelegt: so lassen.

## 3. Bauen und hochladen (auf einem Mac)

1. `npm ci`
2. `npm run ios:sync`
3. `npm run ios:open`
4. In Xcode: Team wählen, Ziel „Any iOS Device“, dann Product → Archive → Distribute App → App Store Connect.
5. Bei jedem weiteren Upload „Build“ hochzählen, bei jedem Update zusätzlich „Version“.

Dateien unter `ios/App/App/public` werden erzeugt und nicht von Hand bearbeitet.

## 4. Store-Eintrag (Deutsch)

**Name** (max. 30): Pitchword – Tech-Englisch

**Untertitel** (max. 30): Startup-Vokabeln als Spiel

**Werbetext** (max. 170): Englisch für Tech und Startups: Lerne die Wörter aus Meetings, Code und Pitch – und bring dein Unternehmen von der Garage an die Börse. Ohne Konto, ohne Werbung.

**Beschreibung**:

Pitchword bringt dir das Englisch bei, das in Tech-Teams und Startups wirklich gesprochen wird: runway, to circle back, tech debt, churn. Jede richtige Antwort steigert den Wert deines Unternehmens – von der Garage bis zum Börsengang.

VIER SPIELE
• Pitch Duel: zwei Bedeutungen, eine stimmt. Antippen oder wischen.
• Merge Conflict: Englisch und Deutsch zu Paaren verbinden.
• Speed Run: 60 Sekunden, so viele Karten wie möglich.
• Across the Pond: britisches oder amerikanisches Englisch? Mit Erklärungen zu jedem Unterschied.

ZEHN THEMEN
KI, Code, Produkt, Wachstum, Geld, Business, Meetings, Robotik, Alltag im Silicon Valley und Tech-Slang. Jede Karte mit Beispielsatz, Übersetzung und Aussprache. Sprachniveau A2 bis C1.

EIN ABLAUF, DER MOTIVIERT
• Tagesauftrag in etwa vier Minuten: wiederholen, Spiel des Tages, Bonusfrage
• Fehler kommen in derselben Runde zurück, bis sie sitzen
• Finalfrage mit Einsatz, Joker und Bonus für schnelle Antworten
• Neun Funding-Stufen mit Abschlussrunde, Wochen-Boss am Sonntag
• Serie mit Puffer: ein verpasster Tag pro Woche wird überbrückt

LERNEN MIT SYSTEM
Karten kommen nach 1, 3, 7, 14 und 30 Tagen wieder. Das Portfolio zeigt deinen Verlauf, deine Trophäen und jede Kategorie.

DEIN STIL
Sechs Design-Varianten, hell und dunkel, und sieben App-Symbole zur Auswahl.

PRIVAT
Kein Konto, keine Werbung, kein Tracking. Dein Lernstand bleibt auf deinem iPhone und lässt sich als Datei sichern.

**Schlüsselwörter** (max. 100): englisch,vokabeln,business,startup,tech,lernen,wortschatz,quiz,beruf,meeting,it,b2,c1,amerikanisch

**Neu in dieser Version**: Erste Version von Pitchword.

**Kategorie**: Bildung · Zweitkategorie: Wirtschaft

**Preis**: kostenlos · keine In-App-Käufe · Verfügbarkeit: [LÄNDER, Vorschlag: Deutschland, Österreich, Schweiz]

**Copyright**: © 2026 [NAME]

**Support-URL**: [SUPPORT-URL, z. B. die Datenschutzseite oder eine Kontaktseite]

**Datenschutz-URL**: [ADRESSE DER WEBVERSION]/privacy.html

**Marketing-URL** (freiwillig): [ADRESSE DER WEBVERSION]

## 5. Grafiken

- `store/ios/6.9/` – Screenshots 1320 × 2868 (iPhone 6,9″, Pflicht)
- `store/ios/6.5/` – Screenshots 1284 × 2778 (iPhone 6,5″, freiwillig)
- App-Symbol 1024 × 1024 liegt im Xcode-Projekt.

Reihenfolge: Startseite, Pitch Duel, Across the Pond, Finale, Ergebnis, Portfolio. Neu erzeugen: Testskript `shots.cjs` (dunkler Stil, iPhone-Ansicht ohne Platzhalter-Spiele).

## 6. App-Datenschutz, Export, Alter

- „Erfassen Sie Daten von dieser App?“ → **Nein, wir erfassen keine Daten.**
- Tracking: nein. Werbung: nein. Konto: nein, deshalb keine Kontolöschung nötig.
- Export-Compliance: keine eigene Verschlüsselung (`ITSAppUsesNonExemptEncryption` = Nein ist gesetzt).
- Inhaltsrechte: „enthält keine Inhalte Dritter“, sobald die Bildrechte (Nr. 6) geklärt sind.
- Altersfreigabe: alle Fragen mit „Nein“ bzw. „Keine“. Ergebnis voraussichtlich 4+. Die App richtet sich nicht an Kinder (Kategorie „Kinder“ nicht wählen).
- „Auf Mac verfügbar“ (iPhone-Apps auf Apple-Silicon-Macs): abschalten.

## 7. Angaben für die Prüfung (App Review)

- Anmeldung nötig: nein
- Kontakt: [VORNAME] [NACHNAME], [TELEFON], [E-MAIL]
- Hinweise:

> Pitchword is a vocabulary app for German speakers who learn tech and startup English. No account is needed and all content works offline. Four games are available from the first launch; "funding stages" are a progress system and unlock nothing that costs money. There are no purchases, ads or tracking. The app icon can be changed under "Optionen → App-Symbol" (alternate icons, system dialog). Backups are saved through the iOS share sheet.

## 8. Test auf echten Geräten (kleines und großes iPhone)

- [ ] VoiceOver: Tagesauftrag starten, eine Runde spielen, Ergebnis vorlesen lassen
- [ ] Größte Textgröße: Startseite, Spielkarte, Optionen ohne abgeschnittenen Text
- [ ] Stummschalter: Töne aus, Haptik bleibt
- [ ] Haptik bei richtig, falsch, Kombo und Funding-Runde
- [ ] Backup speichern (Teilen-Menü → Dateien) und wieder laden
- [ ] App-Symbol wechseln und zurück
- [ ] Zurückwischen vom linken Rand in einer Runde
- [ ] Flugmodus: App startet und spielt ohne Netz
- [ ] iPad im Kompatibilitätsmodus: startet ohne Absturz (Apple prüft das)

## 9. Häufige Ablehnungsgründe und wie Pitchword dasteht

| Richtlinie | Thema | Stand |
|---|---|---|
| 2.1 | Platzhalter, „kommt bald“ | In der iPhone-App erscheinen nur die fertigen Spiele |
| 2.3 | Screenshots zeigen die echte App | ja, aus der App erzeugt |
| 4.2 | zu wenig Inhalt | Risiko, siehe Nr. 7 |
| 5.1.1 | Datenschutzseite erreichbar | in der App und im Web; Verantwortlicher fehlt bis Nr. 2 |
| 5.2 | fremde Marken und Bilder | Namen erfunden; Bildrechte offen (Nr. 6) |
