# Workflow: Social Factory

Deklarative State-Machine. **Kein Code, keine Prompts** — nur Reihenfolge, Bedingungen,
Zustandsübergänge. Der Orchestrator liest `state/project-state.json`, schlägt hier den
nächsten Schritt nach, spawnt den Agenten, schreibt State, wiederholt.

Legende:
- `GATE(Benedikt)` = **Rückgabe an den Aufrufer** (kein Inline-Halt): der Orchestrator schreibt
  State, setzt `wartetAuf`, gibt einen `gate_offen`-Block zurück und **endet**. Details im
  **Gate-Protokoll** unten. Ein Subagent kann Benedikt nicht selbst fragen — nur die oberste
  Session kann das.
- `gestaltungsRunden.ideen` = Zähler der kundengetriebenen Korrekturschleifen am Ideen-Gate;
  Cap = **2**, danach `ESKALATION(Benedikt)`.
- `retries` = Rework-Zähler für **maschinelle** Prüf-Fehler am verantwortlichen Agenten; Cap = 2.
- `spawn X` = Agent X starten und auf strukturiertes Ergebnis warten.
- `grün/rot` = **maschinelle Tatsache aus dem Verifikations-Log**, nicht aus Agenten-Prosa
  (siehe **Verifikations-Protokoll** unten).

## Phasen & Übergänge

| # | WENN Zustand | UND Bedingung | DANN |
|---|--------------|---------------|------|
| 0 | `phase == init` | `trendRecherche == true` UND `trend-scout ∉ abgeschlosseneAgenten` | `spawn trend-scout` — 2–4 gezielte Websuchen → `docs/trends.md` (quellenbelegte Trend-/Format-/Hashtag-Signale). Bleibt `phase = init` |
| 1 | `phase == init` | `trendRecherche == false` **ODER** `trend-scout ∈ abgeschlosseneAgenten` | `spawn content-lead` — **ein** Pass: Ideen-Liste (je Idee Hook + Winkel + Ziel-Kanal, **noch kein** Fulltext) + Voice-Festlegung + **Triage** (`ideenGateNötig` bool, `benötigteKanäle` ⊆ `platform-constraints`, `benötigteSpezialisten` ⊆ `documentation`/`librarian`). Liest `docs/trends.md` **read-only** (falls vorhanden, als Signal). Bei `modus == standalone` leitet er zuerst leichtgewichtige Positionierung/Voice aus dem Thema ab; bei `zulieferer` liest er sie aus `messaging-decisions.md`. → `phase = ideen` |
| 2 | `phase == ideen` | `ideenGateNötig == true` | **GATE 1 (Ideen-Gate)** — Benedikt wählt aus / streicht / schärft, bevor Fulltext generiert wird |
| 2b| `phase == ideen` | `ideenGateNötig == false` | `gates.ideen = "übersprungen"` → `phase = produktion` (Mini-Auftrag) |
| 3 | GATE 1 | **freigegeben** | `phase = produktion` |
| 4 | `phase == produktion` | Ideen stehen (freigegeben/übersprungen) | `spawn content-creator` — Fulltext je **freigegebene** Idee × `benötigteKanäle`, kanal-nativ, gegen `platform-constraints.json` → `posts.json` + `posts.md` |
| 5 | `phase == produktion` | `content-creator` done UND `documentation ∈ benötigteSpezialisten` | `spawn documentation` → `content-plan.md` (+ `README.md`) → `phase = verifikation` |
| 5b| `phase == produktion` | `content-creator` done UND `documentation ∉ benötigteSpezialisten` | (Mini-Auftrag: nur `posts.*`) → `phase = verifikation` |
| 6 | `phase == verifikation` | Content steht | `spawn content-auditor` (Prüfkette **real** ausführen: Schema + Kanal + Constraint/weighted + Ideen-Ref → `verification/lauf-<n>.log`) |
| 7 | Prüfkette | **grün** | `phase = destillat` |
| 7b| Prüfkette | **rot** UND `retries < 2` | zurück an verantwortlichen Agenten (`content-creator` bei Constraint/Kanal/Ideen-Ref, `documentation` bei Schema) mit Fehlerbericht; `retries++` |
| 7c| Prüfkette | **rot** UND `retries == 2` | **ESKALATION(Benedikt)** |
| 8 | `phase == destillat` | Prüfkette grün UND `librarian ∈ benötigteSpezialisten` | `spawn librarian` (Destillat) → `phase = uebergabe` |
| 8b| `phase == destillat` | Prüfkette grün UND `librarian ∉ benötigteSpezialisten` | (Mini-Auftrag: kein Destillat) → `phase = uebergabe` |
| 9 | `phase == uebergabe` | fertig | Werk an CEO zurückmelden (`posts.json` + `posts.md` [+ `content-plan.md`]) — SocialMedia ist **terminal**, Content geht an Benedikt → `phase = fertig` |

