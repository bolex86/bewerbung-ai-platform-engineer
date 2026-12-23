# Lokale Regel: Determinismus für Unit-Tests (Pure Functions, No Date/Random)

Appliziert auf alle Algorithmen oder Funktionen, die durch Unit-Tests verifiziert werden, speziell bei Performance-kritischem Code.

## Das Problem: Non-Deterministische Funktionen sind nicht unit-testbar

Wenn eine Funktion `Math.random()`, `Date.now()`, oder implizite Zustände nutzt, ist jeder Test-Lauf ein Glücksspiel:

```typescript
// FALSCH:
function rankSentences(sentences: string[]): string[] {
  const scored = sentences.map(s => ({ score: computeScore(s) + Math.random() }));
  return scored.sort((a, b) => b.score - a.score).map(x => x.text);
  // Nächster Lauf: anderes Ranking. Test flaky.
}
```

## Lösung: Pure Functions ohne extern sichtbare Zustandsabhängigkeit

### 1. Keine Math.random — dafür Index-Tiebreak (Determinismus)

```typescript
// RICHTIG:
function rankSentences(sentences: string[]): string[] {
  const scored = sentences.map((s, idx) => ({
    score: computeScore(s),
    originalIndex: idx,  // ← deterministischer Tiebreak
  }));
  
  return scored
    .sort((a, b) => {
      const scoreDiff = b.score - a.score;
      if (scoreDiff !== 0) return scoreDiff;
      return a.originalIndex - b.originalIndex;  // ← Tiebreak
    })
    .map(x => x.text);
  // Immer das gleiche Ranking für die gleiche Input-Sequenz.
}
```

### 2. Keine Date/Zeitabhängigkeit

```typescript
// FALSCH:
function getTopN(items, n) {
  // Falls timeout-abhängig:
  if (Date.now() > deadline) { /* weiche Sache */ }
}

// RICHTIG:
// Timeout-Logik ist Callers Job, nicht der Funktion.
// Die Funktion selbst ist zeitlos.
```

## "settled"-Flag-Pattern für Race-Conditions (Event vs. Timeout)

Kann eine Auflösung von **mehreren Quellen** kommen (z. B. `onMessage`-Event ODER Timeout), sorgt ein Flag für **genau eine Auflösung**:

```typescript
// popup.ts
const EXTRACTION_TIMEOUT_MS = 8000;

async function getSummary() {
  let settled = false;  // ← Gatekeeper

  return Promise.race([
    // Quelle 1: Event (Content-Script Antwort)
    new Promise((resolve) => {
      chrome.runtime.onMessage.addListener((msg) => {
        if (!settled) {
          settled = true;
          resolve(msg);
        }
      });
    }),

    // Quelle 2: Timeout
    new Promise((resolve) => {
      setTimeout(() => {
        if (!settled) {
          settled = true;
          resolve({ ok: false, error: 'timeout' });
        }
      }, EXTRACTION_TIMEOUT_MS);
    }),
  ]);
}
```

Ohne Flag würde der erste Auslöser reinlaufen, danach könnte der zweite nochmal aufrufen.
Mit Flag: die erste Quelle gewinnt, die zweite tritt ins Leere.

## Implementation Checklist

- [ ] Ranking/Scoring-Funktionen nehmen nur Daten als Parameter (kein `globalThis`, kein Side-Effects)
- [ ] Tie-Breaks: Original-Index, nicht zufällig
- [ ] Unit-Tests: erwarten das **gleiche Ergebnis** bei gleichem Input (bitidentisch)
- [ ] Race-Conditions (Events + Timeouts): `settled`-Flag vor jeder Auflösung prüfen
- [ ] Keine Abhängigkeit von `Math.random()` oder `Date.now()` im Core-Algorithmus
- [ ] Performance-kritischer Code: lokal Benchmarks (Worst-Case + Budget-Vergleich) fahren

## Warum es zählt

- Flaky Tests sind kostenloss und zerstören das Vertrauen in die Suite.
- Deterministische Unit-Tests sind **beweis einer Logik**, nicht eines Glücksfalls.
- Die Funktion wird per Datenfluss überprüfbar — nicht per Hoffnung.
