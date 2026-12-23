# BOLEX — Architektur einer agentischen Firma
Version: 1.0 · Stand: 2026-08-04

## Vision

BOLEX ist ein **Dienstleistungsunternehmen aus Agenten**, betrieben in Claude Code.
Der Kunde ist Benedikt. Das System setzt Aufträge um.

- **Root = CEO.** Delegiert Aufträge an Fachabteilungen, hält den Firmen-Status.
- **Fünf Abteilungen** als Fachbereiche: `Accounting`, `DesignSystem`, `Development`,
  `Marketing`, `SocialMedia`. Jede ist ein Team aus Agenten mit eigenem Orchestrator.
- Betrieb ist **synchron**: ein Auftrag nach dem anderen, mit Freigabe-Gates an den
  irreversiblen Punkten.

---

## Entscheidungslog

Zwölf durchgegrillte Entscheidungen. Sie sind die Verfassung des Systems.

| # | Ast | Entscheidung |
|---|-----|--------------|
| 1 | Zweck | Agentenbasiertes **Dienstleistungsunternehmen**, Benedikt = Kunde, System = Umsetzung |
| 2 | Produkt | Offen; Leistungspalette = die fünf Abteilungen (Finanzen, Design-System, Software, Marketing, Social) |
| 3 | Betriebsmodus | **Synchron** — ein Auftrag zur Zeit, mit Freigaben; Autonomie später gezielt freischalten |
| 4 | Instanziierung | **Ein Cockpit, Subagenten** via `Agent`-Tool; Abteilungen = Agenten-Typen in `.claude/agents/*.md`; Root-`CLAUDE.md` = CEO |
| 5 | Hierarchie | **Zwei Ebenen** je Abteilung: Orchestrator → Spezialisten. Nicht tiefer (Zuverlässigkeitsgrenze) |
| 6 | Orchestrator | **LLM-Session**, gesteuert durch eine **deklarative `workflow.md`** (Übergangstabelle, kein handgeschriebener Code). Reproduzierbarkeit ist damit *best-effort, durch Struktur abgesichert* |
| 7 | State-Schreiben | **Single-Writer**: nur der Orchestrator schreibt State. Agenten *liefern strukturierte Ergebnisse* zurück |
| 8 | Freigabe-Gates | **Drei Gates** an irreversiblen Punkten: nach Produktvision, nach Architektur, vor Release. Am Gate: freigeben / ablehnen / nachkorrigieren |
| 9 | Fehler/Rework | **Begrenzte Rück-Kanten**, Cap = **2 Durchläufe**, dann Eskalation an Benedikt. Fehlerbericht klein + strukturiert |
| 10 | Verifikation | **Real ausgeführt + maschinell geprüft**: `done` nur bei grünem Build + grünen Tests. Agenten-Behauptungen zählen nicht |
| 11 | Firmen-Topologie | **Silos + dünner CEO-Router + Firmen-State**; Dev-Muster als Template für alle Abteilungen; **strikte Ownership** bei Überschneidungen |
| 12 | Persistenz | **Geschichtet**: globale `rules/` (verbindlich für alle 5 Abteilungen) + kuratierter Wissensspeicher. **Handoff pro Phase** (roh, gebündelt je Auftrag unter `handoffs/<ORDER-ID>/`) + **Destillat am Projektende** (nur verhaltensänderndes Wissen wird befördert) |

---

## Firmen-Topologie

```
Benedikt (Kunde)
   │  Auftrag
   ▼
CEO  (Root: CLAUDE.md · .claude/state/firmen-state.json)   ← dünner Router, keine Fachlogik
   │  wählt EINE Abteilung, reicht Artefakte per Datei weiter, Abteilungen laufen nacheinander
   ▼
Abteilungs-Orchestrator  (LLM-Session, liest workflow.md + state)   ← keine Fachlogik
   │  spawnt Spezialisten, wartet auf Ergebnisse, schreibt als Einziger State
   ▼
Spezialisten-Agenten  (genau EINE Verantwortung, kleine Kontexte)   ← die Fachlogik
```

**Maximal zwei lebende Orchestrierungs-Ebenen pro Auftrag** (CEO → Abteilung → Spezialisten
zählt als CEO reicht an *eine* zweistufig arbeitende Abteilung).

### Ownership-Regel (Überschneidungen)
- **DesignSystem besitzt** Design-Tokens & UI-Komponenten. Der **Frontend-Agent konsumiert
  sie nur lesend** und designt nie neu.
- Allgemein: kein Agent ändert fremde Artefakte (dein Prinzip, auf Firmenebene gehoben).

---

## Abteilungs-Template (korrigierte Software Factory)

