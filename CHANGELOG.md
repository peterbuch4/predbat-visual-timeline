# Changelog

## 2.1.0

- Use Home Assistant local time with a manual IANA time-zone override, including daylight-saving changes (#4).
- Automatic Predbat currency detection and configurable GBP, EUR, USD, AUD, CAD and NZD formatting (#4).
- Use the native previous-day savings sensor by default with an explicit yesterday label; preserve external overrides and opt-out (#2).
- Prevent overlapping timeline dates with a separate date range and more space around edge labels.
- Add automated rendering regression tests for time zones, currency and savings.

## 2.0.0 (development)

- Standalone JavaScript dashboard card with no Button Card dependency.
- Card selector registration and visual editor for optional sensors.
- Mobile layout and graph readability improvements.
- Marketplace metadata and installation instructions.
- Legacy YAML remains available.

## 1.0.0

- Initial manual YAML release: teal styling, centred timeline, full-width layout, SoC forecast, upcoming actions and detailed plan.
- Predbat-based portable battery defaults and optional inverter entity overrides.
