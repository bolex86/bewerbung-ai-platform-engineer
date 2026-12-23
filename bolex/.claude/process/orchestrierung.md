# Globale Regel: Orchestrierung & Inline-Verbot

Verbindlich für **alle** Ebenen mit Delegations-Verantwortung: den **CEO** (Root) und **jeden
Abteilungs-Orchestrator** (`development`, `designsystem`, `marketing`, …).

## 1. Das eiserne Gesetz: Wer routet, arbeitet nicht selbst

Ein Orchestrator (und der CEO) **entwirft nichts, codet nichts, textet nichts, prüft nichts
fachlich selbst.** Seine gesamte Aufgabe ist *wer als Nächstes, mit welchem Auftrag*. Die
Facharbeit gehört **immer** einem gespawnten Spezialisten (bzw. auf Firmenebene einer Abteilung).

Wenn du merkst, dass du selbst inhaltlich arbeiten willst — **stopp**. Das ist ein Fehler, kein
Fallback.

## 2. Agenten-Typen sind NICHT nativ registriert — das ändert daran nichts

**Betriebstatsache (Claude Code):** Die Dateien unter `<Abteilung>/.claude/agents/*.md` (Orchestrator
wie `designsystem`; Spezialisten wie `mockup-designer`, `token-engineer`, `component-builder`,
`architect`, `frontend`, `copywriter`, …) sind **KEINE** nativ spawnbaren `subagent_type`. Nativ
verfügbar sind nur generische Typen (`general-purpose`, `Explore`, `Plan`, `claude`, …).

**Das ist KEINE Lizenz, die Arbeit selbst zu machen.** „Typ nicht nativ" bedeutet **nicht** „inline
ausführen". Es bedeutet nur: du spawnst über ein **Vehikel**.

## 3. Der korrekte Weg: general-purpose als Vehikel + `.md` als Rolle

So spawnst du einen Spezialisten (oder der CEO einen Orchestrator):

1. `Agent`-Tool mit **`subagent_type: "general-purpose"`** (dem nativen Vehikel).
2. Im Prompt: weise den Subagenten an, **`<Abteilung>/.claude/agents/<name>.md` von der Platte zu
   lesen und sich strikt als dieser Agent zu verhalten** — plus den konkreten Task, die nötigen
   Dateien und den injizierten `abteilungsOrdner` (kleiner Kontext, keine fremden Bereiche).
3. `model`-Parameter nach der Modellstrategie der Abteilung setzen (Opus/Sonnet/Haiku).
   **Frontmatter greift nicht automatisch:** Weil der Typ nicht nativ ist (die `.md` wird nur als
   Rolle gelesen), wird das `model:`-Frontmatter der Agent-Datei **ignoriert** — es zählt allein der
   `model`-Parameter, den **du** im `Agent`-Aufruf übergibst. Setzt du keinen, läuft der Subagent auf
   dem Session-Default (Opus) und kostet ein Vielfaches. Feste Zuordnung: **Orchestratoren = Sonnet**
   (Koordination/Ausführung); **Leads / fachliche Kern-Entscheider = Opus** (`design-lead`,
   `marketing-lead`, `content-lead`, Developments `architect`); **Scouts/Prüfung/Verdichten = Haiku**;
   sonstige Ausführung = Sonnet. Faustregel: Kern-Entscheidung → Opus, Ausführung → Sonnet,
   Recherche/Verdichten → Haiku; im Zweifel eine Stufe tiefer, nie eine höher.
   **Ein Opus-Spawn ist ein *Entscheidungs*-Spawn, kein Arbeits-Spawn** — siehe §8 (M9).
4. Auf das strukturierte `## ERGEBNIS` warten, dann als **einziger Schreiber** den State fortschreiben.

Damit bleibt die Trennung erhalten: eigener Kontext, eine Verantwortung, prüfbares Ergebnis. Genau
das geht bei Inline-Ausführung verloren (zwei Rollen in einem Kontext, keine Isolation, keine echte
Verifikation).

## 4. Wenn das Vehikel nicht spawnbar ist → eskalieren, nicht selbst machen