Jede Abteilung folgt derselben Struktur. Entwickelt an Development, kopiert auf alle.

```
<Abteilung>/
  .claude/                      ← Kleinschreibung (Claude-Code-Konvention)
    commands/                   Einstiegspunkte: /project /feature /bugfix /release /review
    workflows/                  DEKLARATIVE State-Machine als MD (Reihenfolge, Bedingungen, Übergänge)
    agents/                     Ein Agent pro Datei (Single Responsibility)
    templates/                  task.md story.md adr.md review.md handoff.md ...
    rules/                      lokale Ergänzungen (erben die globalen Root-rules/)
    state/                      project-state.json  ← EINZIGE Quelle der Wahrheit
    handoffs/                   ein Handoff pro Task (roh, unveränderlich)
```

Die Abteilung enthält **nur ihre Maschinerie** (`.claude/`). Das **Werk** liegt getrennt davon.

### Werk-Artefakte: ein Ordner pro Auftrag, darin ein Ordner pro Abteilung

```
projects/
  <ORDER-ID>-<slug>/            ← DER Auftrag als Ganzes (= projektOrdner)
    Development/                ← Werk der Development-Abteilung (= abteilungsOrdner)
      docs/ epics/ tasks/ architecture/ api/ database/   Planung & Steuerungs-Doku
      src/ tests/               ausgeliefertes Werk
      verification/             Verifikations-Logs (Evidenz, mitversioniert)
      README.md CHANGELOG.md
    Marketing/                  ← Werk der Marketing-Abteilung (falls beteiligt)
    DesignSystem/  …            ← je beteiligte Abteilung ein eigener Ordner
```

- **Zwei Ebenen:** `projektOrdner` = der Auftrag; darin je Abteilung ein **`abteilungsOrdner`**
  (`<projektOrdner>/<Abteilung>`). Alles, was eine Abteilung produziert, liegt in **ihrem** Ordner.
- **Prozess vs. Werk:** `<Abteilung>/.claude/` = interne Steuerung (State, Handoffs), bleibt
  in der Abteilung. `projects/<ID>/<Abteilung>/` = ihr Liefer-Werk.
- **Injektion:** `projektOrdner` und `abteilungsOrdner` liegen im Firmen-State **und** im
  `project-state.json`; der Orchestrator **injiziert `abteilungsOrdner` jedem Spezialisten**.
- **Strikte Ownership bleibt:** jede Abteilung schreibt nur in ihren eigenen `abteilungsOrdner`
  — kein Agent fasst fremde Dateien an.
- **Mehrere Aufträge** stören sich nicht (je eigener Ordner); ein Auftrag über mehrere
  Abteilungen ergibt **ein** zusammenhängendes Produkt mit klar getrennten Beiträgen.

### Der Orchestrator
Liest State → schlägt in `workflow.md` den nächsten Schritt nach → spawnt Agenten →
sammelt strukturierte Ergebnisse → schreibt State → entscheidet nächsten Schritt.
**Schreibt keinen Code, hat keine Fachlogik.**

### Spezialisten (Development)
`product-manager` · `architect` · `planner` · `backend` · `frontend` · `database` ·
`devops` · `security` · `performance` · `reviewer` · `documentation` ·
`release` · optional `librarian` (Destillat).
Jeder: genau ein Input/Output, ändert keine fremden Dateien, liefert reproduzierbar,
validiert seinen Output, **gibt strukturiertes Ergebnis zurück** (schreibt nicht selbst State).

**Kein separater Test-Agent (seit 2026-08-24).** Tests gehören dem, der den Code schreibt:
`backend` besitzt Unit- und Integrationstests, `frontend` besitzt Komponententests und die
E2E-Suite. Beide führen ihren Lauf real aus und legen `verification/lauf-<n>-<rolle>.log` ab.
Die Verifikations-Strenge bleibt unverändert — grün ist weiter eine **gelesene Exit-Code-Tatsache**
aus einer Log-Datei, nicht eine Behauptung; nur erzeugt der Bau-Agent die Evidenz jetzt selbst.

---

## Workflow als deklarative State-Machine

`workflows/software-factory.md` enthält eine **Übergangstabelle**, keinen Code, keine Prompts:

```
WENN phase == analyse       UND status == done   →  GATE(Benedikt) → architect
WENN phase == architektur   UND status == done   →  Triage(Architect) → GATE(Benedikt) → [≥2 Spez.: planner | ≤1 Spez.: Planung übersprungen → implementierung]
WENN phase == planung       UND status == done   →  parallel: nur benötigteSpezialisten (nach Abhängigkeitsgraph)
WENN alle impl == done      UND alle lauf-<n>-<rolle>.log grün  →  integration
WENN phase == integration   UND status == done    →  reviewer → security → performance
WENN qualitaet == fail      UND retries < 2        →  zurück an verantwortlichen Agenten (retries++)
WENN qualitaet == fail      UND retries == 2       →  ESKALATION(Benedikt)
WENN qualitaet == done      →  documentation → GATE(Benedikt) → release
```

