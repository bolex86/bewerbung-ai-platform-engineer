# Bewerbung AI Platform Engineer

Benedikt Olexiuk · interne Bewerbung an der Universität St.Gallen (HSG)

Dieses Repository gehört zu meiner Bewerbung. Es enthält Anschreiben, Lebenslauf und BOLEX, mein privates Multi-Agenten-System auf Basis von Claude Code.

| Ordner | Inhalt |
| --- | --- |
| [`bewerbung/`](./bewerbung/) | Anschreiben und Lebenslauf, je als PDF und Markdown (ohne Kontaktdaten) |
| [`bolex/`](./bolex/) | Das Agenten-System: Rollen, Abläufe, Regeln |

## Was BOLEX ist

BOLEX ist wie eine kleine Firma aufgebaut. Ich gebe einen Auftrag in normaler Sprache. Eine oberste Session verteilt ihn an Fachabteilungen, und dort steuert je ein Orchestrator seine spezialisierten Agents.

```mermaid
flowchart LR
    K([Auftraggeber]) --> CEO[Oberste Session<br/>verteilt nur]
    CEO --> O[Orchestrator<br/>einer Abteilung]
    O --> A1[Agent]
    O --> A2[Agent]
    O --> A3[Agent]
    O -. Freigabe nötig .-> CEO
    CEO -. fragt .-> K
```

## Wo sich ein Blick lohnt

| Thema | Umsetzung | Datei |
| --- | --- | --- |
| Freigaben | An unumkehrbaren Punkten hält das System an und fragt einen Menschen. | [`CEO.md`](./bolex/.claude/CEO.md) §5 |
| Kosten | Starke Modelle entscheiden, günstigere führen aus. Kontext und Laufzeit je Agent sind begrenzt. | [`orchestrierung.md`](./bolex/.claude/process/orchestrierung.md) §7 und §8 |
| Messung | Ein Skript wertet den Token-Verbrauch aus, daraus entstand der Optimierungsplan. | [`token-report.mjs`](./bolex/.claude/tools/token-report.mjs), [`token-optimierung-plan.md`](./bolex/.claude/token-optimierung-plan.md) |
| Verifikation | «Fertig» gilt erst, wenn Build und Tests wirklich gelaufen sind. | [`software-factory.md`](./bolex/Development/.claude/workflows/software-factory.md) |
| Sicherheit | Gemeinsamer Standard, dazu ein eigener Security-Agent. | [`security.md`](./bolex/.claude/standards/security.md) |
| Architektur | Die Entscheidungen hinter dem Aufbau. | [`ARCHITECTURE.md`](./bolex/.claude/ARCHITECTURE.md) |

Eine Einführung in Bedienung und Ablauf steht in [`bolex/README.md`](./bolex/README.md).

## Hinweis zum Umfang

Das ist ein bereinigter Auszug. Projektergebnisse, Arbeitsprotokolle und Skills von Drittanbietern sind nicht enthalten. In den Regeln stehen deshalb vereinzelt Auftragsnummern, zu denen es hier keinen Ordner gibt.
