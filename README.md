# Predbat Visual Timeline Card

An unofficial, full-width Home Assistant dashboard card inspired by the native Predbat plan timeline. Dark charcoal with subtle teal accents.

## Dashboard Preview

### Plan Timeline

![Predbat Plan Timeline](predbat-timeline.png)

### Upcoming Actions

![Predbat Upcoming Actions](predbat-upcoming-actions.png)

## Features

- Live plan timeline and colour-coded battery SoC forecast
- Charge, hold, demand, export and freeze blocks; event indicators for Power Down, Power Up and other events when supplied by Predbat
- Upcoming actions, targets, planning rates and expandable detailed plan
- Responsive layout, read-only operation, no ApexCharts or extra template sensors required for the timeline

## Requirements

- Home Assistant 2026.11 or newer (tested on the author's installation).
- A working [Predbat](https://github.com/springfall2008/batpred) installation exposing `predbat.plan_html` with a populated `raw.rows` forecast.
- No Button Card dependency for v2.
- Local Home Assistant time and configurable currency formatting from v2.1.0. Previous v2 releases were tested on the author's Sigenergy system on desktop and iPhone; GivEnergy Hybrid Gen 2 compatibility has also been reported by a user.

## Installation (v2)

[![Open your Home Assistant instance and open a repository in the Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=peterbuch4&repository=predbat-visual-timeline&category=plugin)

This repository is included in the default HACS catalogue. No custom repository needs to be added.

1. Open Home Assistant Marketplace (HACS) and search for **Predbat Visual Timeline Card**, or use the button above.
2. Download the card and refresh your browser.
3. Edit your dashboard, select **Add card**, search for **Predbat Visual Timeline**, and save. In a Sections view, use a wide section.

For manual installation, download `predbat-visual-timeline.js` from the desired v2 release, place it in `/config/www/` and add `/local/predbat-visual-timeline.js` as a JavaScript module in Settings → Dashboards → Resources. Refresh the browser. Do not register both the manually installed and Marketplace copies of this module.

The minimal manual card configuration is:

```yaml
type: custom:predbat-visual-timeline
```

## Optional configuration

Use the visual editor to choose optional battery state of charge (%), total battery capacity (kWh), a savings sensor override, currency and time zone. Leave battery settings on Automatic (Predbat) to use forecast values. Choose actual total capacity, not remaining energy or cumulative consumption. The equivalent YAML is:

```yaml
type: custom:predbat-visual-timeline
battery_soc_entity: sensor.your_battery_soc
battery_capacity_entity: sensor.your_battery_capacity_kwh
savings_entity: sensor.your_daily_savings
time_zone: Europe/Paris
currency: EUR
```

Omit any unused optional settings. The card is read-only and does not control Predbat or the inverter.

### Time zone and currency

By default, timestamps use Home Assistant's configured IANA time zone, falling back to the plan's time zone or the browser if unavailable. Choose a different time zone in the visual editor or set `time_zone: Europe/Paris` in YAML. Offset-bearing plan timestamps remain absolute instants; daylight-saving offsets are handled by the browser's time-zone database.

Currency defaults to the supported currency code or symbol supplied in Predbat's plan, otherwise GBP. Choose GBP, EUR, USD, AUD, CAD or NZD explicitly if your plan does not supply the correct currency. The card formats existing values in major and minor units; it does **not** convert exchange rates. The setting must match Predbat's actual tariff currency.

### Savings

With no override, v2.1.0 uses `predbat.savings_yesterday_predbat` directly when available and labels it **SAVINGS YESTERDAY**. No template sensor or duplicate savings calculation is needed. This is Predbat's completed previous-day figure, not an estimate for today.

Existing `savings_entity` configurations continue to take priority, and the tile displays **SAVINGS** without assuming a reporting period. Select a compatible monetary sensor in the matching currency, or use `savings_mode: disabled` with no override to disable automatic savings. The card displays a dash if the source is absent, unavailable or has an unsupported unit.

## Legacy v1 YAML installation

The [v1.0.0 YAML card](https://github.com/peterbuch4/predbat-visual-timeline/tree/v1.0.0) remains available for users of Button Card. Its original instructions are in that version's README. Existing YAML cards do not need to be removed or migrated.

## Notes and troubleshooting

- If the card says it is waiting for plan data, inspect `predbat.plan_html` in Developer Tools → States. It needs a populated `raw.rows` array (or JSON string with that structure).
- If Custom element doesn't exist appears, check that the v2 JavaScript module is installed and registered once, then refresh the browser.
- Rates are Predbat planning rates, not necessarily actual billed tariffs; event incentives may be included. Energy changes are battery forecast changes, not guaranteed metered grid exports.
- If time labels are incorrect, check the Home Assistant time zone or set a card-specific time zone. If currency labels are incorrect, set the card's currency to match Predbat. The card never converts currencies.
- Predbat schema changes may require updates to this card. Report issues with software versions and a sanitised example of the relevant plan fields; do not post credentials or complete private diagnostics.

## Credits

Inspired by the native [Predbat](https://github.com/springfall2008/batpred) interface. The legacy v1 card was built using [Button Card](https://github.com/custom-cards/button-card); v2 is standalone. Not affiliated with or endorsed by those projects. This repository does not distribute either dependency.

## Licence

MIT for the original card code; see [LICENSE](LICENSE). Dependencies retain their own licences.

---

## ☕ Support this project

If you find this card useful and would like to support future development, you are welcome to buy me a coffee. All contributions are entirely optional and the card will always remain free.

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/peterbuch4)
