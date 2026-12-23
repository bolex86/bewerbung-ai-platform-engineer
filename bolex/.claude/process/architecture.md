# Globale Regel: Architektur

- **Modular & erweiterbar:** Neue Agenten, Workflows, Regeln, Commands lassen sich ergänzen,
  ohne den Orchestrator zu ändern.
- **Technologie-unabhängig:** Die Architektur schreibt keinen bestimmten Stack vor; der
  Architect-Agent wählt ihn pro Auftrag und hält ihn in einem ADR fest.
- **State ist die einzige Quelle der Wahrheit.** Kontrollfluss ergibt sich aus dem State,
  nicht aus Gedächtnis im Prompt.
- **Single-Writer-State:** Nur der Orchestrator (bzw. auf Firmenebene der CEO) schreibt State.
  Agenten *liefern* strukturierte Ergebnisse zurück.
- **Entscheidungen werden als ADR dokumentiert** (`architecture/` bzw. `templates/adr.md`).
