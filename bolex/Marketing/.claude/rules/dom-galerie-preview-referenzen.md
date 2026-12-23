# Regel: Galerie-Primitive in der Preview-Referenzen-Sektion

**Geltung:** Alle Landingpages und Multi-Slot-Werke, die von DesignSystem generische 
Galerie-Primitive erben (button-primary, button-secondary, card, badge, …).

## Hintergrund

Der DOM-Contract eines Werks unterscheidet:
1. **Generische Primitive:** UI-Komponenten ohne feste Position (button, card, badge, …) — 
   gehören zur Design-Tokens-Dokumentation des DesignSystems
2. **Spezifische, eingebettete Slot-IDs:** Konkrete Slots im Seitenfluss mit eindeutiger 
   Funktion und data-testid (hero-cta-primary, audience-card-1-title, …)

## Constraint: Ein Element, ein data-testid

Ein HTML-Element kann **nur einen** `data-testid` tragen. Generische Primitive (die ohne 
Positionskontext nutzbar sein sollen) und spezifische Slot-Slots können daher **nicht zusammen 
in derselben Instanz** leben.

## Muster: Referenzen-Sektion in der Preview

Die `index.html`-Preview erhält eine **zusätzliche, abgetrennte Referenzen-Sektion** (z. B. 
nach dem Fußbereich oder in einem `<details>`-Element), die **nur** die generischen Primitive 
rendert — zur Orientierung für Reviewer, ohne dass sie Seitenfluss oder Slot-Testids beeinflussen.

## Beispiel-Struktur

```html
<!-- Hauptseite mit data-testids -->
<main>
  <h1 data-testid="hero-headline">…</h1>
  <button data-testid="hero-cta-primary">…</button>
  …
</main>

<!-- Referenzen-Sektion: nur für Orientierung -->
<section aria-label="Design-Primitive Referenz" style="border-top: 2px solid #eee; margin-top: 4rem; padding-top: 2rem;">
  <h2>Design-Primitive</h2>
  <button class="button button-primary">Button Primary</button>
  <button class="button button-secondary">Button Secondary</button>
  <div class="card">…</div>
  …
</section>
```

Diese Sektion wird **nicht** zur Verifikation herangezogen und trägt nicht zu den 27 Slot-Testids bei.

## Implikation für Marketing-Agenten

- **preview-builder:** Prüft in seiner Selbstvalidierung, ob Primitive und Slots getrennt sind;
  legt die Referenzen-Sektion an und zählt dabei **nur** die Slot-Testids in `<main>`, ignoriert
  die Referenzen-Sektion (Primitive vs. Slots getrennt halten).
- **documentation:** Erklärt im `messaging-decisions.md` §2 Primitive vs. Slot-Slots, 
  damit Konsumenten nicht verwirrt sind.
