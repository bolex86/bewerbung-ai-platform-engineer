# /feature — Feature zu bestehendem Projekt hinzufügen

Startet den Orchestrator mit dem Workflow `new-feature`.

**Argument:** die Feature-Beschreibung.

Ablauf:
1. Prüfe, dass der Abteilungs-Ordner `projects/<ID>/Development/` mit vorhandener Architektur/ADRs existiert.
2. Setze `state/project-state.json` auf `workflow: new-feature`, `phase: init`.
3. Übergib an den `development`-Orchestrator, der `workflows/new-feature.md` ausführt.

Startet ausschließlich den Orchestrator.
