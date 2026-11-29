# Maaltijdplanner card

Weekmenu voor het avondeten in Home Assistant, met een automatische boodschappenlijst en een receptendatabase die aangroeit via een AI-taak.

## Installatie (HACS)

HACS → ⋮ → Eigen repositories → deze repository toevoegen als type **Dashboard** → installeren.

## Configuratie

```yaml
type: custom:maaltijdplanner-card
title: Weekmenu
menu_entity: todo.weekmenu
shopping_entity: todo.boodschappen
recipe_entity: todo.recepten
ai_entity: ai_task.google_ai_task
ai_fallback_entity: ai_task.tweede_ai_taak   # optioneel
default_persons: 2
# optioneel, dit zijn de standaardwaarden:
avoid_entity: input_text.maaltijd_liever_niet
wishes_entity: input_text.maaltijd_wensen
```

Benodigd: drie Local To-do-lijsten (weekmenu, boodschappen, recepten) en optioneel een AI-taak-entiteit (bv. Google Gemini).
