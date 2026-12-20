# DRS Vehicle Plates 1.0

**DRS Vehicle Plates** by **DrSnyder** is a standalone FiveM resource. Its first release includes 13 plate designs, a driver menu and support for nine languages. Use `/plates` to try a design on your vehicle. Your registration number stays the same.

[Installation](#installation) · [Languages](#languages) · [Driver menu](#driver-menu) · [Configuration](#configuration) · [Release notes](CHANGELOG.md) · [License](#license)

**Requirements** — FiveM with GTA V. [Build 3095 or newer](https://github.com/citizenfx/natives/blob/master/VEHICLE/GetVehicleNumberPlateTextIndex.md) supports all 13 designs. Earlier builds load styles 0–5. No framework, database or migration is required.

**For server owners** — The menu lets every driver select any available design for free, including government plates. If your server uses job restrictions or charges for plates, set `Config.EnablePlateMenu = false` in [config.lua](config.lua) before starting the resource. Your shop can still use the artwork and localized names.

## Plate designs

The numbers below are GTA plate style indices. These browser captures show the menu preview with `DRSNYDER` as an example. In game, GTA draws each vehicle’s own registration.

| 0 · Mount Chiliad | 1 · Los Santos | 2 · Rally |
| :---: | :---: | :---: |
| ![Mount Chiliad and pines](screenshots/00-mount-chiliad.png) | ![Gold Los Santos skyline](screenshots/01-los-santos.png) | ![Blue topographic map over faded checks](screenshots/02-rally.png) |
| **3 · Sunset** | **4 · Government Exempt** | **5 · North Yankton** |
| ![Palms at sunset](screenshots/03-sunset.png) | ![San Andreas capitol seal and flag](screenshots/04-government-exempt.png) | ![Snowy North Yankton farm](screenshots/05-north-yankton.png) |

### Additional styles

The names in parentheses are GTA's original labels. If a shop still displays them, see [Plate names in customization menus](#plate-names-in-customization-menus).

| 6 · Blaine County (eCola) | 7 · Las Venturas | 8 · Liberty City |
| :---: | :---: | :---: |
| ![Blaine County Route 68](screenshots/06-blaine-county.png) | ![Las Venturas Strip](screenshots/07-las-venturas.png) | ![Liberty City waterfront](screenshots/08-liberty-city.png) |
| **9 · San Fierro (LS Car Meet)** | **10 · Paleto Bay (LS Panic)** | **11 · City of Los Santos (LS Pounders)** |
| ![Gant Bridge and tram](screenshots/09-san-fierro.png) | ![Paleto Bay coast](screenshots/10-paleto-bay.png) | ![Municipal use only](screenshots/11-city-of-los-santos.png) |
| **12 · Leonida (Sprunk)** | | |
| ![Leonida sunset with palm trees and the slogan “GOODTIME STATE”](screenshots/12-leonida.png) | | |

GTA sets the lettering color for each style. **Paleto Bay** (10) uses yellow and **Leonida** (12) uses near-white.

Use style **4** for San Andreas Government Exempt and **11** for City of Los Santos municipal vehicles.

## Installation

1. Stop any other plate replacement resource and disable its startup entry in `server.cfg`. Only one resource should replace the shared plate textures.
2. Extract `drs_vehicle_plates-v1.0.0.zip` and copy the `drs_vehicle_plates` folder to `resources/[local]/drs_vehicle_plates`. If you use a GitHub source archive, rename the extracted folder to `drs_vehicle_plates`. Check that `fxmanifest.lua` sits directly inside it.
3. Add this line to `server.cfg` after your vehicle and graphics resources and before menus that cache GTA's plate names at startup.

   ```cfg
   ensure drs_vehicle_plates
   ```

4. Restart the server, or run `refresh` and then `ensure drs_vehicle_plates` in the server console.

After joining on build 3095 or newer, check the client F8 console. With English selected, a successful load prints the following message.

```text
[drs_vehicle_plates] Ready: 13 plate styles loaded
```

Sit in the driver's seat, enter `/plates`, preview a design and press **Esc**. The original style should return. If you disabled the menu, use your vehicle shop to check the designs.

## Languages

Set `Config.Locale` in [config.lua](config.lua) and run `restart drs_vehicle_plates`. For example, `Config.Locale = 'pt-br'` selects Brazilian Portuguese for everyone on the server.

| Language | Value | Language | Value | Language | Value |
| --- | --- | --- | --- | --- | --- |
| English (default) | `en` | Czech | `cs` | German | `de` |
| Spanish | `es` | French | `fr` | Dutch | `nl` |
| Brazilian Portuguese | `pt-br` | Russian | `ru` | Turkish | `tr` |

The menu, accessible control names, F8 messages and descriptive shop labels use the selected language. Place names, commands, registration text and artwork stay the same. The resource accepts `PT_BR` as `pt-br` and looks up regional variants such as `es-MX` under `es`. Unknown languages and missing translations fall back to English.

## Driver menu

<details>
<summary>View the full menu with Leonida selected</summary>

<img src="screenshots/plate-menu.png" width="466" alt="The driver menu shows DRSNYDER on Leonida, all 13 choices, the category filters and the Apply plate and Cancel controls.">

</details>

1. Sit in the driver's seat and enter `/plates` in chat or `plates` in F8.
2. Choose a thumbnail to preview the design on the vehicle. Filter by Classic, Regional or Government, or use the arrows to browse. The panel approximates the registration lettering using the vehicle's existing text.
3. Select **Apply plate** to keep the style. **Cancel**, the close button and **Esc** restore the original style. Leaving the driver's seat or stopping the resource also cancels a pending preview.

Use **Tab** to move between controls, the **arrow keys** to browse, **Space** to preview a focused design and **Enter** to confirm a previewed design. Only styles that loaded on the client are offered.

The menu changes the vehicle's plate style immediately during preview. It never writes the registration text or saves to a database. Other vehicle or garage scripts may sync or save these changes. Check how your garage handles previews before players use the menu.

## Plate names in customization menus

Menus that read GTA's `CMOD_PLA_*` text entries use the localized plate names by default. If a menu reads the names only once, restart it after the plate textures finish loading. Set `Config.ReplacePlateLabels = false` if another resource manages GTA's text entries.

Menus with their own lists need a small change in the menu resource. The client export `exports.drs_vehicle_plates:GetPlateLabel(style)` takes a numeric GTA style index from 0 to 12. It returns the full design name, or `nil` if the style hasn't loaded. Use the menu's original label as a fallback. Keep the existing style indices, prices and selection logic.

### qbx_customs

In [client/menus/parts.lua](https://github.com/Qbox-project/qbx_customs/blob/main/client/menus/parts.lua#L8-L29), find `plateIndex()`. Replace the block from `local plateIndexLabels = {}` through the end of its loop with the following code.

```lua
    local plateIndexLabels = {}
    local useDrs = GetResourceState('drs_vehicle_plates') == 'started'
    for i, v in ipairs(config.plateIndexes) do
        local name = useDrs and exports.drs_vehicle_plates:GetPlateLabel(i - 1)
        plateIndexLabels[i] = name or v.label
    end
```

The first option in Qbox selects GTA style 0, so the lookup uses `i - 1`. Restart `qbx_customs` and reopen the shop. On build 3095 or newer, check that style **10** reads **Paleto Bay** and style **12** reads **Leonida** in both the list and the installed message.

## Testing plate styles

Select styles **6–12** with `/plates`. If you disable the driver menu and your shop stops at 5, use the optional test command on a private test server.

1. Set `Config.EnableTestCommand = true` in [config.lua](config.lua) and run `restart drs_vehicle_plates` in the server console.
2. Sit in the driver's seat of a temporary test car. In F8, run `drsplate` to see the current style. Note the number so you can switch back.
3. Run `drsplate 6` through `drsplate 12` one at a time. For example, `drsplate 11` selects the municipal design. In chat, use `/drsplate 11`.
4. Restore the original style with its number. Set `Config.EnableTestCommand = false` and restart the resource after testing.

The command changes the vehicle's style and leaves the registration text alone. Every driver can use it while enabled. Other scripts may save the selected style. Stopping this resource removes the artwork replacements and keeps the selected style index.

## Configuration

Edit [config.lua](config.lua) and restart the resource to apply changes.

| Setting | Default | Effect |
| --- | --- | --- |
| `Config.Locale` | `'en'` | Sets the [language](#languages) for all clients. |
| `Config.Debug` | `false` | Logs each loaded texture and its dimensions to F8. |
| `Config.EnablePlateMenu` | `true` | Lets drivers select any loaded style with the menu command. |
| `Config.ReplacePlateLabels` | `true` | Updates GTA's plate names. The client export stays available when disabled. |
| `Config.MenuCommand` | `'plates'` | Sets the menu command without a leading slash. Use a name distinct from `drsplate`. |
| `Config.EnableTestCommand` | `false` | Enables the driver-only `drsplate` command for testing. |
| `Config.ReplaceNormals` | `true` | Uses the included raised rim without screw holes. Set to `false` to keep the original normal maps. |

## Compatibility

The resource replaces shared `vehshare` textures on each client. Traffic and player vehicles using those textures receive the designs automatically. Add-on vehicles with their own plate materials may look unchanged.

FiveM's [texture replacement API](https://github.com/citizenfx/fivem/blob/master/ext/native-decls/AddReplaceTexture.md) is experimental. Test on your server build before deployment. If a plate is missing, enable `Config.Debug`, reconnect and check F8 for a failed texture load. If the images load but the vehicle still shows stock artwork, check for conflicting resources or a graphics mod that replaces `vehshare`.

## Removing the resource

To revert to GTA's plate artwork, run `stop drs_vehicle_plates` in the server console and remove `ensure drs_vehicle_plates` from `server.cfg`. Restart any shop that caches plate names. Vehicles keep their selected style index. If your garage saved a style you want to change, select another one through the garage.

## License

Copyright © 2026 DrSnyder. All rights reserved.

The [DrSnyder Vehicle Plates License](LICENSE) allows you to run this resource on your FiveM servers and set the documented options in `config.lua`. You need prior written permission from DrSnyder to sell, modify or redistribute the resource or its assets beyond the permissions in the license. Share the original repository link when recommending it.