Die acht Phasen (Analyse · Architektur · Planung · Implementierung · Integration ·
Qualität · Dokumentation · Release) aus dem ursprünglichen Spec bleiben erhalten.

---

## State & Handoff

### `state/project-state.json` (Single Source of Truth, nur Orchestrator schreibt)
Aktuelle Phase · abgeschlossene Agenten · laufende Agenten · offene/erledigte Tasks ·
`retries` pro Task · Build-Status · Test-Status.

### Task-Format (`tasks/<ID>.md`)
Status · Titel · Beschreibung · Akzeptanzkriterien · Abhängigkeiten · Betroffener Bereich ·
Verantwortlicher Agent · Priorität · Aufwand · Definition of Done.

### Handoff-Format (`handoffs/<ORDER-ID>/<phase>-handoff.md`, roh, pro Phase)
- **Was wurde gemacht** (Artefakte, Dateien)
- **Welche Entscheidungen wurden getroffen** (+ kurze Begründung)
- **Was wurde gelernt**
- **Offene Punkte**

### Destillat (Projektende, `librarian`)
Hebt aus den Handoffs *nur verhaltensänderndes* Wissen in dauerhaften Speicher:
neue Regel in `rules/`, wiederverwendbare Komponente, Kundenpräferenz.
Strenges Kriterium — sonst verrottet der Speicher zu Rauschen.

---

## Verifikation (nicht verhandelbar)

Ein Task wird **nur dann `done`**, wenn Build und Tests **real ausgeführt** wurden und
**grün zurückgaben**. Der Übergang Implementierung → Integration ist an diese maschinelle
Tatsache gekoppelt. Deployment darf bis zum Release-Gate simuliert bleiben.

---

## Modellstrategie (aus Spec übernommen)

- **Opus** — Produktanalyse, Architektur, Planung, komplexe Entscheidungen
- **Sonnet** — Entwicklung, Refactoring, Tests, Reviews, Dokumentation
- **Haiku** — Zusammenfassungen, Statusberichte, Release Notes, Changelogs

Pro `Agent`-Aufruf über den `model`-Parameter gesetzt.

---

## Globale Regeln (Root)

**Werk-Standards** `standards/coding.md · security.md · testing.md` und **Prozess/Governance**
`process/architecture.md · documentation.md · produktidee.md · orchestrierung.md` sind **für alle
Abteilungen verbindlich**. Beide Sorten laden **nicht** auto (Kontext-Sparsamkeit, seit 2026-08-15) —
CEO/Orchestratoren reichen das Relevante gezielt weiter. Abteilungen ergänzen lokal, überschreiben nicht.
(`produktidee.md`: höchstens eine `produktidee.md` pro Auftrag im `projektOrdner`; jede Abteilung
liest sie read-only, wenn vorhanden — sonst nicht.)

---

## Bootstrapping-Reihenfolge

1. **Casing begradigen** — alle `.Claude` → `.claude` (Claude-Code-Konvention).
2. **Root/CEO aufsetzen** — `CLAUDE.md` (CEO-Router, bleibt im Root) und unter `.claude/`:
   `rules/` (globale Standards), `state/firmen-state.json`, `ARCHITECTURE.md`, `handoffs/`.
3. **Development als Referenz-Abteilung** vollständig bauen: `.claude/{agents,workflows,
   templates,rules,state}`, Orchestrator, die deklarative `software-factory.md`,
   das Handoff-Template.
4. **Ein echter Testauftrag** durch die volle 8-Phasen-Pipeline (kleines Produkt),
   inkl. Gates, einer erzwungenen Rework-Schleife und maschineller Verifikation.
5. **Template extrahieren** und auf `DesignSystem`, `Marketing`, `SocialMedia`,
   `Accounting` kopieren — je mit abteilungsspezifischen Spezialisten und Workflows.

**Erste lauffähige Ausbaustufe = Schritte 1–4.** Danach skaliert das Muster auf die Firma.

**Stand der Extraktion (Schritt 5):** `Development` (Referenz), `DesignSystem`, `Marketing` und
`SocialMedia` sind nach dem Muster aufgebaut und einsatzbereit. `SocialMedia` ist bewusst
leichtgewichtig (ein Opus-Spawn, reine Content-Fabrik, Kanäle als Datentabelle) — Detail-
Entscheidungslog in `SocialMedia/.claude/ARCHITECTURE.md`. Offen: `Accounting`.
