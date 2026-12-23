# /review — Review-only-Durchlauf

Führt einen isolierten Qualitätsdurchlauf auf vorhandenem Code aus, ohne neue Features.

**Argument:** Scope (Pfad oder Task-IDs).

Ablauf:
1. `spawn reviewer` → `spawn security` → `spawn performance` auf dem Scope.
2. Befunde werden gesammelt; kritische Findings erzeugen Rework-Tasks (Cap 2, dann Eskalation).
3. Ergebnis als Bericht an Benedikt; kein Release.

Startet ausschließlich den Orchestrator.
