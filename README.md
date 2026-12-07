# JARVIS – iPhone-Web-App (v0.2)

## Was enthalten ist
- Audi-inspiriertes dunkles Interface mit rotem Akzent und animiertem Jarvis-Orb
- Fahrerprofile (lokal im Browser gespeichert)
- Original-Soundeffekt sowie Original-Begrüßung und -Verabschiedung für Dennis
- Andere Namen: deutsche Sprachsynthese des iPhones/Browsers
- Spracheingabe über Web Speech API; Start erfolgt bewusst über einen separaten Tipp auf „Mikrofon starten“, damit Safari die Berechtigung nach einer Nutzeraktion anfordern kann
- Beendet die Eingabe nach 2 Sekunden ohne neue Spracherkennungsaktivität; zusätzliches Zeitlimit 30 Sekunden
- Manuelle Zieleingabe als Fallback
- Übergabe des erkannten Ziels an Google Maps
- Optionaler HTTPS-Backend-Endpunkt für spätere Gemini-Integration; kein API-Schlüssel im Frontend
- Web-App-Manifest und Service Worker für Home-Screen-/Offline-Grundfunktionen

## Wichtiger Unterschied: Safari oder Home-Bildschirm-App
Diese Version ist eine Website. Sie muss zuerst auf einer HTTPS-Adresse veröffentlicht werden. Danach kannst du:
1. Die Adresse in Safari öffnen.
2. Für den direkten Safari-Aufruf ein Safari-Lesezeichen anlegen oder in der Kurzbefehle-App die Aktion „URL öffnen“ mit dieser Adresse verwenden.
3. Optional „Zum Home-Bildschirm“ verwenden. iOS kann sie dann als Web-App im eigenständigen Fenster öffnen, nicht zwingend mit der normalen Safari-Adressleiste.

## CarPlay
Eine Website ist keine native CarPlay-App. Eine persönliche Automation in Kurzbefehle kann beim Verbinden mit CarPlay versuchen, die HTTPS-Adresse zu öffnen. iOS kann je nach Sperrzustand und Berechtigungen eine Bestätigung verlangen. Eine automatische Anzeige als CarPlay-App ist nicht möglich.

## Voraussetzungen und Grenzen
- Für Mikrofon und Service Worker ist HTTPS erforderlich (außer localhost).
- Web Speech API / `webkitSpeechRecognition` ist abhängig von der iOS-Safari-Version und Netzverbindung. Wenn sie nicht verfügbar ist, steht die manuelle Zieleingabe bereit.
- Die 2-Sekunden-Pause basiert auf Spracherkennungsereignissen und ist keine garantierte Audiopegel-Stilleerkennung. Auf dem iPhone muss sie getestet werden.
- Google Maps erhält zunächst das Hauptziel. Mehrere Zwischenziele werden noch nicht vollständig unterstützt.
- Gemini erfordert später einen eigenen sicheren HTTPS-Backend-Endpunkt. API-Schlüssel niemals in `app.js` speichern.
- Diese Web-App ist nicht an ein iOS-SDK gebunden; die Kompatibilität muss direkt auf dem iPhone 11 mit iOS 27.2.1 getestet werden.

## Kostenlos veröffentlichen
Der Quellordner kann auf einen kostenlosen statischen HTTPS-Host geladen werden, z. B. GitHub Pages. Die Veröffentlichung benötigt ein GitHub-Konto und einmalige Einrichtung. Die Website selbst kann danach kostenlos erreichbar bleiben, vorbehaltlich der jeweiligen Plattformbedingungen.
