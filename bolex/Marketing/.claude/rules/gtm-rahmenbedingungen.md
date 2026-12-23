# Regel: GTM ohne erfundene Infrastruktur

**Geltung:** Alle GTM-Aufträge, insbesondere für statische oder begrenzt-technische Werke (Landingpages, brochure-Sites, E-Mail-Serien ohne Automation).

## Kernprinzip

Ein GTM-Plan darf **keine Infrastruktur voraussetzen, die das Werk nicht hat.** Statt vermeintliche 
Funnels zu erfinden, dokumentiert der GTM-Planner explizit die **tatsächlichen Rahmenbedingungen** 
und legt Kanäle und Funnel-Schritte **daran aus**.

## Muster

- **Kein Backend/CRM:** Kein automatisierter Nurture- oder Drip-Funnel. Stattdessen: manueller 
  Nachfass (E-Mail-Sequenz as Static Asset, nicht Trigger-basiert).
- **Kein Lead-Capture-Formular:** Kein Opt-In-Gate. Stattdessen: mailto-Link, Kontaktformular, 
  oder externe Plattform (z. B. Calendly).
- **Statische Landingpage:** Conversion ist eine Aktion (Button-Klick), kein Backend-Event. 
  KPI-Tracking erfordert GTM-Integration (Google Analytics, nicht Proprietary CRM).

## Dokumentation

Im `gtm-plan.md` ist Abschnitt 1 oder 2 eine **Constraints-Sektion**, die festlegt:
- Welche Infrastruktur das Werk bietet (Backend? Auth? Lead-Capture? CRM?)
- Welche Kanäle und Funnel-Schritte möglich sind
- Welche Schritte manuell bleiben oder externe Tools brauchen

Diese Sektion verhindert, dass Konsumenten (SocialMedia, Development, Benedikt) 
Automatisierungskanäle annehmen, die es nicht gibt.

## Beispiel-Rahmenbedingung

> Das Werk ist eine statische Landingpage ohne Backend und ohne Lead-Capture-Infrastruktur.  
> Der Funnel ist daher rein organisch-geprägt (Social, SEO) mit optionalem manuellem E-Mail-Nachfass 
> (externe Plattform oder manuell versandte Sequenz). Paid Retargeting ist möglich (GTM-Pixel), 
> ein Nurture-Funnel nicht.
