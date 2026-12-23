# Workflow: Hotfix

Schnellster Ablauf für einen dringenden Bugfix in Produktion.

| # | WENN Zustand | UND Bedingung | DANN |
|---|--------------|---------------|------|
| 1 | `phase == init` | Bug-Report liegt vor | `spawn backend` **oder** `frontend` (verantwortlicher Bereich laut Bug) mit **dreiteiligem Auftrag**: (a) Repro als fehlschlagender Test, (b) Fix, (c) Repro-Test + volle Suite real ausführen |
| 2 | Agent zurück | Repro-Test war **rot vor dem Fix** (im Log belegt) | Fix gilt als bewiesen wirksam — weiter mit 3. Ohne roten Vor-Zustand ist der Fix **unbelegt** → zurück an denselben Agenten |
| 3 | Fix geschrieben | — | Orchestrator liest `lauf-<n>-<rolle>.log` und prüft `build_exit == 0` / `tests_exit == 0` |
| 3b| Tests rot | `retries < 2` | zurück an verantwortlichen Agenten; `retries++` |
| 3c| Tests rot | `retries == 2` | **ESKALATION(Benedikt)** |
| 4 | Tests grün | — | `spawn security` (nur wenn sicherheitsrelevant) → `spawn reviewer` |
| 5 | Qualität `done` | — | **GATE(Benedikt)** → `spawn release` (Patch-Version) → `spawn librarian` |

Es gelten dieselben harten Regeln wie in `software-factory.md`.
