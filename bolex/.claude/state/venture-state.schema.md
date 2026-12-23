# Schema: `venture-state.json` / `venture-archiv.json`

Single-Writer: **CEO**. Ablauf: `.claude/process/venture.md`. Kein anderer Agent schreibt diese Dateien —
Leads und `stratege` schreiben nur ihre Dateien unter `ventures/<VENTURE-ID>-<slug>/`.

## `venture-state.json` (live, schlank)

```jsonc
{
  "aktivesVenture": null | Venture,     // höchstens eines
  "naechsteVentureNr": 1,               // → VENTURE-001, VENTURE-002, …
  "archivPfad": ".claude/state/venture-archiv.json",
  "archivierteVentures": [              // nur Einzeiler-Referenzen
    { "id": "VENTURE-001", "titel": "…", "status": "gestoppt", "ordner": "ventures/VENTURE-001-…" }
  ]
}
```

## `Venture`

```jsonc
{
  "id": "VENTURE-001",
  "titel": "Mehr Nutzer für Plattform X",
  "ziel": "<Benedikts Ziel, wörtlich>",
  "erfolgskriterium": "<messbar, mit Benedikt geklärt — z. B. '500 registrierte Nutzer bis 2026-12-31'>",
  "ordner": "ventures/VENTURE-001-<slug>",
  "angelegt": "YYYY-MM-DD",
  "status": "aktiv",                    // aktiv | ziel-erreicht | budget-aufgebraucht | gestoppt
  "budget": {
    "waehrung": "EUR",
    "gesamt": 50.00,
    "freigegeben": 0.00,                // Summe aller freigegebenen, noch nicht gemeldeten Ausgaben
    "ausgegeben": 0.00,                 // Summe aller von Benedikt gemeldeten echten Ausgaben
    "frei": 50.00                       // = gesamt − ausgegeben − freigegeben  (nie < 0)
  },
  "kassenbuch": [                       // nur echte Ausgaben, keine Token
    {
      "nr": 1,
      "runde": 1,
      "massnahme": "M1",
      "zweck": "Domain example.de, 1 Jahr",
      "geplant": 3.00,                  // Betrag laut freigegebenem Plan
      "ist": null,                      // von Benedikt gemeldeter Betrag (null = noch nicht gemeldet)
      "status": "freigegeben",          // freigegeben | ausgegeben | verfallen
      "freigabe": "Plan-Gate Runde 1, YYYY-MM-DD",
      "beleg": "ventures/VENTURE-001-…/belege/001-domain.md"   // optional
    }
  ],
  "kennzahlen": [                       // von Benedikt gemeldet, je Runde
    { "runde": 1, "datum": "YYYY-MM-DD", "werte": { "nutzer": 120, "umsatz": 0 }, "quelle": "Benedikt" }
  ],
  "benediktAufgaben": [
    {
      "id": "A-1-01",                   // A-<runde>-<lfd>
      "runde": 1,
      "massnahme": "M1",
      "aufgabe": "Instagram-Konto @… anlegen",
      "betrag": null,                   // falls die Aufgabe eine Ausgabe ist → Kassenbuch-Nr. in "kassenbuchNr"
      "kassenbuchNr": null,
      "status": "offen",                // offen | erledigt | verworfen
      "rueckmeldung": null              // Benedikts Ergebnis (Text, Zahl, Betrag)
    }
  ],
  "runden": [
    {
      "nr": 1,
      "phase": "lagebild",              // lagebild | brainstorming | priorisierung | plan-gate | umsetzung | rundenabschluss | abgeschlossen
      "gestartet": "YYYY-MM-DD",
      "ordner": "ventures/VENTURE-001-…/runde-1",
      "beitraege": [],                  // Pfade der Brainstorm-Beiträge
      "plan": null,                     // Pfad plan.md (vom stratege)
      "gewaehlt": [],                   // vom Plan-Gate freigegebene Maßnahmen, z. B. ["M1", "M3"]
      "planGate": null,                 // "freigegeben YYYY-MM-DD — <Benedikts Korrekturen, kurz>"
      "auftraege": [                    // je Maßnahme ein (oder mehrere) normale Aufträge, nacheinander
        { "massnahme": "M1", "orderId": null, "status": "geplant" }   // geplant | aktiv | fertig | abgebrochen
      ],
      "fehlendeFaehigkeiten": [],       // vom stratege gemeldet; nur Notiz, kein Auto-Bau
      "aufgabenliste": null,            // Pfad aufgaben-benedikt.md
      "abgeschlossen": null
    }
  ],
  "abschlussbericht": null              // Pfad, sobald geschrieben
}
```

## Invarianten (prüft der CEO bei jeder Änderung)

1. `budget.ausgegeben + budget.freigegeben ≤ budget.gesamt` — sonst **keine** Freigabe.
2. Eine Kassenbuch-Zeile entsteht **nur** am Plan-Gate (mit Betrag aus dem Plan) oder durch eine
   ausdrückliche Einzel-Freigabe Benedikts. Meldet Benedikt einen höheren Ist-Betrag als geplant,
   ist die Differenz eine **neue Ausgabe** → erneut Benedikts OK, Invariante 1 prüfen.
3. Höchstens eine Runde mit `phase` ≠ `abgeschlossen`.
4. Höchstens ein `aktivesVenture`.

## `venture-archiv.json`

`{ "ventures": [ <vollständiges Venture-Objekt>, … ] }` — beim Abschluss verschiebt der CEO das
ganze Objekt hierher und lässt in `venture-state.json` nur die Einzeiler-Referenz.
