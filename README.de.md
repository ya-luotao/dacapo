# dacapo

[English](README.md) · [简体中文](README.zh-CN.md) · [繁體中文](README.zh-TW.md) ·
[日本語](README.ja.md) · [한국어](README.ko.md) · Deutsch

_Da capo_ – „von Anfang an“.

**Noten lesen. Tasten finden.** Übe Klavier mit echten Noten und mit Ruby, der weißen Katze, die
dich beim Spielen begleitet. Du spielst auf einem MIDI-Keyboard, auf der Computertastatur oder auf
der Klaviatur auf dem Bildschirm. dacapo ist kostenlos und Open Source. Was du übst, bleibt auf deinem
Gerät, solange du dich nicht für die Synchronisierung entscheidest.

**[Mit Ruby spielen →](https://playdacapo.com/?lang=de)** Ohne Installation und ohne Konto.

[![Ruby sitzt auf einem Flügel, darunter die erste Note und eine spielbare Klaviatur](docs/images/ruby-home.webp)](https://playdacapo.com/?lang=de)

## Spiel deine ersten drei Töne

Wähl beim ersten Besuch **Frag mich ab**. Spiele die drei Töne nacheinander und hör dann, wie sie
zusammen als C-Dur-Akkord klingen. Am Computer drückst du **D**, **G** und dann **A**.

Öffne [die Lektion zur Klaviatur](https://playdacapo.com/?lang=de#/learn/keyboard) und wähle
**Mit Ruby üben**. Kommst du nicht weiter, markiert **Zeig’s mir** eine Taste, ohne für dich zu
antworten. Beim Notenlesen zeigt dir Ruby, in welche Richtung es geht, und schlägt dir eine verfehlte
Note zum Wiederholen vor. Nach einer Minute aktivem Üben öffnest du auf der Startseite **Ruby** und
schenkst ihr ein Gänseblümchen. Wenn du sie streichelst, schnurrt sie.

## Was dacapo kann

- **Lesen.** Einzelne Noten im Klaviersystem, nach Stufen geordnet; dann Intervalle, Vorzeichen,
  Akkorde, Rhythmen zum Mittippen und kurze, nie gesehene Stücke zum Spielen vom Blatt. Bei jeder
  Antwort läuft die Zeit mit, und was dir noch schwerfällt, kommt öfter dran.
- **Stücke.** Vierzig gemeinfreie Werke vom Einstieg bis etwa Stufe 5 oder deine eigenen
  MusicXML-Dateien. Die Noten warten auf die richtigen Tasten oder laufen im Takt mit und zeigen, wo
  du geeilt bist. Dazu Schleifen, Hände einzeln, schrittweise steigendes Tempo, Auswendigspielen und
  ein Plan zum Auffrischen.
- **Tonleitern und Technik.** Alle Tonleitern und Arpeggien mit Hanons Fingersatz, dazu seine
  Übungen wie im Original. dacapo misst Ton für Ton, wie gleichmäßig du spielst: im Tempo, in der
  Lautstärke und im Legato.
- **Gehör und Harmonie.** Intervalle, Akkorde, Melodien und Rhythmen nach Gehör, Akkordsymbole zum
  Spielen, Akkordfolgen in jeder Tonart und Improvisieren über einer Begleitung.
- **Plan und Aufzeichnungen.** Fünfzehn Lektionen für den Einstieg und ein Musikglossar mit 63
  Begriffen, freies Spiel mit mitlaufenden Noten und Phrasenaufnahme, ein Plan für den Tag aus deinen
  eigenen Aufzeichnungen, eine Heatmap deiner Schwächen, ein Übungstagebuch mit Karten zum Teilen und
  Aufgaben, die eine Lehrkraft als Link oder QR-Code verschickt.

Sieh dir [eine Rhythmusauswertung](docs/images/pieces-rhythm-sheet.webp),
[eine Noten-Heatmap](docs/images/heatmap-staff.webp) oder die
[Übersicht aller Funktionen](docs/FEATURES.md) (englisch) an.

## Grundsätze

- **Echte Noten statt fallender Balken.** Du sollst Musik so lesen lernen, wie sie gedruckt wird:
  gesetzt mit Verovio und VexFlow in der Notenschrift Bravura.
- **Erst messen, dann erklären.** Die Hinweise nach einem Durchgang entstehen nach festen Regeln aus
  dem, was gemessen wurde, und nennen den Grund ([docs/ADVICE.md](docs/ADVICE.md)). Nichts davon geht
  an ein KI-Modell.
- **Deine Daten gehören dir.** Sie liegen in deinem Browser (IndexedDB), lassen sich jederzeit als
  Datei exportieren und werden nur dann zwischen deinen eigenen Geräten synchronisiert, wenn du dich
  anmeldest ([docs/SYNC.md](docs/SYNC.md)). Die Website zählt Besuche ohne Cookies; ungefragt verlässt
  nichts über dein Üben das Gerät.
- **Funktioniert ohne Netz**, sobald du die App einmal geöffnet hast
  ([docs/OFFLINE.md](docs/OFFLINE.md)), und lädt nichts von einem CDN.
- **Sechs Sprachen**, jede mit eigenen Begriffen für Noten und Klaviatur und mit eigenen Schriften:
  English, 简体中文, 繁體中文, 日本語, 한국어, Deutsch.

## Was du brauchst

- **Browser:** Chrome oder Edge am Computer, wegen
  [Web MIDI](https://developer.mozilla.org/docs/Web/API/Web_MIDI_API). In anderen Browsern spielst du
  auf der Computertastatur oder auf der Klaviatur auf dem Bildschirm.
- **MIDI-Keyboard:** empfohlen, aber nicht nötig. Auch eines mit weniger als 88 Tasten eignet sich:
  Welche Tasten es hat, gibst du unter Einstellungen → Klang → Deine Klaviatur an.
- **Klang:** dacapo spielt über MIDI auf deinem Instrument. Hat es keinen MIDI-Ausgang, spielt der
  eingebaute gesampelte Flügel (Salamander Grand Piano). Vermeide Bluetooth-Kopfhörer: Ihre
  Verzögerung schwankt zu stark, um sie zu kalibrieren.

## Empfohlene App

Als eigenständiges Metronom für iPhone oder iPad empfehlen wir
[Keeptime: Metronome](https://apps.apple.com/app/keeptime-metronome/id6832189111) im App Store. Es hat
ein Pendel wie ein mechanisches Metronom, funktioniert offline und tickt auch bei gesperrtem
Bildschirm weiter.

[Mehr über Keeptime](https://rubycat.co/products/keeptime/)

[![Keeptime im App Store laden](public/badges/app-store-de.svg)](https://apps.apple.com/app/keeptime-metronome/id6832189111)

## Stand der Dinge

Version 0.3.0. Alle veröffentlichten Änderungen stehen in [CHANGELOG.md](CHANGELOG.md). Bekannte
Einschränkungen:

- Anschlagstärke und Polarität des Haltepedals lassen sich unter Einstellungen → Klang für jedes
  MIDI-Keyboard einzeln kalibrieren; Schwellenwerte für die Haltedauer der Tasten sowie unkalibrierte
  Vorgaben bleiben vorläufig.
- Die Texte auf Japanisch, Koreanisch und in traditionellem Chinesisch sind noch nicht
  muttersprachlich geprüft; auch weiteres Gegenlesen der deutschen Ausgabe ist willkommen.
- Die Apple-App ([docs/APPLE.md](docs/APPLE.md)) entsteht aus demselben Code und ist noch nicht im App
  Store.

Fehlermeldungen sind willkommen.

## Entwicklung

Du brauchst Node.js 22.13 oder neuer und pnpm (die Version steht in `package.json` unter
`packageManager`).

```sh
pnpm install
pnpm dev
```

Maßgeblich ist die englische [README](README.md). Wie du beitragen kannst, steht in
[CONTRIBUTING.md](CONTRIBUTING.md) (englisch), alles zum Übersetzen in
[docs/TRANSLATING.md](docs/TRANSLATING.md).

## Mitwirkende

Danke an alle, die zu dacapo beigetragen haben
([vollständige Liste](https://github.com/ya-luotao/dacapo/graphs/contributors)), darunter:

- **[Martin Leitner-Ankerl](https://github.com/martinus)** (`martinus`) – deutsche Ausgabe und
  deutsche Notennamen, vollständige Darstellung langer Stücke, Korrekturen beim MusicXML-Import und
  Behandlung der Linux-MIDI-Ausgabe.
- **[Benedetto Marotta](https://github.com/b-marotta)** (`b-marotta`) – kompaktes Querformat auf
  flachen Mobilbildschirmen beim Lesen und lokalisierte README-Screenshots.
- **[Jacky](https://github.com/newbdez33)** (`newbdez33`) – Korrektur der Lektionsbeispiele bei
  ausgeschaltetem Tastenklang.

## Lizenz

[MIT](LICENSE). Die Lizenzen der verwendeten Software, Schriften und Noten stehen in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
