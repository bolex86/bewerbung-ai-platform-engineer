# Messaging-Decisions: <Projektname>

> **Der bindende Vertrag** des Marketings. Vom `documentation`-Agenten geschrieben,
> vom Orchestrator eingefroren. **Marketing besitzt dieses Dokument.** Bei verketteten
> Aufträgen erben SocialMedia (Messaging) und Development (`copy/`) es **read-only** — sie
> adoptieren es, erfinden es nicht neu. Analog zum `design-decisions.md` bei DesignSystem.

- **Auftrag:** <ORDER-ID>
- **Modus:** <standalone / zulieferer>
- **Stand:** <YYYY-MM-DD> · Strategie-Gate freigegeben: <ja/nein/übersprungen>

## 1. Positionierung
- **Zielgruppe/Persona:** <…>
- **Positioning-Statement:** *„Für <X>, die <Y> wollen, ist <Produkt> das <Z>, weil <Grund>."*
- **Kern-Entscheidung:** <warum diese Positionierung die Zielgruppe trifft — kurz>

## 2. Kernbotschaft
- **Eine** zentrale Botschaft (der rote Faden aller Copy).

## 3. Voice & Tone
> Die **verbale** Markenstimme. Muss zur geerbten Marken-Mood (DesignSystem `design-decisions.md`)
> passen. **Marketing besitzt Voice & Tone; DesignSystem besitzt die (visuelle) Mood.**
- Tonalität (z. B. direkt/warm/sachlich), Ansprache (du/Sie), Wortwahl-Do/Don't.

## 4. Value Props + Beweispunkte
| Value Prop | Beweispunkt (Zahl/Referenz/Merkmal) |
|------------|--------------------------------------|
| <…> | <…> |

> Jede in der Copy verwendete Behauptung stützt sich auf einen Beweispunkt hier.

## 5. Einwände + Antworten
| Einwand der Zielgruppe | Antwort in der Copy |
|------------------------|---------------------|
| <…> | <…> |

## 6. Slot-Contract (eingefroren)

> Die **autoritative, vollständige** Liste der Copy-Slots + ihrer Längen-Constraints. Der
> `copywriter` prüft `copy.json` in seiner Selbstvalidierung gegen genau diese Liste. Bei verketteten Aufträgen
> **entspricht die Slot-Liste dem DOM-Contract** aus DesignSystems `design-decisions.md`
> (`data-testid`); bei standalone deklariert Marketing sie hier selbst.

| Slot | Inhaltstyp | Längen-Constraint | Quelle |
|------|-----------|-------------------|--------|
| `<slot-name>` | Headline / Subline / Body / CTA / … | ≤ N Zeichen | DOM-Contract / standalone |

## 7. Go-to-Market (Kurzverweis)
- Kanal-Mix + Funnel + KPIs: siehe `gtm-plan.md`.

## 8. Konsum-Hinweis (bei modus=zulieferer)
- **Development:** `copy/copy.json` — Copy in die DOM-Slots einsetzen, **nicht** selbst texten.
- **SocialMedia:** Positionierung + Voice & Tone + Slot-Contract read-only adoptieren; plattform-
  native Posts daraus ableiten; Kanal-Reihenfolge aus `gtm-plan.md`.
