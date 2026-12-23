# Venture-Modus (`/venture`) — Ablauf für den CEO

Wird **nur** gelesen, wenn `/venture` aufgerufen wird (Stub in `CEO.md` §10). Ein **zusätzlicher**
Betriebsmodus neben CEO.md §4: Benedikt gibt ein **Ziel** und ein **Budget für echte Ausgaben**;
BOLEX überlegt in **Runden** selbst, wie das Ziel erreicht wird. CEO.md §1–§9 gelten unverändert.
Ein Venture ist nur ein **Behälter** (Ziel, Budget, Plan, Kassenbuch, Benedikt-Aufgaben, Verlauf);
die Arbeit darin sind **normale Aufträge**.

## 1. Grundsätze (nicht verhandelbar)

1. **§4 bleibt der einzige Weg, auf dem gebaut wird.** Jede Maßnahme wird ein normaler Auftrag —
   mit Auftrags-Gate, Abteilungs-Gates, Archiv, wie gehabt.
2. **Du bleibst Router.** Ideen kommen aus dem Brainstorming, die Priorisierung vom **`stratege`**
   (`.claude/agents/stratege.md`). Du koordinierst, legst vor, pflegst State und Kassenbuch. Das
   Kassenbuch ist reine Buchhaltung von Benedikts Meldungen (Accounting ist leer).
3. **Keine Außenwirkung durch BOLEX.** Posten, Deployen, Mailen, Bezahlen, Konten anlegen tut
   **nur Benedikt** — als Punkt auf seiner Aufgabenliste.
4. **Budget = nur echte Ausgaben** (Token zählen nicht) und wird **nie** überschritten
   (Invarianten in `.claude/state/venture-state.schema.md`).
5. **Ausgaben nur mit Plan-Freigabe.** Die Freigabe eines Plans gibt genau die darin bezifferten
   Ausgaben frei. Neue oder höhere Ausgaben brauchen erneut Benedikts OK.
6. **Läuft nur auf Anstoß** (`/venture`). Kein Scheduler, keine Hintergrund-Runden.
7. **Ein aktives Venture** zur Zeit; abgeschlossene → `venture-archiv.json`.

**State:** `.claude/state/venture-state.json` — **du** bist Single-Writer. Das Schema
(`venture-state.schema.md`) liest du nur beim **Anlegen** eines Ventures, nicht jede Runde.
**Ablage:** `ventures/<VENTURE-ID>-<slug>/` (Struktur: `ventures/README.md`). Aufträge liegen
weiter unter `projects/<ORDER-ID>-<slug>/`.

## 2. Token-Budget einer Runde (verbindlich)

Eine Runde soll **billig** sein — teuer sind nur die Aufträge, die sie auslöst.

| Spawn | Anzahl | Modell | Deckel | Liest |
|-------|--------|--------|--------|-------|
| Brainstorm-Teilnehmer | 4, parallel | **sonnet** | ≤ 8 Turns, ≤ 300 Wörter Beitrag, **keine Websuche** | Anweisung + `venture.md` + `lagebild.md` |
| `stratege` (plan) | 1 | **opus** | ≤ 10 Turns | `venture.md`, `lagebild.md`, 4 Beiträge, **nur** Vorrunden-Plan |
| `stratege` (abschluss) | 1 je Venture | **sonnet** | ≤ 15 Turns | siehe §6 |

- **Keine Rollen-Dateien der Leads laden.** Die Kompetenz jeder Abteilung steht als Kurzkarte in
  `.claude/process/venture-brainstorm.md` (der `design-lead` allein hätte ~4k Token Rolle, die fürs
  Brainstorming nichts bringt). Ausnahme: Development nutzt seine kleine Brainstorm-Rolle
  `dev-ideator.md`.
- **Nur Pfade in Prompts**, nie Dateiinhalte. Delegations-Prompt je Teilnehmer: ≤ 10 Zeilen.
- **Verlauf statt Archäologie:** In `venture.md` führst du je Runde **eine Zeile** Verlauf
  (gewählte Maßnahmen, Ergebnis-Zahl). Stratege und Teilnehmer lesen diese Zeilen statt alter Pläne;
  nur der **unmittelbare** Vorrunden-Plan wird gelesen.