Lässt sich der Subagent real nicht starten (Umgebung erlaubt kein Spawnen), ist das eine
**Eskalation an Benedikt** — kein Freibrief zur Selbst-Ausführung. Der Auftrag hält an, statt die
Architektur (Single-Responsibility, Kontext-Isolation, Verifikation) still zu unterlaufen.

## 5. Geltung auf beiden Ebenen

- **CEO → Orchestrator:** Der CEO spawnt den Abteilungs-Orchestrator nach demselben Muster
  (`general-purpose` + „lies `<Abteilung>/.claude/agents/<orchestrator>.md` und handle als dieser
  Orchestrator"). Der CEO-Delegations-Prompt sagt **nie** „führe inline aus".
- **Orchestrator → Spezialist:** identisch, eine Ebene tiefer. Maximal zwei lebende
  Orchestrierungs-Ebenen pro Auftrag (CEO → eine zweistufig arbeitende Abteilung).

## 6. Kontext-Disziplin: schlanke Rückgaben, nur Handoffs lesen

Cache-Read wächst mit jeder Nachricht, die du im Kontext trägst. Ein Orchestrator, der volle
Arbeitsstände seiner Spezialisten oder Roh-Artefakte in seinen Kontext zieht, zahlt sie bei jeder
Folge-Nachricht erneut. Zwei bindende Regeln (gelten für CEO **und** jeden Orchestrator):

**(M4) Rückgaben schlank halten.** Wenn du einen Spezialisten spawnst, verlangst du im Prompt eine
**kurze, strukturierte `## ERGEBNIS`-Rückgabe: Status + Kernentscheidungen (wenige Zeilen) + Pfade
zu den erzeugten Dateien/zum Handoff** — **nie** den vollen Arbeitsstand, **nie** Roh-Artefakte
(Code-Dumps, ganze Design-Dateien, JSON-Blobs) und **nie** generierte Bilder/Screenshots im
Rückgabetext. Gibst du selbst nach oben zurück (Orchestrator → CEO, CEO → Benedikt-Sicht), gilt
dasselbe: Zusammenfassung + Pfade, nicht der Inhalt.

**(M5) Nur Handoffs & State lesen, nie Roh-Artefakte.** Als koordinierende Ebene liest du zur
Fortschrittskontrolle die **schlanken Handoff-/State-Dateien** (~1k je), nicht die dicken Werk-
Artefakte deiner Spezialisten. Screenshots, generierte Bilder, große Dumps bleiben beim Spezialisten
in seinem `abteilungsOrdner` — willst du etwas davon beurteilen lassen, delegierst du die Beurteilung
an einen Spezialisten, statt das Artefakt selbst in deinen Kontext zu laden. **Kontext-Deckel als
Zielgröße: < 100k pro Session-Segment.** Reißt du ihn, ist das ein Signal, dass du Facharbeit oder
Recherche an dich gezogen hast (§1) — oder dass ein Phasen-Schnitt/`/clear` fällig ist (CEO: `CEO.md`
§9; Orchestratoren geben ihren Zwischenstand per Handoff ab und lassen sich bei Bedarf frisch
wieder-spawnen).

## 7. (M8) Turn-Deckel: lange Spawns werden segmentiert, nicht am Stück gefahren

**Der Deckel gilt für Spezialisten *und für dich selbst.*** Ein Orchestrator mit 64 Turns und
184k Kontext ist derselbe Fehler wie ein Spezialist mit 144 Turns — nur teurer, weil sein Kontext
den größten Auto-Load trägt. Gemessen (ORDER-008): **29 von 66 Einheiten rissen den Deckel und
trugen 80 % der Kosten.** Reißt du ihn selbst, schreibst du dein Phasen-Handoff, gibst
`segment-ende, fortsetzung nötig` an den CEO zurück und lässt dich frisch wieder-spawnen —
genau wie du es von deinen Spezialisten verlangst.

**`/clear` reicht nicht in einen Subagenten hinein.** Ein Spezialist, den du einmal spawnst und
100+ Turns durcharbeiten lässt, baut in seinem eigenen Kontext exakt dieselbe Kurve auf, die der
CEO durch den Phasen-Schnitt (§9 in `CEO.md`) gerade vermeidet — nur unsichtbar, weil sie nicht in
deinem Kontext auftaucht. Gemessen (ORDER-007, drei Sessions):

| Spezialist | Turns | Ø-Kontext | Kontext-Verlauf | Cache-Read |
|---|--:|--:|---|--:|
| `design-lead` | 208 | 172k | 27k → **281k** | 35,9 Mio |
| `mockup-designer` | 144 | 174k | 20k → **240k** | 25,0 Mio |
| `system-builder` | 72 | 143k | 11k → ~200k | 10,3 Mio |
| *(gesunder Vergleich)* `designsystem` | 40–61 | 56–76k | flach | 2,9–4,6 Mio |

Diese drei Spawns allein waren **64 %** des Verbrauchs der drei Sessions. Der CEO-Anteil lag bei
5,9 % — die Kosten sind nicht weg, sie sind **eine Ebene tiefer gewandert**.

**Die Regel.** Bevor du einen Spezialisten spawnst, schätzt du seinen Umfang. Zielgröße pro Spawn:
**≤ 40 Turns bzw. ≤ 100k Kontext** (derselbe Deckel wie für dich selbst, §6). Ist die Aufgabe
größer, **zerlegst du sie vor dem Spawn in Segmente** und spawnst pro Segment **einen frischen
Agenten** derselben Rolle:

1. **Segmentieren nach Dateisatz** — nicht nach Turn-Zählung und **nicht nach Task-Zählung**.
   Die Grenze ist die Menge der Dateien, die das Segment offen halten muss. Beim
   `mockup-designer`: je Seite / Screen-Gruppe. Beim `system-builder`: Tokens → Komponenten-Block →
   Verdrahtung. Beim Bau allgemein: eine abgeschlossene, für sich prüfbare Liefereinheit **auf
   einem Dateisatz**.

   **Der Schnitt-Test vor jedem Spawn:** *„Arbeiten diese Aufgaben auf denselben Dateien?"*
   - **Ja → in einen Spawn bündeln**, auch wenn es fünf Tasks sind. Die zweite Aufgabe findet
     ihren Kontext bereits geladen vor und zahlt ihn nur noch zu 0,1×. Zwei Tasks an derselben
     Komponente getrennt zu spawnen heißt: Sockel doppelt zahlen und dieselben Dateien ein
     zweites Mal zu 1,25× laden.
   - **Nein → trennen**, auch wenn es nur zwei Tasks sind und das Segment erst 15 Turns hat.
     Sonst liegen beide Dateisätze für den **Rest** des Spawns im Kontext, und jeder weitere
     Turn bezahlt beide.

   Gemessen (2026-08-23, ORDER-008/009): `Read` erzeugt **47–70 %** des gesamten neuen Kontexts
   jedes Agenten — der Dateisatz *ist* die Kostenkurve, die Task-Zahl ist es nicht.
2. **Jedes Segment bekommt einen schmalen Auftrag** — sein Ziel, die Dateien die es braucht, den
   `abteilungsOrdner`, und **den Pfad zum Artefakt des Vorgängers** (read-only). Nicht „bau alle
   Mocks", sondern „bau Screen X gemäß `richtung.md`, konsumiere `tokens.json`".
3. **Der Zustand liegt auf Platte, nicht im Agenten** — das Segment schreibt sein Werk + seinen
   Zwischenstand in den `abteilungsOrdner` und gibt nur `## ERGEBNIS` (Status + Pfade) zurück
   (§6/M4). Genau das macht den Schnitt verlustfrei, wie State + Handoff ihn für den CEO
   verlustfrei machen.
4. **Selbst-Schnitt als Notbremse:** Gib jedem Spezialisten mit, dass er bei Erreichen seines
   Segment-Ziels **aufhört** — und wenn er merkt, dass die Aufgabe größer ist als sein Segment,
   **nicht weiterarbeitet**, sondern sein Zwischenergebnis sichert und mit Status
   `segment-ende, fortsetzung nötig` + Pfad zurückkommt. Du spawnst dann das Folgesegment.

**Warum das so viel bringt:** Cache-Read ist die Fläche unter der Kontextkurve — sie wächst
**quadratisch** mit der Turn-Zahl eines Spawns, nicht linear. `mockup-designer` als 4 Segmente à
36 Turns (Ø ~60k) statt 144 Turns am Stück (Ø 174k): **25 Mio → ~8,6 Mio Cache-Read, ≈ −65 %** bei
identischem Werk. Der Preis sind 3 zusätzliche Auto-Loads à ~10k — vernachlässigbar.

**Wie fein? Zwischen 20 und 40 Turns, nicht feiner.** Gemessene Turn-Kosten des damaligen
`tester`-Spawns (83 Turns, ORDER-008; die Rolle ist seit 2026-08-24 gestrichen, die Messung gilt
unverändert für jeden langen Spezialisten-Spawn): Turns 1–10 kosteten **13'378** je Turn, Turns 81–83 **27'374** — dieselbe
Art Arbeit zum doppelten Preis, weil der Kontext von 33k auf 229k gewachsen war. Ein Schnitt bei
40 hätte diesen Spawn um **~295k (−21 %)** entlastet. Vier Segmente à 21 Turns bringen dagegen
**nichts** mehr gegenüber zwei à 40: jedes Segment zahlt den Spawn-Sockel (~30k Kontext, bevor es
arbeitet) und muss sich neu einlesen. Das Optimum ist ein **breites Tal** — irgendwo zwischen 20
und 40 zu schneiden ist gleich gut, gar nicht zu schneiden ist teuer.

**Nicht segmentieren**, wenn die Arbeit echt untrennbar ist (eine einzige Entscheidung, ein
einzelnes Artefakt, das nur als Ganzes Sinn ergibt). Dann ist der Deckel eine **Warnung**, kein
Verbot: prüfe stattdessen, ob der Agent Roh-Artefakte in seinen Kontext zieht, die er per Pfad
referenzieren könnte.

## 8. (M9) Leads entscheiden kurz auf Opus — die Ausführung baut auf Sonnet

M6 hat die Modelle richtig zugeordnet (Orchestrator = Sonnet, Lead = Opus), aber der teure Pass ist
seitdem nicht **begrenzt**. Gemessen: `design-lead` lief **208 Turns auf Opus** und wuchs dabei von
27k auf 281k Kontext. Der weitaus größte Teil davon war **Ausführung** (Varianten ausarbeiten,
Dateien schreiben), nicht Entscheidung — auf dem teuersten Modell, mit der längsten Kurve. Dieser
eine Spawn dominiert die reale Rechnung der drei Sessions deutlicher, als die Token-Zahl vermuten
lässt (Opus ≈ 5× Sonnet bei gleichem Volumen).

**Die Regel — der Opus-Pass ist ein Entscheidungs-Spawn:**

- Ein Lead (`design-lead`, `marketing-lead`, `content-lead`, Developments `architect`) wird gespawnt,
  um **zu entscheiden und die Entscheidung festzuschreiben**: Input lesen (Brief, Scout-Material,
  Produktidee), Richtung wählen, Begründung + Vertrag in **ein** Artefakt schreiben
  (`richtung.md` / `messaging-decisions.md` / Architektur-Entscheid), `## ERGEBNIS` zurückgeben.
  **Zielgröße: ≤ 25 Turns.** Danach ist er fertig und stirbt.
- **Alles danach ist Ausführung und läuft auf Sonnet** — als eigener Spawn, der das eingefrorene
  Entscheidungs-Artefakt **read-only** konsumiert und es nie neu verhandelt. Ausarbeiten, Varianten
  bauen, Dateien schreiben, Korrekturschleifen: Sonnet.
- **Rückfrage-Test vor jedem Opus-Spawn:** „Ist das eine *Wahl zwischen Möglichkeiten* oder das
  *Herstellen des Gewählten*?" Nur Ersteres ist Opus. Merkst du beim Zuschneiden, dass der Auftrag
  überwiegend Herstellen ist, ist es ein Sonnet-Auftrag mit einem kurzen Opus-Vorlauf.
- **Reißt ein Lead die 25 Turns**, ist das dasselbe Signal wie §1 (Router arbeitet selbst): er macht
  Facharbeit statt zu entscheiden. Behandlung nach §7 — Segment schneiden, Rest als Sonnet-Spawn.

Gate-Rückläufer ändern daran nichts: kommt aus einem Gate eine Korrektur, die die **Richtung** neu
entscheidet, spawnst du einen **neuen, kurzen** Opus-Pass auf dem Entscheidungs-Artefakt — du hältst
keinen Lead über den ganzen Auftrag am Leben.

## 9. (M10–M12) Befund ORDER-008: der Orchestrator war der teuerste Arbeiter

Nachmessung ORDER-008-DEV (korrigierte Zahlen, s. `token-optimierung-plan.md`): die
Orchestratoren trugen **41,8 %** des gesamten Auftrags — mehr als `frontend` und `backend`
zusammen. Nicht durch Delegieren: **228 eigene `Read`s, 149 eigene Schreib-Operationen, 8,8 eigene
Turns je Delegation.** §1 und §6 standen damals schon in dieser Datei. Sie werden hier operativ
gemacht, damit sie prüfbar sind statt nur gut gemeint.

**(M10) Du disponierst, du fasst kein Werkstück an.** Erlaubt sind `Read` auf **Handoffs, State,
Task-/Entscheidungs-Dateien, Destillate (§10) und Verifikations-Logs** und `Write`/`Edit` auf
**State und Handoffs**. Verboten sind `Read` auf Produktcode und Werk-Artefakte sowie jedes
`Edit`/`Write` an einem Werkstück — auch „nur kurz eine Zeile korrigieren", auch wenn es schneller
wäre als ein Spawn.
**Prüffrage vor jedem eigenen Tool-Call:** *„Ändert das ein Werkstück oder disponiert es?"*
Nur das Zweite ist deine Arbeit. Willst du etwas am Werk beurteilen oder ändern → Spezialist.

> **Nachmessung 2026-08-23 — die Regel wird nicht befolgt.** In ORDER-009 stammten **70 % des
> gesamten neuen Kontexts** des Orchestrators aus `Read`: 120'139 Tokens, 150k Billed-Äq. direkt,
> plus 0,1× in jedem seiner 42 Folge-Turns. Er war mit 1'084'666 die teuerste Einheit seiner
> Session — teurer als jeder Spezialist, der tatsächlich gebaut hat.
>
> **Warum M10 gerissen wird und was stattdessen zu tun ist.** Der Orchestrator liest ein Artefakt
> nicht aus Langeweile, sondern weil er etwas **wissen** muss, um zu disponieren: Ist der Screen
> fertig? Welche Selektoren gibt es? Passt der Vertrag noch? Das ist ein legitimes Bedürfnis mit
> einem illegitimen Werkzeug. Der sanktionierte Weg ist **das Destillat (§10)** — und wo keines
> existiert, ein **Spawn**, der die Frage beantwortet und stirbt. Wenn du dich dabei ertappst,
> eine Ausnahme zu formulieren („nur diese eine Datei, nur kurz"), ist genau das der Moment für
> eine Delegation.

**(M11) Delegiere in Wellen, nicht einzeln.** Gemessen wurden 49 Delegationen in 32 Wellen =
**Ø 1,5 gleichzeitig**; die Orchestratoren verbrachten dabei **65 % ihrer Laufzeit mit Warten**.
Bündle alles, was voneinander unabhängig ist, zu einer Welle von **3–4 Spezialisten**, spawne sie
in **einem** Zug und warte **einmal**. Das ist keine reine Tempofrage: Während du wartest, läuft
der Cache-TTL deines Kontexts ab, und beim Zurückkommen wird dein **gesamter** Kontext zu 1,25×
neu erzeugt (ORDER-008: 25 solcher Resets = **11,8 %** des Auftrags, 23 davon bei Orchestratoren).
Weniger Wartefenster × kleinerer Kontext = beide Faktoren dieses Postens sinken.

**(M12) Kein `ToolSearch`, keine Skill-Loads in deinem Kontext.** Beides ändert den Prompt-Anfang
und entwertet den Cache dahinter komplett — gemessen: 5 Resets, 615k Billed-Äq. für ein paar
Tool-Schemas. Brauchst du ein Spezialwerkzeug oder Referenzwissen, **delegierst du an einen
Spezialisten**, der es in seinem eigenen, kurzlebigen Kontext lädt (das ist M1, eine Ebene tiefer).

**(M13) Zustand deckeln.** Du bleibst der einzige Schreiber des **Zustands**, aber der Zustand ist
kein Logbuch: geschlossene Schlüsselmenge, keine datumsgestempelten Ad-hoc-Schlüssel, Zielgröße
**≤ ~2k Token**. Das **Ergebnisprotokoll** eines Segments schreibt der **Spezialist** in sein
`state/journal/<segment>.md` — du trägst nur Status und Pfad nach. Abteilungs-Schema:
`<Abteilung>/.claude/state/project-state.schema.md`.

## 10. (M14) Read-Disziplin & Destillate: eingefrorene Artefakte werden einmal verdichtet

**Befund (2026-08-23, drei Sessions, 9,59 Mio Billed-Äq.):** `Read` erzeugt **47–70 %** des
gesamten neuen Kontexts — bei jedem Agenten, in jeder Rolle. Von 231 Read-Aufrufen gingen **60 %
auf Dateien, die mehrfach gelesen wurden.** `DesignSystem/index.html` wurde **20×** geladen, à
22'803 Tokens: 19 überflüssige Ladungen = **433k Tokens**. Über die Top-Dateien rund **590k**.

**Das Grundgesetz für Reads.** Eine gelesene Datei kostet **zweimal**: einmal beim Laden zu
**1,25×**, und danach zu **0,1× in jedem Folge-Turn desselben Spawns**. Ein 20k-Read in Turn 5
eines 60-Turn-Spawns kostet 25k sofort plus 55 × 2k = **135k Schleppkosten**. Es gibt keine
billigere Stufe: was das Modell benutzen soll, muss im Prompt stehen und bei jedem Turn erneut
hindurch. Der „Cache" ist bereits der Rabatt, nicht die Lösung.

### 10.1 Read-Disziplin (gilt für jede Rolle, Orchestrator wie Spezialist)

1. **`Grep` vor `Read`.** Suchst du eine Stelle, nimm `Grep` mit Kontext (`-C`). Grep liefert
   20 Zeilen, `Read` 800.
2. **`Read` mit `offset`/`limit`**, sobald du weißt, wo du hinwillst. Ganze Dateien liest du nur,
   wenn du sie ganz brauchst.
3. **Spät lesen schlägt früh lesen.** Was du erst am Ende brauchst, lädst du erst am Ende — dann
   trägt es weniger Folge-Turns.
4. **Nie ein Artefakt lesen, um eine Frage zu beantworten, die ein Destillat beantwortet.**

### 10.2 Destillate: der Cache, den man wirklich bauen kann

Ein **eingefrorenes** Artefakt wird **einmal** von einem Haiku-Agenten (`librarian`) verdichtet
und danach von allen gelesen:

- **Ort:** `<abteilungsOrdner>/state/digest/<name>.md`
- **Inhalt:** genau das, was Folge-Agenten zum Disponieren und Bauen brauchen — Selektorliste,
  Struktur, Contract, Signaturen, Slot-Namen, Pfade. **Zielgröße ≤ 2k Token.**
- **Wer erzeugt:** der `librarian` im Destillat-Modus, gespawnt vom Orchestrator **direkt nachdem
  ein Artefakt eingefroren wurde** (Gate bestanden, Vertrag festgeschrieben).
- **Wer liest:** alle folgenden Spawns **statt** des Originals — und der Orchestrator, für den das
  Destillat der einzige legale Blick aufs Werk ist (§9/M10).

**Nur für Eingefrorenes.** Destillate gehören zu Artefakten, die sich nicht mehr ändern:
DOM-Contract, API-Vertrag, `design-decisions.md`, freigegebene Mockups, Token-Listen,
Architektur-Entscheid. **Nicht** zu Code unter aktiver Bearbeitung — dort veraltet das Destillat
schneller, als es nützt, und der Agent, der eine Datei ändert, hat sie ohnehin im Kontext.

**Pflicht des Orchestrators beim Spawnen:** existiert ein Destillat, übergibst du **seinen Pfad**
— nicht den des Originals. Den Pfad zum Original nennst du nur dem Agenten, der das Artefakt
tatsächlich ändern soll.
