# BOLEX Token-Optimierung — Umsetzungsplan

> ⚠ **Messfehler-Hinweis (2026-08-22).** Alle Absolutzahlen in den Abschnitten zu **ORDER-006 und
> ORDER-007** stammen aus `token-report` **vor** dem Dedup-Fix und sind um **~2,4× überhöht**:
> Claude Code loggt eine Assistant-Nachricht mit parallelen Tool-Calls als mehrere JSONL-Zeilen,
> jede mit der vollen `usage`. Der Report summierte je Zeile. Die **Relationen und Trends** dieser
> Abschnitte bleiben gültig (die Verzerrung trifft alle Einheiten ähnlich), die **Token- und
> Turn-Zahlen nicht**. Ab der Nachmessung ORDER-008 (unten) sind alle Zahlen korrigiert.

Grundlage: Token-Report Session `b5c3f989` (ORDER-006). Hauptsession 9,35 Mio Billed-Äq.,
Orchestrator `designsystem` 4,4 Mio, Gesamt-Auftrag 18,5 Mio. *(unkorrigiert — s. Hinweis oben)*

## Befund (Ursachen, gemessen)

1. **Skill-Load-Leak (größter Einzelposten).** In Nachricht 43 lud der CEO den `claude-api`-Skill
   für eine Randfrage → Kontext-Sprung **+302k Token** in Nachricht 44, der über die restlichen
   ~135 Nachrichten permanent liegen blieb.
   Kosten: `302k × 135 × 0,1 ≈ 4,08 Mio` Billed-Äq = **~44 % der Hauptsession, ~22 % des Auftrags.**
2. **Zu lange Session.** 179 CEO-Nachrichten in *einer* linearen Session. Cache-Read ist die
   Fläche unter der Kontextkurve (`≈ Nachrichten × ⌀-Kontext`) — beide Faktoren groß. ⌀ 327k
   Kontext/Nachricht (ohne den Leak wären es ~80k geblieben).
3. **CEO arbeitet selbst statt zu delegieren.** Nachr. 31–52: Dutzende `Edit`-Calls an
   `produktidee-beispiel.md` direkt in der Hauptsession (Artefakt der interaktiven
   produkt-ideator-Phase). Jeder CEO-Turn zahlt den vollen Kontext erneut.
4. **Orchestrator gesund, aber Opus.** `designsystem`: ⌀ 72k Kontext (4,5× schlanker als CEO),
   kein Leak. Läuft aber auf Opus; der Report wiegt Modellpreise nicht — real ~5× Sonnet.

## Grundgesetz

> Alles, was einmal in eine lange Session geladen wird, wird ~N-mal mitbezahlt (Cache-Read je
> Folge-Nachricht). Ein 300k-Brocken früh in 179 Nachrichten = 4 Mio Token. Derselbe Brocken in
> einem Subagenten, der danach stirbt, kostet ihn *einmal* und verschwindet.

---

## Maßnahmen (nach Impact geordnet)

### M1 — Schwere Skills & große Reads nur in Subagenten  ★ größter Hebel (~4 Mio)
- **Regel in `.claude/CEO.md`:** Skills mit Referenz-Load (`claude-api`, `deep-research`,
  `ui-ux-pro-max`, `dataviz`, `higgsfield-*`) und Reads >20k Token laufen **nie** in der
  Hauptsession/Orchestrator, sondern in einem Subagenten (bevorzugt Haiku-Scout,
  vgl. Scout-vor-Lead). Der Subagent gibt nur eine kurze Antwort + Pfad zurück.
- **Prinzip:** Die Hauptsession *koordiniert und recherchiert nicht*.

### M2 — Phasen-Schnitt-Protokoll: `/clear` an Prozessgrenzen  ★ zweitgrößter Hebel
Siehe eigener Abschnitt „Session-Clearing" unten. Setzt Cache-Read je Phase auf 0 zurück
statt monoton auf 500k klettern zu lassen. Erwartung: 58,5 Mio → ~10–15 Mio Cache-Read.

