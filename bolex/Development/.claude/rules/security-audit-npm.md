# Lokale Regel: npm audit — Dev-Toolchain vs. Bundle Findings trennen

Appliziert auf alle Projekte mit `npm` Abhängigkeiten und Security-Gate vor Release.

## Das Problem: Dev-Toolchain-Rauschen blockiert Release fälschlich

Eine typische Modern-Stack-Toolchain (TypeScript, Bundler, Test-Runner, Linter) sammelt sich über transitive Dependencies zu vielen Findings auf:

```
npm audit
│
├─ esbuild (dev)
│  └─ some-transitive-deep-dep (critical ReDoS)  ← im dev-Build, **nicht** im ausgelieferten Bundle
├─ vitest (dev)
├─ playwright (dev)
└─ @resvg/resvg-js (dev)
```

Ohne Trennung sieht man 16 Findings (1 low/7 moderate/4 high/4 critical), obwohl **keines davon im Bundle landet**. Release wird fälschlich blockiert.

## Lösung: Zweistufiges Audit

### 1. Bundle-Findings (Sicherheits-kritisch)

```bash
npm audit --omit=dev --omit=optional
```

Prüft nur **Runtime-Dependencies**, die tatsächlich verschifft werden.

**Decision Rule:**
- Critical/High im Bundle → **blockiert Release**. Muss vor Auslieferung behoben sein.
- Moderate im Bundle → **dokumentieren, Rework-Entscheidung treffen** (Bump, Alternative, Risk-Acceptance).

### 2. Voll-Audit (informativ)

```bash
npm audit
```

Informiert über Schwächen in der **Dev-Toolchain** (nötig für Entwicklungs-Umgebung).

**Decision Rule:**
- Critical/High in Dev → **nicht Release-blockierend**, aber vor nächster neuer Dependency prüfen.
- Empfehlung: regelmäßiger Bump als CI-Task (nicht als Gate).

## Spezialfall: Transitive Dependencies im Bundle

Manchmal zieht eine Runtime-Dep eine kritische transitive Dev-Dep:

```json
{
  "dependencies": {
    "@mozilla/readability": "^0.5.0"
  },
  "devDependencies": {
    "vitest": "*"  // → transitive dep mit ReDoS
  }
}
```

**Wenn** `readability` selbst kritisch (z. B. ReDoS), **dann** ist es ein echtes Bundle-Finding.
**Wenn** das ReDoS-Risiko nur in einem Dev-Tool liegt, das nicht ausgeliefert wird, ist es rauschen.

### Test: Lädt das Bundle die Dep?

```bash
# 1. Lass den Bundler laufen:
npm run build

# 2. Prüf die dist-Datei(en):
grep -r "@mozilla/readability" dist/

# 3. Größe-Prüfung (optional):
wc -c dist/bundle.js
# Wenn die Dep-Größe ~0, ist sie nicht im Bundle.
```

## Implementierung

### im Projekt-Setup (package.json Scripts)

```json
{
  "scripts": {
    "audit": "npm audit",
    "audit:bundle": "npm audit --omit=dev --omit=optional",
    "verify": "npm run build && npm run audit:bundle && npm test"
  }
}
```

### im Security-Review (vor Release)

1. Lauf `npm audit:bundle` → **muss Clean sein** (oder High/Moderate Findings dokumentiert)
2. Lauf `npm audit` (informativ) → log sammeln, aber **nicht** blockierend
3. Prüf Readability: Bump nötig? (aktueller Stand: ^0.5.0 konservativ, ^0.6.0 mit Typecheck-Anpassung)

### CI/CD Gate (Empfehlung)

```yaml
# .github/workflows/verify.yml (Beispiel)
- name: Security Audit (Bundle only)
  run: npm audit --omit=dev --omit=optional
  # Fails on any Finding — blockiert den Build
```

## Warum das zählt

- Die Abteilung kann schneller iterieren (nicht durch Dev-Dep-Reigen blockiert).
- Security-Gate bleibt ehrlich: nur echte Risiken blockieren.
- Release-Entscheidungen werden transparent (Findings documented, Risk-Acceptance explizit).

## Kontext: Kundenpräferenz

Benedikt bevorzugt Transparenz über "alles Grün auf dem Dashboard" — wenn ein Finding besteht, wird es dokumentiert und begründet, nicht versteckt.
