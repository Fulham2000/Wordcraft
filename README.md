# Pitchword (vormals Wordcraft)

[App öffnen](https://vokabel-lernstudio.vercel.app/)

Statische Englisch–Deutsch-App. Lokal mit python3 -m http.server starten. Pitchword liegt unter src/ (Einstieg index.html, Module in _core, _arcade, _analytics, _sys und lib). Wordcraft Classic (wordcraft.html) verwendet springs.js und springs.css. engine.js verwaltet den bisherigen Wortschatz und den lokalen Speicher vokabel-v1. Über Optionen → App ist die klassische Oberfläche erreichbar. PDF.js liegt unter vendor mit eigener Lizenz.

Version: steht in springs.js (appVersion) und wird unter Optionen in jedem Reiter rechts unten angezeigt; bei jedem Update erhöhen und den Cache-Namen in sw.js hochzählen.

iPhone: Wordcraft erscheint ausschließlich als iPhone-App im App Store (Capacitor, Bundle-ID com.wordcraft.vokabeln). npm ci und npm run ios:sync, dann npm run ios:open. Jeder Push baut auf GitHub die App für den Simulator. Store-Texte, Screenshots und Prüfliste: store/APPSTORE.md. In der App gibt es keinen Service Worker und keinen Zugang zu Classic. Dateien unter ios/App/App/public werden erzeugt und nicht von Hand bearbeitet.

Version 5.2 (19.12.2026): Sprachniveau A2, B1, B2, C1 über den Turnieren im Playground (Karten je Viertel der Schwierigkeit, ab B2 ähnlichere falsche Antworten, Fehler und Tempo je Stufe, Sieg 100/125/150/200 XP; gespeichert unter wordcraft-cups-level-v1 und Teil der Sicherung). Neuer Bereich Rechtliches & Hilfe in den Optionen, Datenschutzseite privacy.html.

Version 5.1 (18.12.2026): Optionen im Aufbau von Chufflet – Kennzeile „Einstellungen“, vier Reiter (Look, Lernen, Töne, Daten), Live-Vorschau, Karten mit Auswahl-Leisten und Schaltern, Maskottchen als Raster, Version rechts unten. Alle Einstellungen und Speicher-Schlüssel bleiben gleich.

Version 5.0 (18.12.2026): Quiz und Turniere zeigen grundsätzlich drei Antworten (A, B, C). Spot the Fake ist nicht mehr Teil von Mix, weil es nur zwei Antworten haben kann. Der Turnier-Bildschirm im Playground ist neu aufgebaut: schlanker Kopf mit Punkten und Flaggen, darunter eine große Fragekarte mit dem Ausdruck und der Nachricht, in der er markiert ist.

Turniere: wordcraft-cups.js enthält sieben Shows (Match or Ghost, London Pub Quiz, Bronx Block Party, Gen Clash, Bot or Not, Roast Battle, Office Survivor) mit je drei Runden und Warm-up. Die Fragen kommen aus den Wordcraft-Vokabeln der passenden Kategorien und werden von Runde zu Runde schwerer. Jede Antwort zählt für Lernstand, Tagesziel und XP; ein Turniersieg bringt +100 XP. Der Turnierstand liegt unter wordcraft-cups-v1 und ist Teil der Sicherung.