### M3 — Produktidee-Phase raus aus der Hauptsession
- Die interaktive produkt-ideator-Phase erzeugt viele Edits + Recherche im CEO-Kontext.
  Nach Abschluss der Produktidee (Konzeptpapier fertig) **State committen + `/clear`**, bevor
  der eigentliche Auftrag startet. Der Auftrag beginnt mit frischem Kontext, der nur das
  fertige Konzeptpapier + State liest.

### M4 — Subagent-Rückgaben hart begrenzen
- Jeder Subagent (Orchestrator wie Spezialist) gibt an den Aufrufer **max. Kurz-Summary +
  Handoff-Pfad** zurück, nie den vollen Arbeitsstand, keine Roh-Artefakte, keine Bilder.
- Regel in `.claude/process/orchestrierung.md` verankern.

### M5 — CEO/Orchestrator lesen nur Handoffs, nie Roh-Artefakte
- Design-Dumps, Screenshots, generierte Bilder, große JSON bleiben beim Spezialisten.
  Der Koordinator liest ausschließlich die schlanken Handoff-Dateien (~1k je).
- **Kontext-Deckel als Zielgröße:** CEO < 100k, Orchestrator < 100k pro Session-Segment.

### M6 — Orchestratoren auf Sonnet, Leads auf Opus  ✅ UMGESETZT (2026-08-15)
- **Alle Abteilungs-Orchestratoren** (`designsystem`, `marketing`, `socialmedia`, Developments
  `orchestrator`) laufen auf **Sonnet**; **alle Leads/Kern-Entscheider** (`design-lead`,
  `marketing-lead`, `content-lead`, Developments `architect`) bleiben auf **Opus**.
- **Kern-Erkenntnis:** Die Frontmatter (`model:`) waren bereits korrekt (Orchestrator=sonnet,
  Lead=opus), aber weil die Agent-Typen **nicht nativ** sind, greift das Frontmatter **nicht** —
  es zählt nur der `model`-Parameter beim Spawn. Der CEO hatte `designsystem` faktisch auf Opus
  gespawnt. Fix = bindende **Spawn-Regel**: CEO übergibt Orchestratoren explizit `model: "sonnet"`.
- Verankert in `.claude/CEO.md` §2 und `.claude/process/orchestrierung.md` §3.3.
- Realer Kosteneffekt: Orchestrator-$ ~60–80 % niedriger bei identischem Token-Volumen.

### M8 — Turn-Deckel: lange Spezialisten segmentieren  ★ neuer größter Hebel (~−65 % je Fall)
- **Regel in `.claude/process/orchestrierung.md` §7:** Zielgröße je Spezialisten-Spawn
  **≤ 40 Turns / ≤ 100k Kontext**. Größere Aufgaben werden **vor** dem Spawn an natürlichen
  Werk-Grenzen in Segmente geschnitten; pro Segment ein frischer Agent derselben Rolle, Zustand auf
  Platte im `abteilungsOrdner`, Rückgabe nur `## ERGEBNIS` + Pfade.
- **Selbst-Schnitt:** Der Spezialist hört am Segment-Ziel auf; ist die Aufgabe größer, sichert er
  den Zwischenstand und meldet `segment-ende, fortsetzung nötig` statt weiterzuarbeiten.
- **Grund:** Cache-Read wächst **quadratisch** mit der Turn-Zahl eines Spawns. `mockup-designer` als
  4×36 Turns (Ø ~60k) statt 144 Turns (Ø 174k): 25 Mio → ~8,6 Mio Cache-Read.

### M9 — Leads entscheiden kurz auf Opus, Ausführung auf Sonnet  ★ größter $-Hebel
- **Regel in `.claude/process/orchestrierung.md` §8:** Ein Opus-Spawn ist ein **Entscheidungs**-Spawn
  (Input lesen → Richtung wählen → Entscheidungs-Artefakt schreiben → sterben), **Zielgröße ≤ 25
  Turns**. Alles Herstellen danach ist ein **Sonnet**-Spawn, der das eingefrorene Artefakt read-only
  konsumiert.
