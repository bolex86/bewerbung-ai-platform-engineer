# BOLEX — eine Firma aus Agenten

BOLEX ist ein **Dienstleistungsunternehmen, das vollständig aus KI-Agenten besteht** und in
Claude Code läuft. Du (**Benedikt**) bist der **Kunde**. Du gibst einen Auftrag — das System
setzt ihn um: von der Idee über Design, Text und Code bis zum verifizierten, lauffähigen Werk.

Diese README erklärt, **wie du BOLEX benutzt**, **wie ein Auftrag durchläuft**, **wer wofür
zuständig ist** und **was an welcher Stelle passiert**.

> **Für Agenten**, nicht für Menschen: Das Betriebswissen steht in `.claude/CEO.md` (CEO-Handbuch)
> und den Abteilungs-Ordnern. Diese README ist die Menschen-Sicht und wird bewusst **nicht**
> automatisch in Agenten-Kontexte geladen.

---

## Schnellstart: So benutzt du BOLEX

1. **Öffne Claude Code in diesem Ordner (`bolex/`)**. Die oberste Session ist
   automatisch der **CEO**.
2. **Sag, was du willst** — in normaler Sprache. Beispiele:
   - „Bau mir eine Browser-Extension, die Webseiten zusammenfasst."
   - „Entwirf ein Design für eine Landingpage."
   - „Schreib mir die Copy für diese Seite."
3. **Optional vorher: Idee schärfen.** Ist die Idee noch roh, tippe **`/produktidee`**. Ein
   Ideator arbeitet sie im Dialog mit dir zu einem ehrlich auf Machbarkeit geprüften Konzeptpapier
   aus (`produktideen/produktidee-<slug>.md`) — startet aber noch **nichts**.
4. **Bestätige die Abteilungs-Auswahl (Auftrags-Gate).** Der CEO schlägt dir vor, welche
   Abteilungen in welcher Reihenfolge arbeiten, und begründet es kurz. Du darfst **bestätigen,
   streichen, ergänzen, umordnen**. Erst danach geht es los.
5. **Entscheide an den Freigabe-Gates.** An den wichtigen, unumkehrbaren Punkten hält das System
   an und fragt dich (Produktvision, Architektur, Release — bei Design zusätzlich Richtung +
   Design-Freigabe). Du sagst **freigeben / ablehnen / nachkorrigieren**.
6. **Fertig.** Das Werk liegt in `projects/<AUFTRAGS-ID>-<slug>/`, maschinell verifiziert.

Du redest **immer nur mit dem CEO**. Er koordiniert alles Weitere — du musst nie selbst eine
Abteilung ansteuern.

---

## Wer ist wer — Rollen & Zuständigkeiten

| Rolle | Ist… | Macht | Macht **nicht** |
|-------|------|-------|-----------------|
| **Benedikt** | der Kunde (du) | gibt Aufträge, entscheidet an den Gates | die Umsetzung |
| **CEO** (Root-Session) | dünner Router | nimmt auf, wählt Abteilungen, delegiert, holt Freigaben, pflegt den Firmen-State | entwirft/codet/textet nie selbst |
| **Abteilungs-Orchestrator** | Ablaufsteuerung | fährt die Pipeline seiner Abteilung, spawnt Spezialisten, schreibt den State | trifft keine Facharbeit selbst |
| **Spezialisten-Agenten** | die eigentliche Facharbeit | designen, texten, coden, testen, prüfen | kennen die Firmenprozesse nicht — nur ihre Rolle + ihr Projekt |

### Die Abteilungen

| Abteilung | Zuständig für | Status |
|-----------|---------------|--------|
| **Development** | Software: Idee → lauffähiges, verifiziertes Projekt | ✅ einsatzbereit |
| **DesignSystem** | Marke, Design-Tokens & UI — **besitzt** das UI-Design | ✅ einsatzbereit |
| **Marketing** | Positionierung, Messaging, Copy & Go-to-Market — **besitzt** Voice & Tone | ✅ einsatzbereit |
| **SocialMedia** | kanal-native Posts & Ankündigungen | ✅ einsatzbereit |
| **Accounting** | Finanzen, Preise, Rechnungen | 🔜 folgt |

