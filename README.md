# Scrum-QuickCheck
INteraktive scrum lernplattform mit comic erklärvideos und zweisprachigen quizfragen

## Website starten

Die Website braucht einen lokalen Server. Es gibt zwei Möglichkeiten:

- In VS Code `index.html` mit **Live Server** öffnen
- Im Terminal `node tools/serve.mjs` ausführen und http://localhost:5510 öffnen

## Aufbau

| Datei oder Ordner | Inhalt |
|---|---|
| `index.html` | Kursseite |
| `learning.html` | Video, Transkript, Lesetext und Fragen zu einem Video, links die Kapitelliste |
| `training.html` | Üben nach Kapiteln mit direkter Rückmeldung |
| `catalog.html` | Fragenkatalog: alle Fragen mit Suche, Filtern und Lösungen |
| `exam.html` | Prüfungsmodus |
| `data/course.json` | Kapitel, Videos, Lesetexte und Prüfungsregeln (Anzahl, Minuten, Bestehensgrenze) |
| `data/questions/` | Fragen je Thema |
| `data/quiz-01.json` | Fragen SDT-001 bis SDT-005, werden in Thema 1 bis 3 eingebunden |
| `data/transcripts/` | Transkripte mit Zeitangaben |
| `videos/` | Je Thema eine deutsche und eine englische Fassung |

## Kapitel ergänzen

Die Kapitel stehen in `data/course.json` unter `chapters`. Ein Kapitel ohne Videos wird als „In Vorbereitung“ angezeigt. Für ein neues Video einen Eintrag unter `lessons` anlegen und seine Nummer beim Kapitel eintragen.

## Fragen ergänzen

Neue Fragen kommen in die passende Datei in `data/questions/`, im selben Format wie die vorhandenen. Sie erscheinen dann automatisch im Fragenkatalog (`catalog.html`) und können im Prüfungsmodus gezogen werden, denn die Prüfung nutzt denselben Katalog und verteilt die Fragen gleichmäßig auf die Videos.

- `"use": "exam"`: Die Frage steht nur im Katalog und in der Prüfung. Ohne dieses Feld gehört sie auch zu den Übungsfragen des Videos. Jedes Video hat genau 10 Übungsfragen.
- `"level": "hard"`: Die Frage ist im Katalog als „Schwierig“ gekennzeichnet.

`questionCount` in `data/course.json` ist die Zahl der Übungsfragen (22 × 10) und wird auf der Kursseite angezeigt.

## Stylesheet ändern

Nach einer Änderung an `style.css` die Nummer in `style.css?v=…` in allen HTML-Dateien erhöhen (z. B. auf das Datum). Sonst zeigen Browser noch einige Minuten das alte, gespeicherte Layout.

## Quelle

Scrum Guide 2020 von Ken Schwaber und Jeff Sutherland, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Dieses Projekt ist nicht mit Scrum.org verbunden.
