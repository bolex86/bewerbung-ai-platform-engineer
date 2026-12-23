# /bugfix — Hotfix für einen Produktionsfehler

Startet den Orchestrator mit dem Workflow `hotfix`.

**Argument:** der Bug-Report (Symptom, Repro-Schritte, betroffener Bereich falls bekannt).

Ablauf:
1. Setze `state/project-state.json` auf `workflow: hotfix`, `phase: init`.
2. Übergib an den `development`-Orchestrator, der `workflows/hotfix.md` ausführt —
   beginnend mit einem fehlschlagenden Reproduktions-Test.

Startet ausschließlich den Orchestrator.