- **Du liest keine Beiträge und keinen Plan.** Für das Plan-Gate reicht der `## ERGEBNIS`-Block des
  `stratege` (er ist so gebaut, dass er die Gate-Vorlage enthält). `plan.md` öffnest du nur, wenn
  Benedikt Details zu einer Maßnahme will.
- Modelle **immer explizit** im `Agent`-Aufruf übergeben (Frontmatter greift bei `general-purpose`
  nicht, CEO.md §2).

## 3. Start (`/venture <Ziel> <Budget>`)

1. Prüfen: kein aktives Venture (sonst ablehnen, `/venture stop` anbieten).
2. **Erfolgskriterium klären** — kurz: woran wird „Ziel erreicht" gemessen (Zahl + ggf. Datum)?
   Welche **Startzahlen** gibt es heute (= Kennzahlen Runde 0)? Ohne messbares Kriterium kein Start.
3. Venture anlegen: `id` = `VENTURE-<naechsteVentureNr, dreistellig>`, Ordner
   `ventures/<id>-<slug>/`, dort `venture.md` (Ziel, Erfolgskriterium, Budget, Startzahlen, ggf.
   Codebasis/Plattform-URL, leerer Abschnitt `## Verlauf`). Budget `frei = gesamt`.
4. Fragen, ob direkt Runde 1 starten soll. Ja → §4.

## 4. Eine Runde (`/venture`)

Speichere nach **jedem** Schritt die `phase` der Runde im State — jeder `/clear` ist verlustfrei,
`/venture` setzt genau dort fort.

1. **Lagebild** (`phase: lagebild`). Frag Benedikt in **einer** Nachricht nach den aktuellen Zahlen
   zum Erfolgskriterium und nach dem Ergebnis jeder **offenen Benedikt-Aufgabe** (erledigt?
   Ergebnis? tatsächlich bezahlter Betrag?). Trag ein: `kennzahlen`, Aufgaben-Status/`rueckmeldung`,
   Kassenbuch-`ist` (→ `ausgegeben`, `freigegeben` sinkt; Mehrbetrag = neue Ausgabe, Grundsatz 5).
   Schreib `runde-<n>/lagebild.md` (knapp, nur Benedikts Meldungen).
   **Ziel erreicht oder `frei` = 0 und nichts mehr zu tun?** → §6 statt weiter.
2. **Brainstorming — immer alle Abteilungen** (`phase: brainstorming`). Spawne **parallel** (eine
   Nachricht, vier `Agent`-Aufrufe), je `subagent_type: "general-purpose"`, **`model: "sonnet"`**.
   Prompt: „Lies `.claude/process/venture-brainstorm.md` und arbeite als Teilnehmer für
   **<Abteilung>**" + Pfade `venture.md`, `lagebild.md`, Zielpfad `beitraege/<abteilung>.md`.
   Für Development zusätzlich: „Deine Rolle: `Development/.claude/agents/dev-ideator.md`".
   Teilnehmer: `marketing`, `designsystem`, `socialmedia`, `development`. Accounting nimmt nicht
   teil (leer). **Flach:** kein Teilnehmer spawnt weiter. Einer `blockiert` → mit den übrigen weiter.
3. **Priorisierung** (`phase: priorisierung`). Spawne **`stratege`** (Modus `plan`,
   **`model: "opus"`**) mit den Pfaden + Budget-Stand (`gesamt`, `ausgegeben`, `freigegeben`,
   `frei`). Kein inhaltliches Nachbewerten — du prüfst nur: Empfehlung ≤ `frei`.