- **Rückfrage-Test:** „Wahl zwischen Möglichkeiten" (→ Opus) vs. „Herstellen des Gewählten" (→ Sonnet).
- **Gate-Rückläufer:** neuer kurzer Opus-Pass auf dem Artefakt — kein Lead, der den Auftrag überlebt.
- M6 hatte die Modelle richtig zugeordnet, aber den teuren Pass nicht **begrenzt**. Das war die Lücke.

### M10 — Orchestrator entkernen  ★ größter Hebel (41,8 % der Kosten)
- Der Orchestrator liest **nur** Handoffs, State und Task-Dateien — **kein `Read` auf Code oder
  Werk-Artefakte, kein `Edit`/`Write` an Werkstücken.** Gemessen wurden 228 Reads und 149 eigene
  Schreib-Operationen — mehr Datei-Änderungen als `frontend` und `backend` zusammen.
- **Prüffrage bei jedem eigenen Tool-Call:** „Ändert das ein Werkstück oder disponiert es?"
  Nur Disponieren ist erlaubt. Verankert in `orchestrierung.md` §9.

### M11 — Breite Wellen statt Einzel-Delegation  ★ wirkt doppelt (Kosten **und** Zeit)
- **3–4 unabhängige Spezialisten pro Welle** statt der gemessenen Ø 1,5. Alle Spawns einer Welle
  in **einem** Zug, dann einmal warten.
- Senkt die 4h01 Orchestrator-Wartezeit **und** die Zahl der TTL-Cache-Resets (11,8 %), weil beide
  dieselbe Ursache haben: ein großer Kontext, der beim Warten verfällt.

### M12 — Kein `ToolSearch`, keine Skill-Loads in koordinierenden Kontexten
- Ein `ToolSearch` ändert den Tool-Block am Prompt-Anfang und entwertet den gesamten Cache dahinter:
  5 Resets, 615k Billed-Äq. Braucht der Orchestrator ein Spezialwerkzeug, **delegiert** er.
- Das ist M1 (schwere Skills nur in Subagenten), erweitert auf Orchestratoren und auf `ToolSearch`.

### M13 — Zustand deckeln, Historie ins Journal
- `project-state.json` bleibt **≤ ~2k Token**, geschlossene Schlüsselmenge, **keine**
  datumsgestempelten Ad-hoc-Schlüssel. Abgeschlossene Segmente wandern nach
  `state/journal/<segment>.md`.
- **Ergebnisprotokoll schreibt der Spezialist** (billiger, kurzlebiger Kontext), der Orchestrator
  nur die Statuszeile im State. Der Single-Writer auf den *Zustand* bleibt der Orchestrator.

### M14 — Read-Disziplin & Destillate  ★ (2026-08-23, ~9 % gemessen)
- **Befund:** `Read` erzeugt **47–70 %** des gesamten neuen Kontexts **jedes** Agenten. Von 231
  Read-Aufrufen über drei Sessions gingen **60 % auf mehrfach gelesene Dateien**;
  `DesignSystem/index.html` wurde **20×** à 22'803 Tokens geladen (**433k** davon überflüssig),
  über die Top-Dateien ~590k.
- **Grundgesetz für Reads:** eine gelesene Datei kostet **zweimal** — 1,25× beim Laden, danach
  0,1× in **jedem** Folge-Turn desselben Spawns. Ein 20k-Read in Turn 5 eines 60-Turn-Spawns
  kostet 25k sofort plus 135k Schleppe.
- **Read-Disziplin** (alle Rollen): `Grep -C` vor `Read`; `Read` mit `offset`/`limit`; spät lesen
  statt früh; nie ein Artefakt lesen, um eine Frage zu beantworten, die ein Destillat beantwortet.
