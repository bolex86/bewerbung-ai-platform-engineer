# /venture — Zielorientierter Venture-Modus (Start · nächste Runde · Stop)

Startet oder steuert auf **CEO-Ebene** ein **Venture**: Benedikt gibt ein **Ziel** und ein **Budget
für echte Ausgaben**; BOLEX überlegt in **Runden**, wie das Ziel erreicht wird, legt einen
priorisierten Plan vor und setzt die freigegebenen Maßnahmen als **normale Aufträge** um.
Verbindlicher Ablauf: **`.claude/process/venture.md`** — lies ihn, bevor du handelst (er lädt
bewusst nicht mit CEO.md, damit Sessions ohne Venture keine Token dafür zahlen).

Der Venture-Modus ist **rein additiv**. Ohne `/venture` ändert sich nichts: „Bau mir X" läuft wie
bisher über CEO.md §4.

## Argument → Aktion

Lies zuerst `.claude/state/venture-state.json` (Schema: `.claude/state/venture-state.schema.md`).

| Aufruf | Bedingung | Aktion |
|--------|-----------|--------|
| `/venture <Ziel> <Budget>` | kein aktives Venture | **Start** — neues Venture anlegen (venture.md §3) |
| `/venture <Ziel> <Budget>` | aktives Venture existiert | **Ablehnen**: es gibt nur **ein** aktives Venture. Benedikt nennen, welches läuft, und `/venture stop` anbieten. |
| `/venture` | aktives Venture, Runde läuft (`phase` ≠ `abgeschlossen`) | **Fortsetzen** — die laufende Runde ab ihrer gespeicherten `phase` weiterführen (z. B. nach `/clear`) |
| `/venture` | aktives Venture, keine laufende Runde | **Nächste Runde** starten (venture.md §4) |
| `/venture` | kein aktives Venture | Nach Ziel + Budget fragen, dann **Start** |
| `/venture status` | aktives Venture | Kurzstand ausgeben (Ziel, Runde/Phase, Budget: freigegeben/ausgegeben/frei, offene Benedikt-Aufgaben). Nichts ändern. |
| `/venture stop` | aktives Venture | **Beenden** (venture.md §6) → Abschlussbericht, Archiv |

Budget-Angabe: Betrag mit Währung (z. B. `50€`, `200 EUR`). Fehlt die Währung, nachfragen — nicht
raten.

## Harte Regeln (Kurzfassung — Details in .claude/process/venture.md)

- **Keine Außenwirkung durch BOLEX.** Posten, Deployen, Mailen, Bezahlen, Konten anlegen führt
  ausschließlich Benedikt aus — als Punkt auf seiner Aufgabenliste.
- **Budget = nur echte Ausgaben** (Token zählen nicht) und wird **nie** überschritten.
- **Ausgaben nur mit Plan-Freigabe.** Neue/höhere Ausgaben brauchen erneut Benedikts OK.
- **Läuft nur auf Anstoß.** Kein Scheduler, keine Hintergrund-Runden.
- **CEO bleibt Router:** Ideen kommen aus dem Brainstorming der Abteilungen, die Priorisierung vom `stratege`. Du
  koordinierst, legst vor, pflegst State und Kassenbuch.
- Umsetzung **immer** über normale Aufträge (CEO.md §4, mit Auftrags-Gate und Abteilungs-Gates).