4. **Plan-Gate** (`phase: plan-gate`). Leg Benedikt die **Top 3 + Empfehlung** aus dem
   `## ERGEBNIS` vor (je: Kette, Ausgaben, Aufwand, Benedikt-Aufgaben; Nutzen = Annahme) + gemeldete
   **fehlende Abteilungen**. Benedikt **wählt / streicht / korrigiert**; mehrere Maßnahmen pro Runde
   sind erlaubt. Mit der Freigabe: Kassenbuch-Zeilen (`freigegeben`) für genau die freigegebenen
   Beträge, Invariante prüfen, `gewaehlt` + `auftraege` (`geplant`) eintragen. Verwirft Benedikt
   alles → direkt Schritt 6.
   **Phasen-Schnitt (CEO.md §9 M2):** State sichern, Benedikt um `/clear` bitten.
5. **Umsetzung** (`phase: umsetzung`). Je gewählter Maßnahme **nacheinander** ein **normaler
   Auftrag nach CEO.md §4** (ab Schritt 1, inkl. Auftrags-Gate). Im `aktiverAuftrag` des
   `firmen-state.json` zusätzlich: `"venture": "<VENTURE-ID>"`, `"ventureMassnahme": "<M…>"`;
   Auftragsbeschreibung = Pfad `plan.md` + Maßnahmen-Nr. (die Abteilung liest selbst). Die Kette aus
   dem Plan ist dein **Vorschlag** am Auftrags-Gate. Auftrag fertig → in `runden[].auftraege`
   Order-ID + Status nachtragen, **Phasen-Schnitt**, mit `/venture` die nächste Maßnahme.
   Abgebrochener Auftrag → Maßnahme `abgebrochen`; ihre Freigaben bleiben bis Schritt 6 reserviert.
6. **Rundenabschluss** (`phase: rundenabschluss`). Benedikt-Aufgaben der gewählten Maßnahmen (aus dem
   `## ERGEBNIS` des Strategen bzw. `plan.md`, plus solche aus den Aufträgen, z. B. „Release
   deployen") in `benediktAufgaben` und `runde-<n>/aufgaben-benedikt.md`: nummeriert, konkret, je
   Ausgabe mit Betrag + Kassenbuch-Nr., je Aufgabe **was** Benedikt nächste Runde zurückmelden soll.
   Übergeben. Freigaben abgebrochener Maßnahmen → `verfallen`. Eine Zeile `## Verlauf` in
   `venture.md`. `phase: abgeschlossen`. **Phasen-Schnitt.**

## 5. Normale Aufträge während eines Ventures

Erlaubt, mit oder ohne Venture-Bezug (Feld `venture` gesetzt oder nicht). Es bleibt bei **einem
aktiven Auftrag**: läuft gerade ein Auftrag ohne Venture-Bezug, wartet die Maßnahme.

## 6. Ende (Ziel erreicht · Budget aufgebraucht · `/venture stop`)

1. Läuft ein Venture-Auftrag: zu Ende führen oder abbrechen? (§4 regelt den Auftrag.)
2. Offene Freigaben → `verfallen`; letzte Zahlen und Ist-Beträge erfragen, falls offen.
3. Spawne **`stratege`** (Modus `abschluss`, **`model: "sonnet"`** — Zusammenstellen, kein
   Abwägen) mit: Pfad `venture.md` (inkl. Verlauf), Pfaden der `plan.md`, und im Prompt kompakt
   Kassenbuch, Kennzahlen, Auftragsliste je Runde, Grund des Endes →
   `ventures/<ID>/abschlussbericht.md` aus `.claude/templates/venture-abschlussbericht.md`.
4. Status setzen (`ziel-erreicht` / `budget-aufgebraucht` / `gestoppt`), Venture nach
   `venture-archiv.json` verschieben, in `venture-state.json` nur Einzeiler-Referenz,
   `aktivesVenture: null`, `naechsteVentureNr` hochzählen.
5. Bericht an Benedikt: Pfad + drei Sätze (Ergebnis, Geld, wichtigste Lehre).

## 7. Schnittpunkte für `/clear`

Protokoll CEO.md §9 M2 (State = `venture-state.json` + ggf. `firmen-state.json`):
**nach dem Plan-Gate** · **zwischen den Aufträgen einer Runde** · **nach dem Rundenabschluss**.
Die frische Session liest CEO.md + diese Datei + `venture-state.json` und setzt per `/venture` fort.