- **Destillat-Cache:** der `librarian` (Haiku) verdichtet ein **eingefrorenes** Artefakt einmal
  nach `<abteilungsOrdner>/state/digest/<name>.md` (≤ 2k Token: Selektoren, Signaturen, Slots,
  Struktur, Pfade). Alle Folge-Spawns lesen das Destillat; der Orchestrator übergibt beim Spawnen
  den Destillat-Pfad, nicht den des Originals. **Nur für Eingefrorenes** — DOM-Contract,
  API-Vertrag, `design-decisions.md`, freigegebene Mockups, Token-Listen. Nicht für Code unter
  aktiver Bearbeitung.
- **Warum das der Sache nach ein Cache ist und „vom Cache lesen statt Datei" es nicht:**
  `cache_read` zu 0,1× **ist** bereits das Lesen aus dem Prompt-Cache. Eine billigere Stufe gibt
  es nicht — was das Modell benutzen soll, muss im Prompt stehen. Reduzierbar ist nur, **wieviel**
  hineinkommt. Genau das leistet das Destillat.
- Verankert in `.claude/process/orchestrierung.md` §10, `Development/.claude/agents/orchestrator.md`
  (M14), `librarian.md` (Destillat-Modus A) und den Spezialisten-Rollen `frontend`/`backend`/
  `database`/`tester`/`architect`.

