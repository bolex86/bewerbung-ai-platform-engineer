# /marketing — Neuen Marketing-Auftrag starten

Startet den **Orchestrator** mit dem Workflow `marketing-factory` für Positionierung / Messaging /
Copy / Go-to-Market eines Produkts.

**Argument:** die Marketing-Idee (ein Satz oder ein kurzer Brief).

Ablauf:
1. Lege den Auftragsordner `projects/<ORDER-ID>-<slug>/` an (= `projektOrdner`) mit dem
   Abteilungs-Unterordner `projects/<ORDER-ID>-<slug>/Marketing/` (= `abteilungsOrdner`) und
   initialisiere `state/project-state.json` (`workflow: marketing-factory`, `phase: init`,
   `modus` gesetzt: `standalone` bei reinem Marketing-Auftrag, `zulieferer` wenn Development/
   SocialMedia nachgeschaltet sind; `marktRecherche` gesetzt: Default `true` (Websuche nach
   Wettbewerber-Positionierung vor der Strategie), `false` bei Mini-/Offline-Aufträgen;
   `projektOrdner` + `abteilungsOrdner` gesetzt).
2. Übergib die Kontrolle an den `marketing`-Orchestrator (`agents/marketing.md`).
3. Der Orchestrator fährt die Pipeline aus `workflows/marketing-factory.md`: bei `marktRecherche`
   läuft zuerst der `markt-scout` (Websuche → `docs/marktanalyse.md`), dann der `marketing-lead`;
   hält am **einen** Gate (Strategie-Richtung), eskaliert nach 2 Gestaltungs-Schleifen am Gate bzw.
   2 maschinellen Rework-Durchläufen.

Der Command startet **ausschließlich den Orchestrator** — keine Fachlogik hier.

**Hinweis Verkettung:** Bei einem App-Auftrag mit Design + Text schaltet der **CEO**
`DesignSystem → Marketing → Development` und reicht das Werk per Datei weiter. Marketing erbt
DesignSystems Marken-Mood read-only, liefert `copy/` an Development und `messaging-decisions.md`
an SocialMedia. Abteilungen ordern **nie** direkt beieinander.
