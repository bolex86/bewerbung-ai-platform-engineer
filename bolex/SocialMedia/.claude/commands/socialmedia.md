# /socialmedia — Neuen Social-Media-Auftrag starten

Startet den **Orchestrator** mit dem Workflow `social-factory` für kanal-native, organische
Social-Posts (LinkedIn, X, erweiterbar). **Reine Content-Fabrik: liefert Dateien, postet nicht.**

**Argument:** die Social-Idee / das Thema (ein Satz oder ein kurzer Brief), optional die Kanäle.

Ablauf:
1. Lege den Auftragsordner `projects/<ORDER-ID>-<slug>/` an (= `projektOrdner`) mit dem
   Abteilungs-Unterordner `projects/<ORDER-ID>-<slug>/SocialMedia/` (= `abteilungsOrdner`) und
   initialisiere `state/project-state.json` (`workflow: social-factory`, `phase: init`,
   `modus` gesetzt: `standalone` bei rohem Thema, `zulieferer` wenn Marketing vorlief und
   `messaging-decisions.md` mitgegeben wird; `trendRecherche` gesetzt: Default `true` (Websuche
   nach aktuellen Trends vor dem Brainstorming), `false` bei Mini-/Offline-Aufträgen;
   `projektOrdner` + `abteilungsOrdner` gesetzt).
2. Übergib die Kontrolle an den `socialmedia`-Orchestrator (`agents/socialmedia.md`).
3. Der Orchestrator fährt die Pipeline aus `workflows/social-factory.md`: bei `trendRecherche` läuft
   zuerst der `trend-scout` (Websuche → `docs/trends.md`), dann der `content-lead`; hält am **einen**
   Gate (Ideen-Gate), eskaliert nach 2 Gestaltungs-Schleifen am Gate bzw. 2 maschinellen Rework-Läufen.

Der Command startet **ausschließlich den Orchestrator** — keine Fachlogik hier.

**Hinweis Verkettung:** Der **CEO** schaltet SocialMedia (falls Text/Positionierung nötig ist)
**nach** Marketing: `… → Marketing → SocialMedia`, und reicht `messaging-decisions.md` per Datei
weiter. SocialMedia erbt Positionierung + Voice & Tone **read-only** und ordert **nie** direkt bei
Marketing. Reines Social ohne Marketing = `modus: standalone` (der `content-lead` leitet die
Richtung selbst ab). SocialMedia ist **terminal**: die fertigen Posts gehen zurück an Benedikt.
