# Wordcraft · Google Play

Wordcraft erscheint ausschließlich als Android-App (Google Play). Paketname: `com.wordcraft.vokabeln` (lässt sich nach der ersten Veröffentlichung nicht mehr ändern).

## Bauen

- Jeder Push baut auf GitHub (Actions → „Android-Build“) eine **Debug-APK** zum Ausprobieren und ein **App-Bundle (AAB)** für Google Play. Beides liegt im Artefakt `wordcraft-android`.
- Lokal: `npm ci` und `npm run android:sync`, danach `npm run android:open` (Android Studio).
- Dateien unter `android/app/src/main/assets/public` werden erzeugt und nicht von Hand bearbeitet.
- Bei jedem Update in `android/app/build.gradle` `versionCode` erhöhen (5.2 → 502, 5.3 → 503) und `versionName` anpassen.

## Signatur (einmalig)

1. Upload-Schlüssel erzeugen:
   `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000`
2. In GitHub unter Settings → Secrets and variables → Actions vier Secrets anlegen:
   - `WORDCRAFT_KEYSTORE_BASE64` – Inhalt von `base64 -w0 upload.jks`
   - `WORDCRAFT_KEYSTORE_PASSWORD`
   - `WORDCRAFT_KEY_ALIAS` – `upload`
   - `WORDCRAFT_KEY_PASSWORD`
3. Danach ist das AAB aus dem Build signiert. In der Play Console „Play App Signing“ aktiviert lassen.
4. `upload.jks` und die Passwörter sicher aufbewahren und nie ins Repository legen.

## Vor der Einreichung

- Kontaktdaten in `springs.js` bei `legalContact` eintragen (Name, Adresse, E-Mail). Erst dann erscheinen Impressum und Kontakt in der App.
- Datenschutzerklärung als öffentliche Seite: `privacy.html` liegt im Web-Auftritt (https://vokabel-lernstudio.vercel.app/privacy.html). Diese Adresse in der Play Console angeben.
- Neue private Entwicklerkonten: vor der Produktion ein geschlossener Test mit mindestens 12 Testerinnen und Testern über 14 Tage.

## Store-Eintrag (Deutsch)

**App-Name** (max. 30): Wordcraft – Englisch-Vokabeln

**Kurzbeschreibung** (max. 80): Englisch-Vokabeln lernen: Quiz, Turniere von A2 bis C1 und dein Tagesziel.

**Beschreibung**:

Wordcraft macht Englisch-Vokabeln zum Spiel. Über 3.000 Karten aus Alltag, Reisen, Beruf, Nachrichten und Redewendungen – mit Beispielsätzen, Aussprache und einer Wiederholung, die sich merkt, was dir noch schwerfällt.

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

PRIVAT
Kein Konto, keine Werbung, kein Tracking. Dein Lernstand bleibt auf deinem Gerät und lässt sich als Datei sichern.

**Kategorie**: Lernen (Education) · **Tags**: Sprachen lernen, Wortschatz, Quiz

## Grafiken (in diesem Ordner)

- `icon-512.png` – App-Symbol 512 × 512
- `feature-graphic-1024x500.png` – Titelgrafik
- `screen-1-home.png` … `screen-6-loot.png` – Telefon-Screenshots 1080 × 1920

## Datensicherheit (Play Console)

- Erhebt die App Daten? **Nein.** Teilt die App Daten? **Nein.**
- Lernstand, Favoriten und Einstellungen bleiben lokal auf dem Gerät; es gibt keine Server-Verbindung der App selbst.
- Berechtigungen: Internet (Sprachausgabe des Systems), Vibration.
- Keine Werbung, keine Analyse-SDKs, kein Konto (deshalb keine Kontolöschung nötig).

## Einstufung und Zielgruppe

- Fragebogen (IARC): keine Gewalt, keine Glücksspiele, keine Käufe, keine Interaktion zwischen Nutzern. Die Shows erwähnen Dating und Pub (Getränke), ohne Darstellung von Alkoholkonsum – voraussichtlich USK 6 bzw. PEGI 3–7, je nach Antworten.
- Zielgruppe: **ab 13 Jahren** wählen, damit die App nicht unter die Familien-Richtlinien für Kinder fällt.
- Werbung: Nein. In-App-Käufe: Nein. Preis: kostenlos.

## Prüfliste

- [ ] Kontaktdaten in `legalContact` eingetragen
- [ ] Upload-Schlüssel erzeugt und Secrets hinterlegt
- [ ] Signiertes AAB aus dem Android-Build geladen
- [ ] Datenschutz-Adresse, Store-Texte, Grafiken, Datensicherheit, Einstufung und Zielgruppe in der Play Console ausgefüllt
- [ ] Geschlossener Test (12 Personen, 14 Tage), danach Produktion
