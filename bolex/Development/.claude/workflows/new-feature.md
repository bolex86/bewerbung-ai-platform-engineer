# Workflow: New Feature

Verkürzter Ablauf für ein neues Feature in einem **bestehenden** Projekt.
Überspringt Produktvision & Architektur-Neuentwurf; nutzt vorhandene Architektur/ADRs.

| # | WENN Zustand | UND Bedingung | DANN |
|---|--------------|---------------|------|
| 1 | `phase == init` | Feature berührt **≥2 Spezialisten** (Abhängigkeitsgraph nötig) | `spawn planner` (nur Tasks für dieses Feature) → `phase = planung` |
| 1b| `phase == init` | Feature berührt **≤1 Spezialisten** (z. B. reine Frontend-Änderung) | **Planung kollabiert** — kein Planner; der Spezialist baut direkt aus der Feature-Beschreibung + vorhandener Architektur. → `phase = implementierung` |
| 2 | `phase == planung` | Tasks `done` | `phase = implementierung` |
| 3 | `phase == implementierung` | Tasks offen | **parallel** `spawn backend, frontend, database` nach Abhängigkeiten |
| 4 | alle Tasks `code-fertig` | — | **Kein Spawn** — jeder Bau-Agent hat Build + seine Tests real gefahren; Orchestrator liest die `lauf-<n>-<rolle>.log` und leitet grün/rot aus den Exit-Codes ab. Fehlt ein Log oder ist er älter als der letzte Codestand → **Nachlauf** (derselbe Agent, nur ausführen und loggen) |
| 5 | Tests grün | — | `spawn reviewer` → `spawn security` (nur bei sicherheitsrelevantem Feature) |
| 5b| Tests rot / kritisches Finding | `retries < 2` | zurück an verantwortlichen Agenten; `retries++` |
| 5c| dito | `retries == 2` | **ESKALATION(Benedikt)** |
| 6 | Qualität `done` | — | `spawn documentation` → `spawn librarian` |
| 7 | Doku + Destillat `done` | — | **GATE(Benedikt)** → `spawn release` → `phase = fertig` |

Es gelten dieselben harten Regeln wie in `software-factory.md`.
