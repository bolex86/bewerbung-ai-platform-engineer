# /release — Release auslösen

Löst die Release-Phase für ein Projekt aus, das die Qualitätsphase bestanden hat.

**Vorbedingung:** `phase == release` und alle Gates außer Release freigegeben.

Ablauf:
1. Der Orchestrator holt das **Release-Gate** bei Benedikt ein (außenwirksam, irreversibel).
2. Nach Freigabe: `spawn release` (Versionierung, Release Notes, Tagging, Deployment).
3. `phase = fertig`; Rückmeldung an den CEO / Firmen-State.

Startet ausschließlich den Orchestrator.
