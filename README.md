# Wordcraft · Palm Springs

[App öffnen](https://vokabel-lernstudio.vercel.app/)

Statische Englisch–Deutsch-App. Lokal mit python3 -m http.server starten. Die neue Oberfläche verwendet springs.js, springs.css und scene.svg. engine.js verwaltet den bisherigen Wortschatz und den lokalen Speicher vokabel-v1. Über Optionen → App ist die klassische Oberfläche erreichbar. PDF.js liegt unter vendor mit eigener Lizenz.

Version: steht in springs.js (appVersion) und wird unter Optionen in jedem Reiter rechts unten angezeigt; bei jedem Update erhöhen und den Cache-Namen in sw.js hochzählen.

Version 5.1 (18.12.2026): Optionen im Aufbau von Chufflet – Kennzeile „Einstellungen“, vier Reiter (Look, Lernen, Töne, Daten), Live-Vorschau, Karten mit Auswahl-Leisten und Schaltern, Maskottchen als Raster, Version rechts unten. Alle Einstellungen und Speicher-Schlüssel bleiben gleich.

Version 5.0 (18.12.2026): Quiz und Turniere zeigen grundsätzlich drei Antworten (A, B, C). Spot the Fake ist nicht mehr Teil von Mix, weil es nur zwei Antworten haben kann. Der Turnier-Bildschirm im Playground ist neu aufgebaut: schlanker Kopf mit Punkten und Flaggen, darunter eine große Fragekarte mit dem Ausdruck und der Nachricht, in der er markiert ist.

Turniere: wordcraft-cups.js enthält sieben Shows (Match or Ghost, London Pub Quiz, Bronx Block Party, Gen Clash, Bot or Not, Roast Battle, Office Survivor) mit je drei Runden und Warm-up. Die Fragen kommen aus den Wordcraft-Vokabeln der passenden Kategorien und werden von Runde zu Runde schwerer. Jede Antwort zählt für Lernstand, Tagesziel und XP; ein Turniersieg bringt +100 XP. Der Turnierstand liegt unter wordcraft-cups-v1 und ist Teil der Sicherung.
