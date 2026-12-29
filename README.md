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
- UK time and GBP/pence tariff formatting. Tested on the author's Sigenergy system on desktop and iPhone; other inverter configurations have not yet been tested with v2.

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

Use the visual editor to choose optional battery state of charge (%), total battery capacity (kWh), and savings (GBP, £, p or pence) sensors. Leave the first two on Automatic (Predbat) to use forecast values. Choose the actual total capacity, not remaining energy or cumulative consumption. The savings tile is blank unless configured. The equivalent YAML is:

```yaml
type: custom:predbat-visual-timeline
battery_soc_entity: sensor.your_battery_soc
battery_capacity_entity: sensor.your_battery_capacity_kwh
savings_entity: sensor.your_daily_savings
```

Omit any unused optional settings. The card is read-only and does not control Predbat or the inverter.

### Optional savings sensor

The savings tile is optional. `sensor.predbat_daily_savings` is a custom Home Assistant template sensor, not a standard Predbat entity. It is not required for the timeline.

If your installation already exposes a compatible monetary savings sensor, you can select it directly. Check its reporting period and currency unit in Developer Tools → States. From v2.0.1, the tile is labelled **SAVINGS** and displays the selected sensor's value without assuming a reporting period. In v2.0.0 the label is **SAVING TODAY**, so use a today-only sensor with that older release.

For yesterday's completed Predbat savings, first check that `predbat.savings_yesterday_predbat` exists and reports pence. If you wish to expose it as a standard sensor, use this example:

```yaml
- sensor:
    - name: Predbat Yesterday Savings
      unique_id: predbat_yesterday_savings
      unit_of_measurement: "p"
      availability: >
        {{ is_number(states('predbat.savings_yesterday_predbat')) }}
      state: >
        {{ states('predbat.savings_yesterday_predbat') | float(0) }}
```

If your configuration already uses `template: !include_dir_merge_list templates`, save this in `/config/templates/predbat_savings.yaml`. Otherwise add it to your existing template configuration (under a single top-level `template:` key). If you already have a custom `sensor.predbat_daily_savings`, you do not need to create another sensor; check its source, unit and reporting period. Check configuration and reload template entities. Verify `sensor.predbat_yesterday_savings` in Developer Tools → States.

**Important:** this example measures yesterday, not today. Use this sensor with v2.0.1 or later, which has a period-neutral label. The card does not calculate savings itself. You can leave the savings setting unconfigured.

## Legacy v1 YAML installation

The [v1.0.0 YAML card](https://github.com/peterbuch4/predbat-visual-timeline/tree/v1.0.0) remains available for users of Button Card. Its original instructions are in that version's README. Existing YAML cards do not need to be removed or migrated.

## Notes and troubleshooting

- If the card says it is waiting for plan data, inspect `predbat.plan_html` in Developer Tools → States. It needs a populated `raw.rows` array (or JSON string with that structure).
- If Custom element doesn't exist appears, check that the v2 JavaScript module is installed and registered once, then refresh the browser.
- Rates are Predbat planning rates, not necessarily actual billed tariffs; event incentives may be included. Energy changes are battery forecast changes, not guaranteed metered grid exports.
- Times and monetary formatting currently use Europe/London, GBP and p/kWh; other regions are not yet supported.
- Predbat schema changes may require updates to this card. Report issues with software versions and a sanitised example of the relevant plan fields; do not post credentials or complete private diagnostics.

## Credits

Inspired by the native [Predbat](https://github.com/springfall2008/batpred) interface. The legacy v1 card was built using [Button Card](https://github.com/custom-cards/button-card); v2 is standalone. Not affiliated with or endorsed by those projects. This repository does not distribute either dependency.

## Licence

MIT for the original card code; see [LICENSE](LICENSE). Dependencies retain their own licences.

---

## ☕ Support this project

If you find this card useful and would like to support future development, you are welcome to buy me a coffee. All contributions are entirely optional and the card will always remain free.

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/peterbuch4)
