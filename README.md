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
- Responsive layout, read-only operation, no ApexCharts or extra template sensors

## Requirements

- [Home Assistant](https://www.home-assistant.io/) with a working [Predbat](https://github.com/springfall2008/batpred) installation exposing `predbat.plan_html` with a `raw` attribute containing `rows`.
- [Button Card](https://github.com/custom-cards/button-card) installed and loaded (`custom:button-card`).
- Original visual design tested by the author on Predbat v10.0.3 with a Sigenergy inverter; portable defaults have been checked offline, not on other live inverter installations.

## Installation

1. Install Button Card using your usual dashboard integration installation method.
2. Open [predbat-visual-timeline.yaml](predbat-visual-timeline.yaml) and copy its entire contents (use Raw on GitHub).
3. In Home Assistant, edit your dashboard, add a Manual card and paste the YAML.
4. Save. In a Sections view, `grid_options: {columns: full, rows: auto}` fills the section. Make the section wide enough for a desktop-style timeline.

No Home Assistant restart or recorder changes are needed for the card itself. This is a manual YAML release, not a standalone HACS repository.

## Optional configuration

**No personal configuration is required for the main card.** The default battery percentage and capacity come from the Predbat plan (`rows[0].soc_percent` and `soc_max`). The optional savings tile displays a dash by default. To use your own live inverter or savings sensors, edit only the `variables` section near the top:

```yaml
variables:
  battery_soc_entity: sensor.your_battery_soc
  battery_capacity_entity: sensor.your_battery_capacity_kwh
  savings_entity: sensor.your_daily_savings
```

Find entity IDs in Home Assistant → Developer Tools → States. Replace the examples with your own entity IDs, or leave any unused setting as `null`. The battery sensors must report percent and kWh respectively; the savings sensor must report GBP, £, p or pence. Add these optional entity IDs and any custom savings entity to `triggers_update` if you want updates independently of plan refreshes. Leave the battery overrides as `null` to use Predbat values. The savings tile shows a dash if its optional entity is missing or its units are unsupported.

## Notes and troubleshooting

- If the card says it is waiting for plan data, inspect `predbat.plan_html` in Developer Tools → States. It needs a populated `raw.rows` array (or JSON string with that structure).
- If Custom element doesn't exist appears, check that Button Card is installed and loaded.
- Rates are Predbat planning rates, not necessarily actual billed tariffs; event incentives may be included. Energy changes are battery forecast changes, not guaranteed metered grid exports.
- Times and monetary formatting currently use Europe/London, GBP and p/kWh; other regions are not yet supported.
- Predbat schema changes may require updates to this card. Report issues with software versions and a sanitised example of the relevant plan fields; do not post credentials or complete private diagnostics.

## Credits

Inspired by the native [Predbat](https://github.com/springfall2008/batpred) interface. Built using [Button Card](https://github.com/custom-cards/button-card). Not affiliated with or endorsed by those projects. This repository does not distribute either dependency.

## Licence

MIT (for the original card code, subject to the repository owner approving this licence before publication). Dependencies retain their own licences.

---

## ☕ Support this project

If you find this card useful and would like to support future development, you are welcome to buy me a coffee. All contributions are entirely optional and the card will always remain free.

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/peterbuch4)
