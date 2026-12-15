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
| `exam.html` | Prüfungsmodus |
| `data/course.json` | Kapitel, Videos, Lesetexte und Prüfungsregeln (Anzahl, Minuten, Bestehensgrenze) |
| `data/questions/` | Fragen je Thema |
| `data/quiz-01.json` | Fragen SDT-001 bis SDT-005, werden in Thema 1 bis 3 eingebunden |
| `data/transcripts/` | Transkripte mit Zeitangaben |
| `videos/` | Je Thema eine deutsche und eine englische Fassung |

## Kapitel ergänzen

Die Kapitel stehen in `data/course.json` unter `chapters`. Ein Kapitel ohne Videos wird als „In Vorbereitung“ angezeigt. Für ein neues Video einen Eintrag unter `lessons` anlegen und seine Nummer beim Kapitel eintragen.

## Fragen ergänzen

Neue Fragen kommen in die passende Datei in `data/questions/`, im selben Format wie die vorhandenen. Sind mehr als 80 Fragen vorhanden, zieht der Prüfungsmodus zufällig 80 davon, gleichmäßig verteilt auf die Videos. Danach in `data/course.json` die Gesamtzahl `questionCount` anpassen, sie wird auf der Kursseite angezeigt.

## Quelle

Scrum Guide 2020 von Ken Schwaber und Jeff Sutherland, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Dieses Projekt ist nicht mit Scrum.org verbunden.
