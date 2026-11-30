# drunkgame
Party- und Trinkspiele fürs Handy – im Browser öffnen oder als App installieren. Funktioniert offline.

**Live:** https://benpagel.github.io/drunkgame/

## Spiele
| Spiel | Datei | Kurz erklärt |
|---|---|---|
| 🎉 Party-Modus | `party.html` | Alles gemischt: Fragen, Duelle, Regeln, Pflichten |
| 🎡 Trink-Roulette | `roulette.html` | Rad drehen, wen’s trifft, bekommt eine Aufgabe. 3 Stufen, Rangliste |
| 🙊 Ich hab noch nie | `nie.html` | Karten in „harmlos“ und „pikant“ |
| 😇😈 Wahrheit oder Pflicht | `wop.html` | Reihum mit Spielernamen, Verweigern zählt für die Awards |
| 👉 Wer würde eher | `eher.html` | Mit 3-2-1-Countdown zum gleichzeitigen Zeigen |
| 👑 Kartenkönig | `koenig.html` | 52 Karten, jede Karte eine Regel, der 4. König verliert |
| 🚌 Busfahrer | `busfahrer.html` | Vorrunde mit 4 Fragen, wer verliert, fährt Bus |
| 🎲 Mäxchen | `maexchen.html` | Handy ist der Würfelbecher: heimlich gucken, bluffen, aufdecken |
| 🤔 Stirnraten | `stirn.html` | Handy an die Stirn, kippen = erraten/passen |
| ⚡ Reaktions-Duell | `reaktion.html` | Zwei Leute, geteilter Bildschirm, mit fiesen Fehlstart-Fallen |
| 🤫 Paranoia | `paranoia.html` | Geheime Frage, Name laut sagen, Münze entscheidet |
| 💣 Bombe | `bombe.html` | Begriffe nennen, Handy weitergeben – zufällige Zündzeit |

## Extras
- ✏️ **Eigene Karten** (`eigene.html`): eigene Fragen/Aufgaben für alle Spiele, per Code mit Freunden teilbar
- 🏆 **Awards** (`stats.html`): Durstigste Kehle, Feigling des Abends, Blitzmerker … mit „Neuer Abend“-Reset
- 📲 **Als App installierbar** (PWA) und offline spielbar
- 🔆 Bildschirm geht während des Spielens nicht aus
- 🥤 „Ohne Alkohol“-Modus und 🔊 Sound gelten für alle Spiele
- Spieler werden zwischen den Spielen geteilt

## Technik
Reines HTML/CSS/JS ohne Build-Schritt. Gemeinsamer Code in `shared.css` / `shared.js`, alle Karten in `content.js`.
Wenn sich Dateien ändern, in `sw.js` die `VERSION` hochzählen.
