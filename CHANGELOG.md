# Release notes

## 1.0.0 — Initial release

DRS Vehicle Plates 1.0 brings 13 custom plate designs to FiveM. Drivers can try a plate on their vehicle with `/plates`, apply it or press **Esc** to return to the original style. The vehicle keeps its registration number.

### Included

- Five classic designs, six regional designs and two government plates, with registration stickers and a raised rim.
- A driver menu with category filters, keyboard controls and a preview that shows the vehicle's own registration.
- Localized shop labels and a `GetPlateLabel` client export for shops with their own menus.
- English, Czech, German, Spanish, French, Dutch, Brazilian Portuguese, Russian and Turkish. Set `Config.Locale` to choose the server language.

### Getting started

Install the [standalone resource](README.md#installation) on a FiveM server. Build 3095 or newer supports all 13 designs. Earlier builds load six. No framework or database is required.

The menu is enabled by default and gives all drivers access to government plates. Set `Config.EnablePlateMenu = false` if your shop handles permissions or pricing.

See the [license](LICENSE) for server use, configuration and permissions.