### M7 — Kontroll-/Warn-Mechanik (Halbautomatik)
- **Statusline** oder **Stop-Hook** in `.claude/settings.json`, der Kontextgröße/Nachrichtenzahl
  anzeigt und bei Schwelle warnt (z. B. „⚠️ >80 Nachrichten / >150k Kontext — State-Commit + /clear").
- **PreCompact-Hook** als Sicherheitsnetz: sichert `firmen-state.json` + offene Handoffs, bevor
  die native Auto-Compaction (unkontrolliert nahe Kontextgrenze) zuschlägt.
- Regelmäßig `token-report.py` nach jedem Auftrag laufen lassen (Regression-Check).

---

## Session-Clearing — die Antwort auf „nach Zeit / nach Steps clearen?"

**Kurz: Ja, nach Prozess-Steps — manuell via `/clear`. BOLEX ist dafür bereits gebaut
(State + Handoffs auf Platte). Automatisches Zeit-/Step-Clear gibt es nativ nicht, aber man kann
warnen und absichern.**

### Warum das der wirksamste Struktur-Hebel ist
Cache-Read wächst mit der Länge einer *einzelnen* Session. `/clear` startet eine frische Session:
Cache-Read → 0, Auto-Load (CLAUDE.md + CEO.md + State ≈ 15k) wird einmal neu bezahlt. Statt einer
Kurve, die über 179 Nachrichten auf 500k klettert (⌀ 327k), bekommt man mehrere Sägezähne, die je
bei ~80k gipfeln (⌀ ~50k) → Cache-Read grob **−75 %**.

### Voraussetzung (erfüllt): verlustfreier Wiederanlauf
`/clear` ist nur verlustfrei, wenn der Zustand vollständig auf Platte liegt. BOLEX hat das:
`firmen-state.json` (aktiver Auftrag, Phase), `firmen-archiv.json`, `<Abteilung>/.claude/handoffs/`.
→ Nach `/clear` liest die neue Session: CEO.md + firmen-state.json + den aktiven Handoff und macht
nahtlos weiter.

### Das Protokoll (verbindlich in CEO.md verankern)
Ein **Phasen-Schnitt** am Ende jeder Prozess-Phase:
1. **State committen** — `firmen-state.json` auf den neuen Stand (aktuelle Phase, nächster Schritt).
2. **Handoff schreiben** — was ist fertig, was kommt als Nächstes, welche Dateien.
3. **`/clear`** (durch Benedikt).
4. **Frischer Start** — neue Session liest State + Handoff, setzt fort.

Natürliche Schnittpunkte im BOLEX-Prozess:
- Produktidee fertig → vor Auftragsstart
- Auftrag geroutet → vor Abteilungsarbeit
- Abteilung fertig → vor Abnahme/nächster Abteilung
- Nach jeder größeren Recherche-/Skill-lastigen Aktion

### Was nativ geht / nicht geht
- ✅ `/clear` — manuell, sofort, verlustfrei (dank State/Handoff).
- ✅ Auto-Compaction — passiert automatisch nahe Kontextgrenze, aber **spät & unkontrolliert**;
  nicht als Steuerinstrument gedacht. PreCompact-Hook kann vorher State sichern.
- ✅ Statusline / Stop-Hook — kann Nachrichtenzahl/Kontext anzeigen und zum Clearen **auffordern**.
- ❌ Kein nativer Trigger, der eine laufende Session nach N Minuten/Steps **selbsttätig** cleart
  (Clearen ist eine UI-Aktion). Die Halbautomatik „warnen → Benedikt drückt /clear" ist der Weg.

---

## Umsetzungsstand
- ✅ **M1, M2, M3** verankert in `.claude/CEO.md` (§9 + Einschübe §4).
- ✅ **M4, M5** verankert in `.claude/process/orchestrierung.md` (§6).
- ✅ **M6** Spawn-Regel in `CEO.md` §2 + `orchestrierung.md` §3.3 (Orchestrator=Sonnet, Lead=Opus).
- ✅ **M8, M9** (2026-08-20) verankert in `orchestrierung.md` §7/§8 (global bindend) + `CEO.md` §9,
  und konkretisiert in **allen vier** Orchestratoren — je mit der Segment-Grenze der Abteilung:
  `designsystem` (Screen-Gruppe / Token→Komponenten→Verdrahtung), Developments `orchestrator`
  (Task/User-Story), `marketing` (Slot-Gruppe/Copy-Artefakt), `socialmedia` (Kanal/Post-Bündel).
- ✅ **M10, M11, M12** (2026-08-22) verankert in `orchestrierung.md` §9 und konkretisiert in
  `Development/.claude/agents/orchestrator.md`.
- ✅ **M13** (2026-08-22) verankert in `Development/.claude/state/project-state.schema.md`
  (geschlossene Schlüsselmenge, ~2k-Deckel, `state/journal/`) und in den Spezialisten-Rollen.
- ✅ **Messwerkzeug repariert** (2026-08-22): `token-report.mjs` dedupliziert nach `message.id`,
  zeigt Ø-/Max-Kontext und Turns je Einheit, markiert Deckel-Verstöße mit ⚠ und listet
  Cache-Reset-Ereignisse mit Pausendauer. Die `.py` bleibt als Referenz — **sie hat den Zählfehler
  noch** und darf nicht mehr zum Messen benutzt werden.
- ✅ **M8 präzisiert** (2026-08-23): Segmentgrenze ist der **Dateisatz**, nicht die Task —
  `orchestrierung.md` §7 (Schnitt-Test) + `Development/.claude/agents/orchestrator.md` (M8).
  Ergänzt um die gemessene Optimums-Spanne (20–40 Turns, breites Tal).
- ✅ **M10 verschärft** (2026-08-23): Destillat + Spawn als sanktionierter Ersatz für den
  verbotenen Read, mit der Nachmessung (70 % des Orchestrator-Kontexts aus `Read`) direkt in
  `orchestrierung.md` §9 und in der Rollendatei.
- ✅ **M14** (2026-08-23) verankert in `orchestrierung.md` §10, `orchestrator.md`, `librarian.md`
  (Modus A/B) und fünf Spezialisten-Rollen.
- ⬜ **M7** Statusline/PreCompact-Hook offen (braucht Benedikts Freigabe für Hook-Ausführung).
  **Warnschwelle:** nicht die CEO-Nachrichtenzahl, sondern **Turns und Ø-Kontext pro Subagent** —
  beides gibt der Report jetzt direkt aus.

---

## Nachmessung ORDER-007-DS (3 Sessions, 19./20.08.2026)

Gemessen mit `token-report.mjs --last 3`: `0796ec98` (6,39 Mio) + `acc5bca0` (5,44 Mio) +
`fbd4a176` (4,36 Mio) = **16,19 Mio Billed-Äq.** über die drei Gate-Phasen.

**M1/M2/M3 wirken — der CEO ist saniert.** 962k über alle drei Sessions = **5,9 %** des Verbrauchs,
Ø-Kontext 58k / 54k / 61k (Deckel < 100k eingehalten). Kein einziger Skill-Load-Leak wie in
ORDER-006. **M6 wirkt:** der `designsystem`-Orchestrator lief durchgehend auf Sonnet, Ø 56–76k,
flache Kurve; die Haiku-Scouts (`design-scout` Ø 39k, `librarian` Ø 27k) sind so billig wie geplant.

**Befund: die Kosten sind eine Ebene tiefer gewandert.** Drei Spezialisten = **63,7 %** von allem:

| Agent | Modell | Turns | Ø-Kontext | Kurve | Billed-Äq. |
|---|---|--:|--:|---|--:|
| `design-lead` | **opus** | 208 | 172k | 27k → 281k | 4,54 Mio |
| `mockup-designer` | sonnet | 144 | 174k | 20k → 240k | 3,96 Mio |
| `system-builder` | sonnet | 72 | 143k | 11k → ~200k | 1,81 Mio |

Das ist exakt die Kurve, die der Plan oben für die alte CEO-Session beschreibt — monoton steigend,
nie zurückgesetzt. **Das Grundgesetz gilt unverändert für Subagenten, aber `/clear` reicht nicht in
einen Subagenten hinein.** Ein Agent mit 208 Turns bezahlt dieselbe Fläche wie eine
208-Nachrichten-Hauptsession. Daraus folgen **M8** (Segmentierung) und **M9** (kurzer Opus-Pass).

Nebenbefund: `documentation` (Haiku, 34 Turns) hat 404k Cache-Create bei 1,88 Mio Cache-Read — es
zieht viel neues Material für relativ wenig Arbeit. 718k für einen Doku-Lauf ist für Haiku
auffällig hoch; beim nächsten Auftrag beobachten, ob M5 (nur Handoffs lesen) dort greift.

## Nachmessung ORDER-008-DEV (9 Sessions, 20./21.08.2026) — erste korrigierte Messung

Gemessen mit dem reparierten `token-report.mjs` (Dedup nach `message.id`). **Gesamt-Auftrag:
28,66 Mio Billed-Äq., 1'623 Turns, 66 Einheiten, 14h41 Wanduhr.** Zum Vergleich: dasselbe
Werkzeug meldete vor dem Fix 69,3 Mio und 3'825 Turns.

| Kostenart | billed | Anteil |
|---|--:|--:|
| Cache-Create (×1,25) | 11,76 Mio | **41 %** |
| Cache-Read (×0,1) | 15,32 Mio | 54 % |
| Output | 1,58 Mio | 5,5 % |

**Befund 1 — der Orchestrator ist der teuerste Arbeiter, nicht der Koordinator.**

| Rolle | Spawns | Turns | Delegationen | eigene Schreib-Ops | Reads | Billed-Äq. | Anteil |
|---|--:|--:|--:|--:|--:|--:|--:|
| **orchestrator** | 11 | 431 | 49 | **149** | **228** | 11,51 Mio | **41,8 %** |
| frontend | 12 | 324 | 0 | 68 | 187 | 4,65 Mio | 16,9 % |
| backend | 9 | 230 | 0 | 67 | 130 | 2,95 Mio | 10,7 % |
| MAIN (CEO) | 9 | 180 | 10 | 56 | 35 | 2,65 Mio | 9,6 % |
| tester | 9 | 175 | 0 | 31 | 77 | 2,06 Mio | 7,5 % |

8,8 eigene Turns je Delegation; Ø-Kontext 117k–159k, Spitze 243k. **M1/M2/M3/M6 wirken weiter**
(CEO nur 9,6 %, Ø-Kontext 73k–103k, kein Skill-Leak) — die Kosten sind nach ORDER-007 **noch eine
Ebene gewandert: vom Spezialisten zum Orchestrator.** M8/M9 wurden von keinem Orchestrator auf
sich selbst angewandt: **29 von 66 Einheiten reißen den Deckel und tragen 80 % der Kosten.**

**Befund 2 — Cache-Resets: 11,8 % in 25 Momenten.** 25× wird der volle Kontext neu erzeugt
(`cache_read` bricht auf 0–21k ein, `cache_create` springt auf 60k–192k) = 3,37 Mio billed,
davon **23× beim Orchestrator**. Ursachen: **17× Pause > 5 min** (Cache-TTL läuft ab, während der
Orchestrator auf einen Spezialisten wartet), **5× nach `ToolSearch`** (ändert den Prompt-Anfang
und entwertet alles dahinter). Wartezeit und Token-Verbrauch sind hier physisch dasselbe.

**Befund 3 — die Firma arbeitet fast seriell.** 49 Delegationen in 32 Wellen = **Ø 1,5
Spezialisten gleichzeitig**, max. 3. Die Orchestratoren verbringen **65 % ihrer Laufzeit (4h01)
mit Warten** — mit offenem 150k-Kontext, der genau dabei verfällt. Die Spezialisten selbst sind
schnell (Ø 6,6 min je Delegation).

**Befund 4 — Fortschritt ist eine Folge des Verbrauchs.** Von 14h41 Wanduhr sind nur ~4,5 h echte
Arbeit; **7h49 (53 %) sind Stillstand wegen erschöpftem Token-Budget** (Transkript-Belege: „ich
habe wieder tokens", „97 limit. bitte abschliessen vor dem limit hit"; vier der fünf letzten
Commits heißen sinngemäß *limit hit*). Echte Produktentscheidungen von Benedikt: ~1h28.

**Befund 5 — Zustandsführung.** `project-state.json` wuchs auf 105 KB / 45 Top-Level-Schlüssel,
davon ~25 datumsgestempelte Ereignis-Einträge; der echte Zustand sind ~200 Token. Ein Read kostete
dadurch am Ende 8–12k statt 0,8–2k Token (30 Reads = 133k). **Kein Spezialist hat je eine
State-Datei angefasst** — Single-Writer war nie das Problem, unbegrenztes Wachstum schon. 104 der
431 Orchestrator-Turns (24 %) enthalten einen State-Schreibzugriff bei Ø 134k Kontext ≈ 1,39 Mio
billed für Buchführung.

→ Daraus folgen **M10–M13** (unten) und die Schema-Härtung in
`Development/.claude/state/project-state.schema.md`.

## Erwartete Wirkung (grobe Schätzung, ORDER-006)
- M1 allein: −4 Mio (Hauptsession −44 %).
- M2/Clearing: Cache-Read −~75 % über die verbleibende Session.
- Zusammen realistisch: **Hauptsession von 9,35 Mio auf ~2–3 Mio**, Gesamt-Auftrag von 18,5 Mio
  Richtung ~7–9 Mio — bei gleichem Ergebnis.

---

## Nachmessung ORDER-008/009 (3 Sessions, 23.08.2026)

`token-report.mjs --last 3` (ohne die laufende Session): **9,59 Mio Billed-Äq., 528 Turns,
17 Einheiten.**

| Session | Inhalt | Turns | Billed-Äq. |
|---|---|--:|--:|
| `57ca3f07` 06:06–07:07 | ORDER-008 Phase 4 (frontend ×2, tester, orchestrator ×2) | 289 | 5'197'342 |
| `15bbd22b` 11:16–14:19 | ORDER-009 Design (mockup-designer ×4, designsystem, documentation) | 175 | 3'128'077 |
| `6664328d` 14:21–14:48 | ORDER-009 Gate 2 Architektur (pm, architect) | 64 | 1'264'714 |

**Befund 1 — die Kosten sind eine Funktion von Turns × Ø-Kontext, sonst nichts.** Die Kosten je
Turn sind über alle drei Sessions praktisch konstant (17'900 / 17'875 / 19'761). Cache-Read ist
in der teuersten Session **66 %** der Rechnung, Output **5,5 %**. Beim `tester` (83 Turns,
Ø 141k) sind **1,15 Mio von 1,48 Mio** reines Wieder-Lesen der eigenen bisherigen Konversation.

**Befund 2 — der Spawn-Sockel liegt bei ~30k, und er ist kalt doppelt so teuer.** Turn 1 jedes
Spawns startet mit 27–33k Kontext, bevor gearbeitet wird; davon sind ~21'400 Claude-Code-System-
Prompt + Tool-Schemas (rollenunabhängig), nur ~9–11k sind CLAUDE.md + Rollendatei + Task. Der
**erste** Sonnet-Spawn einer Session zahlt diesen Prefix voll (`cc` 31'524, Turn-1 billed 39'577),
jeder folgende bekommt ihn zu 0,1× (16'082) — **gleicher Inhalt, 2,5× Preis**. Der Cache ist pro
Modell getrennt: der Opus-`architect` zahlte 27'187 kalt, obwohl 6 min zuvor ein Sonnet lief.
*Korrektur zur Auto-Load-Spalte des Reports:* deren Unterschiede sind Cache-Treffer vs. -Fehler,
**nicht** Rollendatei-Größe (`orchestrator.md` = 2'117 Tokens, `frontend.md` = 580).

**Befund 3 — die Turn-Kurve, Grundlage der M8-Präzisierung.** `tester`, Kosten je Turn:
1–10 = 13'378 · 21–30 = 12'013 · 41–50 = 16'027 · 61–70 = 21'173 · 81–83 = **27'374**. Turn 82
kostet das Doppelte von Turn 5. Schnitt bei 40 hätte ~295k (−21 %) gespart; feiner als ~20 Turns
bringt nichts, weil jedes Segment den Sockel neu zahlt. **13 von 14 Einheiten rissen den Deckel.**

**Befund 4 — `Read` ist der Treiber, überall.** Anteil am neuen Kontext: `tester` 56 %,
`frontend` 47 %, **`orchestrator` 70 %** (120'139 Tokens — direkter M10-Verstoß, 150k billed plus
Schleppe über 42 Turns; der Orchestrator war mit 1'084'666 die teuerste Einheit seiner Session).
60 % aller Reads gingen auf mehrfach gelesene Dateien → **M14**.

**Befund 5 — Cache-Resets: 6 Ereignisse, 697k billed.** ⚠ **Die Diagnose des Reports ist hier
vermutlich falsch.** Er unterstellt „Pause > 5 min = TTL abgelaufen"; die Sessions laufen aber mit
**einstündiger** Cache-TTL. Damit sind die Resets nach 1,5 / 9,3 / 14,1 / 25,7 min (zusammen
**479k**) keine Wartezeit-Verfälle, sondern **geänderte Prompt-Anfänge** — ToolSearch/Skill-Load,
also **M12**, nicht M11. Nur die beiden Fälle nach 149/153 min sind echte TTL-Verfälle.
→ **Offen:** Heuristik in `token-report.mjs` (`cacheResets`) auf die 1h-TTL korrigieren, sonst
zeigt der Report weiter auf die falsche Ursache.

**Was daraus umgesetzt wurde (2026-08-23):** M8-Präzisierung (Dateisatz statt Task),
M10-Verschärfung (Destillat/Spawn statt Read), M14 (Read-Disziplin + Destillat-Cache).
Grobe Erwartung für die drei Maßnahmen zusammen: **ein Viertel bis ein Drittel** — Schätzung mit
Überlappungen, keine Zusage. Nächste Messung nach dem ersten Auftrag unter den neuen Regeln.
