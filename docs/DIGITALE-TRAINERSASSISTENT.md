# SKE Girls – de digitale trainersassistent

## Doel
Eén centrale, gebruiksvriendelijke werkplek voor de trainers en sportieve staf van SKE Girls. De applicatie ondersteunt de dagelijkse ploegwerking, zonder bestaande evaluatiegegevens of de huidige evaluatiewerking te beschadigen.

## Uitgangspunten
- Clubidentiteit: SKE Girls, geel en blauw.
- Nederlands als standaardtaal.
- Mobile-first: bruikbaar op smartphone naast het veld.
- Trainers zien alleen de ploegen en speelsters die aan hen zijn toegewezen.
- Beheerfuncties zijn uitsluitend zichtbaar voor beheerders.
- Bestaande evaluaties blijven behouden en worden niet ongevraagd aangepast.
- Nieuwe modules worden afzonderlijk opgebouwd en pas gekoppeld na controle.

## Modules

### 1. Startdashboard
- Persoonlijk overzicht voor de ingelogde trainer.
- Snelle toegang tot de toegewezen ploegen en speelsters.
- Aankomende trainingen, wedstrijden en openstaande acties.
- Admin-dashboard met globaal overzicht.

### 2. Team- en speelstersbeheer
- Ploegen, trainers en speelsters beheren.
- Trainers aan één of meerdere ploegen koppelen.
- Een speelster kan door meerdere trainers opgevolgd worden.
- Rollen: beheerder en trainer.

### 3. Evaluaties
- Behoud van de bestaande evaluatiewerking.
- Twee vaste evaluatiemomenten: december 2026 en juni 2027.
- Evaluaties, aandachtspunten en gesprekvoorbereiding.
- Aanwezigheden voor trainingen en wedstrijden met automatische percentages.
- Individuele PDF-fiches en overzicht per trainer.

### 4. Trainingsplanner
- Trainingen per ploeg en datum voorbereiden.
- Oefeningenbibliotheek met doel, organisatie, materiaal, coaching en variaties.
- Trainingssessies samenstellen en bewaren.
- Trainingsinhoud delen met andere trainers.

### 5. Wedstrijdvoorbereiding
- Wedstrijdselectie en praktische afspraken.
- Opstelling en posities.
- Wedstrijdnotities en aandachtspunten.
- Nabespreking met leerpunten.

### 6. Veldindeling
- Afzonderlijke adminmodule.
- Teams verdelen over kwart-, half- en volledige terreinen.
- Kleedkamers toewijzen en conflicten voorkomen.
- Printbaar overzicht.

### 7. Aanwezigheden
- Trainingen en wedstrijden apart registreren.
- Aanwezig, afwezig en eventueel verontschuldigd.
- Automatische totalen en percentages.
- Hergebruik in evaluatiefiches en gesprekvoorbereiding.

### 8. Documenten en communicatie
- Club- en ploegdocumenten centraal bewaren.
- Trainersdocumenten en praktische afspraken.
- Later: meldingen en gerichte communicatie per ploeg.

## Technische aanpak
- De bestaande GitHub-repository en huidige evaluatie-app blijven de basis.
- Nieuwe schermen worden eerst als afzonderlijke modules ontwikkeld.
- De bestaande Supabase-authenticatie en database worden pas hergebruikt nadat tabellen, policies en rollen gecontroleerd zijn.
- Geen geheime sleutels of service-role keys in de publieke repository.
- Elke databasewijziging krijgt een gecontroleerde migratie en passende Row Level Security.
- Voor livegang worden login, trainerrechten, adminrechten, mobiel gebruik en bestaande evaluaties getest.

## Bouwvolgorde
1. Inventariseren en veilig afbakenen van de bestaande applicatie.
2. Nieuwe startpagina en navigatie voor de trainersassistent.
3. Dashboard op basis van bestaande login en rol.
4. Trainingsplanner en oefeningenbibliotheek.
5. Wedstrijdvoorbereiding.
6. Aanwezigheden en rapportage, met behoud van bestaande evaluatiegegevens.
7. Veldindeling en documentenbeheer integreren.
8. Testen met beheerder en verschillende traineraccounts.

## Belangrijke afspraak
De bestaande evaluatieformulieren, gegevens, rechten en database worden niet gewijzigd tenzij dit expliciet nodig is en vooraf gecontroleerd werd. De trainersassistent wordt stap voor stap uitgebreid.