**Ownership-Regel:** Jede Abteilung besitzt ihre Ebene. Andere lesen fremde Artefakte nur
**read-only** und erfinden nichts neu. Kein Agent ändert die Dateien einer anderen Abteilung.

---

## Der Ablauf eines Auftrags

```mermaid
flowchart TD
    B([Benedikt / Kunde]) -->|1 Auftrag in normaler Sprache| CEO[CEO · Root-Session]
    CEO -->|2 Auftrags-Gate: welche Abteilungen?| B
    B -->|bestätigt / ändert| CEO
    CEO -->|3 delegiert an GENAU EINE Abteilung| ORCH[Abteilungs-Orchestrator]

    subgraph ABT [Abteilung arbeitet autonom]
        ORCH -->|spawnt mit kleinem Kontext| S1[Spezialist]
        ORCH -->|spawnt| S2[Spezialist]
        ORCH -->|spawnt| S3[Spezialist]
        S1 -->|Ergebnis als Datei| ORCH
        S2 -->|Ergebnis| ORCH
        S3 -->|Ergebnis| ORCH
    end

    ORCH -.->|Gate erreicht: Rücksprung| CEO
    CEO -.->|holt Freigabe| B
    B -.->|freigeben / ablehnen / nachkorrigieren| CEO
    CEO -.->|Entscheidung zurück, Pipeline läuft weiter| ORCH

    ORCH -->|Abteilung fertig| CEO
    CEO -->|nächste Abteilung ODER| CEO2[weiterreichen per Datei]
    CEO -->|4 Ergebnis + verifiziertes Werk| B
```

**Kernideen:**
- **Zwei lebende Ebenen:** Du → CEO → **eine** Abteilung (die intern selbst zweistufig arbeitet).
- **Datei-basiert:** Abteilungen reichen Ergebnisse als **Dateien** weiter, nie Kontext im Prompt.
  Der CEO ist der Kurier zwischen Abteilungen — sie rufen sich **nie** direkt gegenseitig.
- **Synchron:** Ein Auftrag zur Zeit. An unumkehrbaren Punkten entscheidest du.

---

## Die Freigabe-Gates: wo **du** entscheidest

Ein Gate ist kein stiller Halt im Agenten — der Orchestrator **springt sauber zum CEO zurück**,
der dich fragt, und nimmt mit deiner Entscheidung wieder auf. An jedem Gate darfst du
**freigeben / ablehnen / nachkorrigieren**.

| Abteilung | Gates (in Reihenfolge) |
|-----------|------------------------|
| **Development** | ① Produktvision → ② Architektur → ③ **Release** (außenwirksam, unumkehrbar) |
| **DesignSystem** | ① Richtung (früh, billig) → ② Design-Freigabe (du öffnest die gerenderte `index.html`) |
| **Marketing** | ① Strategie-Richtung (das einzige Gate) |

Kleine Aufträge überspringen frühe Gates automatisch per **Triage**. **Außenwirksame Aktionen**
(Deployment, Versand, Veröffentlichung) laufen **nie** ohne deine ausdrückliche Freigabe.

---

## Was innerhalb einer Abteilung passiert (Beispiel Development)

Jede Abteilung fährt eine **deklarative Pipeline** (State-Machine). Für Development sind das die
8 Phasen der „Software Factory":

```mermaid
flowchart LR
    A[analyse<br/>Product Manager] --> G1{{Gate:<br/>Produktvision}}
    G1 --> B[architektur<br/>Architect] --> G2{{Gate:<br/>Architektur}}
    G2 --> C[planung<br/>Planner]
    C --> D[implementierung<br/>backend · frontend<br/>database · devops<br/>je mit eigenen Tests]
    D --> E[verifikation<br/>Build + Tests der Bau-Agenten<br/>REAL grün?]
    E --> F[qualität<br/>Reviewer · Security<br/>· Performance]
    F --> H[dokumentation<br/>+ Librarian-Destillat]
    H --> G3{{Gate:<br/>Release}}
    G3 --> I([fertiges Werk])
```

- **Right-Sizing:** Der Planner entscheidet, **welche** Spezialisten der Auftrag real braucht.
  Eine statische Ein-Seiten-Site spawnt z. B. nur `frontend` — `backend`/`database`/`devops`
  laufen gar nicht. Kein Leerlauf, keine Qualitätseinbuße.
