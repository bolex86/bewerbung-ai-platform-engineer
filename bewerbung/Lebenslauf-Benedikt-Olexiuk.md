# Benedikt Olexiuk

Software Engineer · Dipl.-Inf. (FH)

- **Nationalität:** deutsch
- **Web:** github.com/bolex86 · [github.com/bolex86/bewerbung-ai-platform-engineer](https://github.com/bolex86/bewerbung-ai-platform-engineer)

## Profil

Software Engineer mit 16 Jahren Erfahrung in C#/.NET. An der Universität St.Gallen (HSG) treibe ich die Claude-Automatisierung im Entwicklungsteam voran: mit Commands für Claude Code und einem Piloten, in dem KI-Agents auf Kubernetes Work Items bis zum geprüften Pull Request bearbeiten. Seit 2021 entwickle und betreibe ich dort Webanwendungen für über 10 000 Studierende und über 3 000 Mitarbeitende, vom Backend bis zu Deployment, Monitoring und Bereitschaftsdienst. Zuvor entwickelte ich bei Avira Client-Software für über 30 Millionen Nutzer.

## Berufserfahrung

### Software Engineer

Universität St.Gallen (HSG) · 2021-01 – heute · St.Gallen, CH

- KI-Agents für das Team IT-AM, als Pilot lokal auf Kubernetes in Docker Desktop: Tags am Work Item in Azure DevOps starten Agents, die planen, programmieren und reviewen, bis ein Pull Request bereitliegt.
- Aufbau des Piloten: isolierter Kubernetes-Job je Agent, Steuerung per Skript ohne KI, Helm, Rechte je Rolle, NetworkPolicy, Tokens und Kosten in jedem Agent-Kommentar; Planfreigabe und Merge nur durch Menschen.
- Einführung zahlreicher Commands für Claude Code im Team, darunter /bug-team und /story-team: Ein starkes Modell plant und prüft, schnellere Modelle schreiben Code und Tests.
- Laufende Arbeit an «Managed Agents», einer Plattform für Agent-Workflows; Konzept mit Workflows als YAML, MCP-Katalog, später weiteren Modellanbietern, Egress-Allowlist und Bedrohungsmodell für Prompt Injection.
- Entwicklung einer internen Applikation für das KI-Management.
- Entwicklung und Betrieb der Anwendungen für Studierende, Dozierende und Mitarbeitende unter apps.unisg.ch: C#/.NET-Backend, Angular-Frontend, SQL Server und PostgreSQL, Reporting.
- Betrieb der Dienste in Containern auf Kubernetes/OpenShift; Build und Deployment über CI/CD-Pipelines in Azure DevOps; Automatisierung wiederkehrender Aufgaben mit PowerShell.
- Überwachung der Produktion mit Grafana und Prometheus, Log-Analyse in Kibana; Teilnahme am Bereitschaftsdienst im Produktivbetrieb.
- Mitwirkung an Architektur- und Technologieentscheiden im Scrum-Team.
- Teamentwickler bei Atlas (Prüfungsplanung, Noteneingabe, Merkblätter, Studierendenverwaltung), Compass (Studierendenportal) und der Online-Studienbewerbung.

**Grösse:** über 10 000 aktive Studierende · über 3 000 Mitarbeitende

**Stack:** C#/.NET, Angular, SQL Server, PostgreSQL, Docker, Kubernetes/OpenShift, Helm, Azure DevOps, Claude Code, Grafana, Prometheus, Kibana, PowerShell

### Software Engineer C#/.NET

FPT Systems GmbH · 2019-10 – 2020-12 · Amtzell, DE

- Planung, Entwicklung und Einführung eines Flottencontrollers für ein fahrerloses Transportsystem in Schüttgutanlagen: Routen, Fahrzeugüberwachung, Fehlerbehandlung (C#/.NET, WPF, REST/JSON, OPC UA).
- Weiterentwicklung einer Add-in-basierten Anlagensteuerung (VB.NET) und Entwicklung eines neuen Installers.
- Aufbau von CI-Pipelines in Azure DevOps; Betreuung von Werkstudierenden und Auszubildenden.

### Software Engineer C#/.NET, JavaScript

Avira Operations GmbH & Co. KG · 2014-01 – 2019-10 · Tettnang, DE

- Entwicklung des Avira Connect Client: Windows-Dienst in C#/.NET mit WPF- und AngularJS-Oberfläche, Kommunikation mit dem Backend über REST und WebSockets.
- Entwicklung eines Localisation-Frameworks, das die Ladezeit der Oberfläche von rund 5 s auf rund 1 s senkte; dazu Message Broker (Named Pipes) und A/B-Test-Bibliothek, verteilt über NuGet und npm.
- Spezifikationen und ein plattformübergreifender Research-Prototyp (AngularJS, Cordova).
- Zwei Jahre Scrum Master; Mitglied der internen Windows-Kompetenzgruppe.

**Grösse:** über 30 Millionen aktive Nutzer

### Software Engineer C#/.NET

Progsign GmbH · 2010-10 – 2014-01 · Kempten, DE

- Entwicklung mehrschichtiger Systeme und Webanwendungen (ASP.NET MVC) für Kunden, z. B. ein Reporting- und Rechnungssystem für die Entsorgungsbranche (Oracle, später SQL Server, T-SQL).
- Spezifikationen und Kostenschätzungen; Schulungen in Scrum und testgetriebener Entwicklung.

## Kenntnisse

- **KI-Entwicklung:** Claude Code (Commands, Agents in Containern), Anthropic API / Agent SDK, Multi-Agenten-Workflows mit Freigabe-Gates
- **Plattform & CI/CD:** Docker, Kubernetes/OpenShift, Helm, CI/CD mit Azure DevOps, PowerShell-Automatisierung, Bereitschaftsdienst im Produktivbetrieb
- **Entwicklung:** C#/.NET (16 Jahre), ASP.NET Core und MVC, REST/JSON-APIs, Angular, TypeScript/JavaScript, WPF; Python, React (Grundkenntnisse)
- **Datenbanken:** SQL Server, PostgreSQL, T-SQL; früher Oracle, SQLite, LiteDB, MongoDB
- **Monitoring & Logs:** Grafana, Prometheus, Kibana
- **Methoden:** Scrum (zwei Jahre Scrum Master), TDD, Clean Code, SOLID, KISS, IoC

## Eigene Projekte

### SwissEntry

Gründer & Entwickler · swiss-entry.ch · live, DE/EN

- Umzugsplaner für Menschen, die in die Schweiz ziehen; live auf Deutsch und Englisch.
- Von mir konzipiert, entwickelt und betrieben, einschliesslich des Produktivdienstes.

**Stack:** ASP.NET Core Web API, Blazor WebAssembly, PostgreSQL, Docker

### BOLEX

Gründer & Entwickler · Privates Projekt · laufend

- Multi-Agenten-System auf Basis von Claude Code: Orchestratoren verteilen die Arbeit an spezialisierte Agents, mit Freigabe-Gates und Modellwahl je Agent.
- Repo zu dieser Bewerbung: [github.com/bolex86/bewerbung-ai-platform-engineer](https://github.com/bolex86/bewerbung-ai-platform-engineer)

**Stack:** Claude Code, Spezifikationen als Single Source of Truth

## Ausbildung

### Dipl.-Inf. (FH), Informatik

Fachhochschule Isny · 2006-10 – 2010-10 · Isny, DE

### Assistent für Informations- und Kommunikationstechnik

NTA Isny · 2004-10 – 2006-10 · Isny, DE

## Sprachen

- **Deutsch:** Muttersprache
- **Englisch:** Gut, in Wort und Schrift (B2)

## Weiterbildung

- **Konferenzen:** BASTA! 2026 (Schwerpunkt AI Engineering), Continuous Lifecycle Conference (CLC)
- **Schulungen:** Früher: Scrum-Master-Schulung; Schulung in testgetriebener Entwicklung (TDD)

## Interessen

- **Sport:** Früher Leiter der Tischtennisabteilung Oberreute; Fussball, Radfahren, Schwimmen
