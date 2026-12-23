# Lokale Regel: Additive Contract-Erweiterung (Destillat ORDER-002-SZ)

Ergänzt die globalen Regeln + die Bezugsregeln in `rules/README.md`. Entstanden aus dem
Nachtrag-Increment „Längensteuerung" (ORDER-002-SZ, Librarian-Destillat — nur
verhaltensänderndes Wissen).

## 1. Additive Contract-Erweiterung skaliert mit Spec als Single Source

**Kontext:** DesignSystem muss einen bestehenden, bereits freigegebenen Design-Contract erweitern
(z.B. neue Steuer-Selektoren hinzufügen, ohne die bestehenden zu ändern). Dieses Muster skaliert
sauber, wenn die Entscheidungen und neuen Selektoren **in einer einzigen Spec-Datei** dokumentiert
sind.

**Regel:** Schreibe die neuen Selektoren und ihre Anatomie in **einer** Dokument-Datei
(z.B. `docs/nachtrag-<feature>.md` oder erweitere §7 im `design-decisions.md` direkt). Diese wird
zur **Single Source of Truth** für alle Spezialisten (mockup-designer, system-builder,
documentation). Alle arbeiten **parallel auf disjunkte Dateien** (Mocks, src, Contract),
konsumieren aber die **verbatim selben Selektornamen** aus der Spec.

→ **Nutzen:** Keine Drift, erster Auditor-Lauf grün (retries=0), weil alle vom selben Skript lesen.

## 2. Fallstricke bei der Contract-Dokumentation

**Wichtig:** In der Contract-Datei (`design-decisions.md`, §7 oder in der Nachtrag-Spec)
**dürfen nur** `data-testid="…"` Strings **dokumentiert werden, wenn diese tatsächlich im src
gerendert sind.** Schreibst du eine `data-testid`, die nicht im gerenderten HTML vorkommt,
erzeugt der Smoke-Test (regex-gelesen aus Contract, diff gegen rendered dist) **falsch-rot**.

**Beispiel Fallstrick:**
```
design-decisions.md §7:
| Selector       | Element         | Attribut |
| length-value   | span            | data-testid="length-value" |
| not-rendered   | (comment only)   | data-testid="future-feature" |  ← FEHLER
```
Der Smoke-Test findet `future-feature` nicht gerendert → falsches Rot, obwohl der Code grün ist.

**Konsequenz:** Nur **echte, gerenderte Selektoren** in die Contract-Tabelle. Optionen, Zukunfts-IDs
oder Varianten gehören in die **Anmerkungen** (z.B. Fußnote), nicht in die §7-Tabelle.

## 3. Contract-vs-src-Selbstcheck

Der `system-builder`/`documentation` führt vor der Rückgabe einen **Contract-vs-src-Selbstcheck** aus:
```
diff <(grep -o 'data-testid="[^"]*"' design-decisions.md | sort -u) \
     <(grep -o 'data-testid="[^"]*"' src/index.html | sort -u)
```
oder äquivalent: `Contract-Selektoren === src-Selektoren` (diff leer).

→ Dieser Check fängt die o.g. Fallstricke **early**, vor dem echten Auditor-Lauf. Ein leerer Diff
bedeutet: Spec und Implementierung stimmen überein, keine Drift.

**Integration:** Der `system-builder` bzw. `documentation` führt diesen Check als
Selbstvalidierung durch und behebt ein Fail vor der Rückgabe.

## 4. Additive Nachtrag-Architektur (Referenz)

**Muster aus ORDER-002-SZ (4 neue Selektoren, 24 bestehende erhalten):**

- **Spec:** `docs/nachtrag-laengensteuerung.md` — neuen Selektoren + Anatomie (role, aria-live, …)
- **Mocks (GATE-2):** `index.html` — beide Zustände (aktiv, disabled) mit neuer Steuerzeile gerendert
- **Referenz-Galerie:** `src/index.html` — neuen Selektoren inline, bestehende unverändert, beide Themes
- **Contract:** `design-decisions.md` §7 — Tabellenzeile pro neuer Selector, nur gerenderte Strings
- **Verifikation:** Prä-Auditor-Check (Contract==src) → Smoke-Test → Kontrast-Check

Alle bestehenden `data-testid` bleiben **exakt**, kein Rename, kein Refactor — nur addieren.

→ Keine unvorhergesehenen Komplexitäten, erster Lauf grün.