- **Tests gehören dem, der den Code schreibt:** `backend` schreibt Unit- und Integrationstests,
  `frontend` schreibt Komponententests und die E2E-Suite. Einen separaten Test-Agenten gibt es
  nicht — wer baut, verifiziert.
- **Verifikation = Evidenz, nicht Behauptung:** „Fertig" gilt **erst**, wenn Build und Tests
  **real ausgeführt** wurden und grüne Exit-Codes im Log stehen. Der Orchestrator liest die Logs —
  Agenten-Prosa zählt nicht.
- **Rework-Cap = 2:** Scheitert eine Stufe zweimal, eskaliert das System an dich statt endlos
  zu kreisen.

DesignSystem und Marketing haben je eine analoge Pipeline (`*-factory.md`).

---

## Verkettung: wenn ein Auftrag mehrere Abteilungen braucht

Viele App-/Web-Aufträge brauchen Design **und** Text **und** Code. Der CEO schaltet die
Abteilungen dann hintereinander und reicht die Artefakte per Datei weiter:

```mermaid
flowchart LR
    DS[DesignSystem<br/>Tokens + DOM-Contract] -->|CEO reicht weiter| MK[Marketing<br/>Copy an den Slots]
    MK -->|CEO reicht weiter| DEV[Development<br/>baut die App, füllt die Slots]
    DEV --> OUT([verifiziertes Werk])
```

- **DesignSystem** friert einen **DOM-Contract** ein (stabile `data-testid`-Selektoren).
- **Marketing** schreibt die **Copy** exakt an diese Slots (read-only geerbte Marken-Mood).
- **Development** baut die App und **füllt** die Slots mit der Copy — erfindet weder Design
  noch Text neu.

Reines Design / reines Marketing ohne App = eigenständiger Auftrag; dann ist die jeweilige
Abnahme das Release.

---

## Wo liegt was

```
BOLEX/
├─ CLAUDE.md              ← winziger Router (auto-geladen in jeden Kontext)
├─ README.md              ← diese Datei (Menschen-Sicht)
├─ .claude/               ← Steuerungs-Maschinerie (CEO-Ebene)
│  ├─ CEO.md              ← CEO-Betriebshandbuch (nur die oberste Session liest es)
│  ├─ ARCHITECTURE.md     ← bindender Designstand
│  ├─ standards/          ← Werk-Standards, nur bei Bedarf (coding · testing · security)
│  ├─ process/            ← Prozess-Regeln, nur bei Bedarf (orchestrierung · …)
│  ├─ state/              ← firmen-state.json (aktiver Auftrag) + firmen-archiv.json
│  └─ handoffs/           ← Übergabe-/Audit-Log
├─ Development/.claude/   ← Abteilungs-Maschinerie (agents · workflows · rules · state)
├─ DesignSystem/.claude/
├─ Marketing/.claude/
├─ produktideen/          ← ausgearbeitete Ideen (aus /produktidee), vor dem Auftrag
└─ projects/              ← DAS WERK, ein Ordner pro Auftrag
   └─ ORDER-002-…/        ← darin je Abteilung ein Unterordner
      ├─ DesignSystem/
      └─ Development/
```

**Merksatz:** `projects/` = **das Werk** (was geliefert wird). `*/.claude/` = **die
Maschinerie** (wie es entsteht: State, Regeln, Handoffs).

---

## Prinzipien, auf die du dich verlassen kannst

- **Der CEO arbeitet nie selbst** — er koordiniert nur. Facharbeit gehört immer einem Spezialisten.
- **Single-Writer-State:** Pro State-Datei genau ein Schreiber — keine Races.
- **Kleine Kontexte:** Jeder Agent bekommt nur, was er braucht. Spezialisten kennen die
  Firmenprozesse nicht — nur ihre Rolle und ihr Projekt.
- **Gates gehören dir:** An jedem unumkehrbaren Punkt entscheidest du, nicht das System.
- **Verifikation vor „fertig":** grüner Build + grüne Tests als maschinelle Tatsache, nicht als
  Behauptung.