## Gestaltungs-Schleife am Ideen-Gate (kundengetrieben, Cap = 2)

Ideen-Auswahl ist Geschmackssache und läuft über GATE 1, nicht über den maschinellen Rework-Cap.
Wenn Benedikt an GATE 1 **nachkorrigiert** („andere Winkel, weniger werblich, mehr für X"):

- Der Orchestrator erhöht `gestaltungsRunden.ideen` und routet die Korrekturnotiz an den
  `content-lead`.
- Die Ideen-Phase wird erneut durchlaufen, danach wieder ins Gate.
- **Cap = 2.** Nach der 2. Korrekturschleife ohne „passt" → **ESKALATION(Benedikt)**
  („wir sind bei Runde 2 — festzurren oder Auftrag anpassen?"). Kein endloses Kreisen.

## Harte Regeln (nicht verhandelbar)

- **Ein Gate:** Nur **GATE 1 (Ideen-Gate)** hält an — früh und billig, per Triage skippbar. Es gibt
  **kein** Content-Freigabe-Gate. Die fertige, verifizierte Post-Sammlung geht ohne Pipeline-Halt
  an Benedikt zurück; er prüft sie als Kunde und kann Rework anstoßen.
- **Kein Publishing, kein Release-Gate:** SocialMedia postet nichts. Es gibt keine außenwirksame
  Aktion in dieser Pipeline. (Wächst später zu simuliertem Publishing mit eigenem Release-Gate.)
- **Verifikations-Gate (Zeile 6–7):** Kein Übergang nach `destillat` ohne real ausgeführte,
  **grüne** Prüfkette (Schema + Kanal + Constraint/weighted + Ideen-Ref). Agenten-Behauptungen
  zählen nicht.
- **Single-Writer:** Nur der Orchestrator schreibt `project-state.json` und die Handoffs.
- **Handoffs pro Phase:** Ein konsolidiertes Handoff je abgeschlossener Phase nach
  `handoffs/<ORDER-ID>/<phase>-handoff.md` (nicht pro Task) — bündelt alle Agenten der Phase.
- **Werk pro Abteilung:** Alle Artefakte landen unter `<abteilungsOrdner>` (= `<projektOrdner>/SocialMedia`).
- **Kanäle sind Daten:** `content-creator`/`content-auditor` lesen `platform-constraints.json` —
  kein Kanal ist im Agenten fest verdrahtet. Ein Post zu einem Kanal ohne Zeile in der Tabelle ist
  ein **rot** (Kanal-Check). Siehe `rules/kanaele-sind-daten.md`.
- **Zwei-Strom-Verifikation:** Maschinell prüfbar = Schema/Kanal/Constraint(weighted)/Ideen-Ref
  (gated Fortschritt). Subjektiv = Hook/Voice/Überzeugung/Faktentreue/Compliance (trägt der
  Kundenblick am Ideen-Gate bzw. an der finalen Kunden-Sicht). Nie das eine als das andere ausgeben.
- **Auftrags-Triage (Right-Sizing):** Der `content-lead` setzt `ideenGateNötig` und
  `benötigteSpezialisten`. Mini-Auftrag (z. B. „3 Tweets zu X"): `ideenGateNötig = false`,
  `benötigteSpezialisten = []` → weder `documentation` noch `librarian` laufen; Deliverable ist nur
  `posts.json` + `posts.md`. `content-lead`, `content-creator`, `content-auditor` laufen **immer**
  (der Auditor ist das Verifikations-Gate).
- **Trend-Recherche (optional):** `trend-scout` läuft **nur** bei `trendRecherche == true` (vom
  CEO/Auftrag bei `init` gesetzt; Default `true`, bei Mini-/Offline-Aufträgen `false`). Er läuft
  **vor** dem `content-lead` und produziert `docs/trends.md`. Fällt die Suche aus/ist dünn, läuft
  der `content-lead` trotzdem (Signal ist Kür, nicht Gate).
- **Trends sind Signal, nicht Metrik, und quellenbelegt:** `trends.md` trägt zu **jedem** Signal
  eine Quelle + Datum (auditierbar trotz nichtdeterministischer Websuche). **Keine** erfundenen
  Klick-/Reichweiten-Zahlen — belastbare Plattform-Metriken hat diese Content-Fabrik nicht.
- **Ownership:** SocialMedia **besitzt** kanal-native organische Posts + Hashtag-/Mention-Taktik.
  Positionierung + Voice & Tone erbt es (bei `zulieferer`) aus `messaging-decisions.md` **read-only**;
  es erfindet sie nicht neu. Widerspruch/fehlender Input → **Eskalation an CEO**, kein Cross-
  Department-Call.

## Gate- & Eskalations-Protokoll (Rückgabe & Wiederaufnahme)

Ein Subagent kann Benedikt nicht interaktiv fragen und dabei pausieren. Ein Gate ist deshalb
**kein Inline-Halt**, sondern ein **sauberer Rücksprung** an den Aufrufer (CEO / oberste Session).

**Anhalten (Orchestrator, wenn die Tabelle ein `GATE` oder `ESKALATION` erreicht):**
1. Alle bis dahin offenen Agenten-Ergebnisse in State + Handoffs schreiben.
2. `phase` auf die abgeschlossene Phase stehen lassen; `gates.ideen = "ausstehend"` setzen.
3. `wartetAuf = "gate:ideen"` (bzw. `"eskalation"`) im State setzen.
4. Einen strukturierten Block zurückgeben und **den Lauf beenden** (nicht weiterspawnen):
   ```
   ## ERGEBNIS
   - STATUS: gate_offen | eskalation
   - GATE: ideen                                        (bei gate_offen)
   - VORLAGE: <Artefaktpfade — ideen.md>
   - ENTSCHEIDUNG-NÖTIG: <die konkrete Frage an Benedikt: welche Ideen freigeben?>
   - GRUND: <bei eskalation: 2× Schleife/Prüf-Fehler, Bericht>
   ```

**Wiederaufnehmen (Orchestrator wird mit der Entscheidung neu gestartet):**
Der Orchestrator liest zuerst `wartetAuf` aus dem State und wendet die Entscheidung an:
- **freigegeben** → `gates.ideen = "freigegeben"`, `wartetAuf = null`, ausgewählte Ideen markieren,
  weiter mit der Tabelle.
- **abgelehnt** → `gates.ideen = "abgelehnt"`; Lauf beenden und an CEO zurückmelden.
- **nachkorrigieren** → Korrekturnotiz an den `content-lead` routen, `gestaltungsRunden.ideen++`,
  Ideen-Phase erneut durchlaufen, danach wieder ins Gate. Bei `gestaltungsRunden.ideen == 2` ohne
  Freigabe → Eskalation.

## Verifikations-Protokoll (Evidenz, nicht Behauptung)

`grün/rot` ist eine **Datei-Tatsache**, kein Prosa-Satz. Ablauf an Zeile 6–7:
1. Der `content-auditor` führt die Prüfkette via `Bash` aus und schreibt **rohe Ausgabe +
   Exit-Codes** nach `<abteilungsOrdner>/verification/lauf-<n>.log` (`n` = `tests.laufNr` aus dem
   State, hochgezählt). Die Kette umfasst:
   - **Schema-Check** — `posts.json` valide gegen `templates/posts.schema.md`; alle Pflichtfelder.
     Exit 0/1.
   - **Kanal-Check** — jeder `kanal` in `posts.json` existiert als Zeile in
     `platform-constraints.json`. Kein verwaister Kanal. Exit 0/1.
   - **Constraint-Check (weighted)** — je Post gegen die Limits seines Kanals: `body`-Länge nach
     dem kanal-spezifischen `zählmodus` (X-weighted / utf16 / codepoints — **nie** naives `len()`,
     siehe `rules/zeichenzaehlung.md`), `hashtags` ≤ `maxHashtags`, `mentions` im `mentionFormat`,
     `assetBrief` vorhanden wenn `assetTyp ≠ text`. Exit 0/1.
   - **Ideen-Ref-Check** — jeder Post verweist über `ideeRef` auf eine **freigegebene** Idee (kein
     Post zu einer verworfenen/nicht existenten Idee). Exit 0/1.
2. Der Auditor gibt **den Log-Pfad und die Exit-Codes** zurück — nicht bloß „grün".
3. **Der Orchestrator liest den Log**, prüft alle `check_exit == 0`, und setzt erst dann
   `tests.status`. Fehlt der Log oder widerspricht er der Prosa (Agent sagt „grün", Exit ≠ 0) →
   als **rot** behandeln und als Integritätsproblem eskalieren.
4. `tests.log` (Pfad) und `tests.laufNr` wandern in den State, damit der Übergang nachprüfbar ist.
