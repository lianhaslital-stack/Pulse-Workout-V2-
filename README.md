# Pulse Workout V2

Die App bleibt bewusst eine reine Workout-App.

Enthalten:
- Workouts speichern/bearbeiten/löschen
- Übungsbibliothek
- Wiederholungsmodus: kein Timer; nach der letzten Wiederholung „✓ Übung fertig“ drücken
- Zeitmodus: automatischer Countdown
- individuelle Pausen
- Signaltöne und Countdown
- Spotify-Playlist-Link pro Workout
- PWA-Vorbereitung

## Musik
V3 nutzt einen integrierten Musikplayer. Du kannst mehrere eigene Audiodateien auswählen; sie werden nacheinander abgespielt. Bei Signal-/Übergangstönen wird die Lautstärke automatisch kurz abgesenkt und anschließend weich wieder angehoben.

Wichtig: Browser erlauben aus Sicherheitsgründen nicht zuverlässig, dass eine lokale Dateiauswahl nach einem vollständigen Neustart der App dauerhaft erhalten bleibt. Die Musik muss daher bei Bedarf erneut ausgewählt werden.

Spotify ist bewusst nicht direkt eingebaut, weil eine normale Web-App Spotify-Audio nicht beliebig übernehmen und dessen Lautstärke bei Workout-Signalen steuern darf.

## Installation
Für die PWA-Installation auf Android muss die App über HTTPS gehostet werden. Dann in Chrome öffnen und „App installieren“ bzw. „Zum Startbildschirm hinzufügen“ wählen.
