# /design — Neuen Design-Auftrag starten

Startet den **Orchestrator** mit dem Workflow `design-factory` für eine neue Marke / ein
Design-System / ein UI-Kit / Mocks.

**Argument:** die Design-Idee (ein Satz oder ein kurzer Brief).

Ablauf:
1. Lege den Auftragsordner `projects/<ORDER-ID>-<slug>/` an (= `projektOrdner`) mit dem
   Abteilungs-Unterordner `projects/<ORDER-ID>-<slug>/DesignSystem/` (= `abteilungsOrdner`) und
   initialisiere `state/project-state.json` (`workflow: design-factory`, `phase: init`,
   `modus` gesetzt: `standalone` bei reinem Design-Auftrag, `zulieferer` wenn Development
   nachgeschaltet ist, `projektOrdner` + `abteilungsOrdner` gesetzt).
2. Übergib die Kontrolle an den `designsystem`-Orchestrator (`agents/designsystem.md`).
3. Der Orchestrator fährt die 8-Phasen-Pipeline aus `workflows/design-factory.md`, hält an den
   **zwei** Gates (Richtung, Design-Freigabe), eskaliert nach 2 Gestaltungs-Schleifen pro Gate
   bzw. 2 maschinellen Rework-Durchläufen.

Der Command startet **ausschließlich den Orchestrator** — keine Fachlogik hier.

**Hinweis Verkettung:** Bei einem App-Auftrag mit Design schaltet der **CEO** DesignSystem
vor Development (`abteilungsReihenfolge: ["DesignSystem", "Development"]`) und reicht das Werk
per Datei weiter. Development ordert **nie** direkt bei DesignSystem.
