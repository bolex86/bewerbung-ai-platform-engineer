# /project — Neues Softwareprojekt starten

Startet den **Orchestrator** mit dem Workflow `software-factory` für eine neue Produktidee.

**Argument:** die Produktidee (ein Satz oder ein kurzer Brief).

Ablauf:
1. Lege den Auftragsordner `projects/<ORDER-ID>-<slug>/` an (= `projektOrdner`) mit dem
   Abteilungs-Unterordner `projects/<ORDER-ID>-<slug>/Development/` (= `abteilungsOrdner`) und
   initialisiere `state/project-state.json` (`workflow: software-factory`, `phase: init`,
   `projektOrdner` + `abteilungsOrdner` gesetzt).
2. Übergib die Kontrolle an den `development`-Orchestrator (`agents/orchestrator.md`).
3. Der Orchestrator fährt die 8-Phasen-Pipeline aus `workflows/software-factory.md`,
   hält an den drei Gates, eskaliert nach 2 Rework-Durchläufen.

Der Command startet **ausschließlich den Orchestrator** — keine Fachlogik hier.
