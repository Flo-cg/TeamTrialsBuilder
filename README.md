# Uma Musume — Team Trials Builder

A fan-made, browser-only lineup planner for **Uma Musume: Pretty Derby** Team Trials.
Mark the umas you own, build your five tracks, and export a clean lineup image.
Try it at [flo-cg.github.io/TeamTrialsBuilder](https://flo-cg.github.io/TeamTrialsBuilder/).

![Team Trials Builder](docs/screenshot.png)

## Features

- Full **Global / Japan / Korea / Taiwan** roster, including upcoming characters and release dates.
- Five tracks with three runners each, aptitude grades, and per-runner strategies.
- Search by name, outfit, or outfit theme; filter by surface, distance, strategy, and minimum aptitude.
- Hide runners already used in the lineup, or show them greyed out with a **Placed** badge.
- 12 color themes.
- **English, Japanese, Traditional Chinese, and Korean** interface.
- Transparent **PNG export** of the five-track board, or copy it to the clipboard.
- Interactive tutorial, strategy-overlap warnings, and local saving.
- Optional daily roster updates from GameTora.

## Quick start

**Windows:** double-click **`start.bat`**. It starts a tiny local server and opens the app.

You can also open **`index.html`** directly. The app is fully static, has no account system, and keeps your roster, team, and settings in your browser's `localStorage`. Only the optional updater contacts GameTora.

## Using it

1. **Mark your roster.** In the Collection panel, press **Not owned** on the umas you own. Press **Owned** again to unmark one.
2. **Build the lineup.** Drag an uma onto a slot, or click a slot to open the picker. Drag between slots to move or swap runners. A character can only be in the lineup once.
3. **Choose a strategy.** Select a runner and pick **Front / Pace / Late / End**, or click the strategy icon on a placed runner to change it.
4. **Filter and sort.** Use **All**, **Owned**, or **Upcoming**, then filter by aptitude and sort by release date, name, or game ID.
5. **Hide placed runners.** **Hide placed** is on by default in the Owned and All tabs. Turn it off to show lineup runners greyed out with a **Placed** badge.
6. **Switch servers.** The server button changes release dates, upcoming characters, and counts.
7. **Export.** **Export** saves the board as a transparent PNG or copies it to the clipboard. **Hide aptitudes** removes the grade chips and enlarges the artwork and names.
8. **Settings.** The gear menu contains themes, language, artwork mode, action messages, warnings, colorblind mode, collection layout, reset, and tutorial replay.

Keyboard shortcuts: `/` focuses the collection, `?` opens About, and `Esc` closes the current panel or cancels placement.

## Updating the roster

Run **`tools\Update roster.bat`**, or:

```powershell
node tools/scrape.mjs
```

The updater fetches character pages and release dates from [GameTora](https://gametora.com/umamusume/characters), downloads new chibi and portrait artwork, crops the chibis, and regenerates `data/characters.js` and `data/characters.json`. Node.js 18+ is required for updates; the app itself does not need Node.

A daily update is available:

- **Windows:** double-click **`tools\Enable automatic update.bat`** to install the 23:10 Europe/Paris scheduled task.

## Files

```text
index.html                app shell
start.bat                 local launcher
src/                      app logic, styles, themes, translations
data/                     generated roster data
assets/                   chibi art, portraits, fonts, icons, export library
docs/                     screenshot, reference images, third-party notices
tools/                    GameTora updater, batch helpers, artwork tools
```

## Data, credits, and legal

- Character data, chibi artwork, and portraits: [GameTora](https://gametora.com/umamusume).
- PNG export uses [html-to-image](https://github.com/bubkoo/html-to-image) (MIT).
- Fonts: [Nunito](https://fonts.google.com/specimen/Nunito) and [Fredoka](https://fonts.google.com/specimen/Fredoka) (SIL Open Font License 1.1).
- Uma Musume: Pretty Derby and all related characters and artwork are © Cygames, Inc.
- This is a free fan project, not affiliated with Cygames or GameTora.

The project code is released under the **MIT License**. Third-party artwork, game data, fonts, and libraries remain under their respective terms; see `LICENSE` and `docs/THIRD_PARTY_NOTICES.md`.

## Troubleshooting

- **Port 8765 already in use:** `start.bat` reuses the existing server. To use another port, run `set PORT=9000 && node tools/serve.mjs`.
- **“Data file missing”:** run `tools\Update roster.bat` once so `data/characters.js` exists.
- **Reset everything:** gear menu → Settings → **Reset all saved data**.
- **Collection closed:** use the round **Collection** button on the left.
