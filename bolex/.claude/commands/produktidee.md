# /produktidee — Eine rohe Idee zu einem Konzeptpapier ausarbeiten

Startet auf **CEO-Ebene** eine **interaktive** Ideations-Session mit dem `produkt-ideator`
(`.claude/agents/produkt-ideator.md`). Ergebnis: ein geprüftes Produktidee-Dokument unter
`produktideen/`, das später einen Auftrag füttern kann.

**Argument (optional):** die Rohidee in einem Satz. Fehlt sie, fragt der Ideator zuerst danach.

Ablauf:
1. Lade die `produkt-ideator`-Rolle **in die oberste Session** — **nicht** über das `Agent`-Tool
   spawnen. Grund: die Ausarbeitung ist ein Dialog mit Benedikt über mehrere Runden; ein Subagent
   kann Benedikt nicht interaktiv befragen (Architektur-Grenze, Entscheidung 5/8).
2. Der Ideator nimmt die Idee auf, interviewt gezielt in kurzen Runden und lässt — sobald die Idee
   grob steht — per **`markt-scout`** (Haiku, Websuche) nach **ähnlichen Produkten** suchen
   (was gibt es, was machen andere gut/schlecht, wo sind Lücken → quellenbelegte
   `produktideen/marktanalyse-<slug>.md`). Mit Benedikt erarbeitet er die **Differenzierung**
   (wie wird es besser/anders), prüft die Machbarkeit **ehrlich** (✅ gratis/lokal · ⚠️ nur mit
   Auflage · ❌ heute nicht) und schreibt `produktideen/produktidee-<slug>.md` aus
   `.claude/templates/produktidee.md`. Die Marktanalyse ist überspringbar (rein interne/neuartige
   Idee oder auf Wunsch).
3. Am Ende bietet er an, daraus einen Auftrag zu machen (schlägt grobe `abteilungsReihenfolge` vor)
   — **startet aber nichts**. Der Auftrag beginnt erst auf Benedikts Wort und durchläuft dann den
   Auftrags-Gate aus der CEO-`CLAUDE.md` §4.

Dieser Command **erzeugt nur ein Konzeptpapier** — kein Code, keine Delegation, kein `firmen-state`-
Eintrag. Die Idee wird erst durch einen ausdrücklichen Auftrag zur Firmen-Arbeit.
