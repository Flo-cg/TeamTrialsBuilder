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

<details>
<summary><strong>Windows</strong></summary>

Double-click **`start.bat`**.

</details>

<details>
<summary><strong>Linux / macOS</strong></summary>

```bash
bash start.sh
```

`start.sh` uses Node if available and falls back to Python 3's built-in server.

</details>

Both start a tiny local server; Node opens the app automatically. You can also open **`index.html`** directly. The app is fully static, has no account system, and keeps your roster, team, and settings in your browser's `localStorage`. Only the optional updater contacts GameTora.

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

<details>
<summary><strong>Windows</strong></summary>

Run **`tools\Update roster.bat`**.

</details>

<details>
<summary><strong>Linux</strong></summary>

Run:

```bash
bash tools/update-roster.sh
```

This needs **Node.js 18+** and **ImageMagick**. Install them with your distribution's package manager:

| Distribution | Command |
| --- | --- |
| Debian / Ubuntu | `sudo apt install nodejs imagemagick` |
| Fedora | `sudo dnf install nodejs ImageMagick` |
| Arch Linux | `sudo pacman -S nodejs imagemagick` |
| Alpine | `sudo apk add nodejs imagemagick` |

On other distributions, install Node.js 18+ and ImageMagick with your package manager. If your distribution provides Node.js older than 18, install a current LTS release from [nodejs.org](https://nodejs.org/). If ImageMagick is missing, the roster still updates, but new chibi artwork is not cropped.

</details>

The full updater scripts run the scraper and then crop the chibis. The scraper fetches character pages and release dates from [GameTora](https://gametora.com/umamusume/characters), downloads new chibi and portrait artwork, and regenerates `data/characters.js` and `data/characters.json`. The crop step trims transparent padding from the chibi artwork.

To run only the scraper, without cropping:

```bash
node tools/scrape.mjs
```

On Linux, you can crop afterward with `bash tools/crop-chibis.sh`. Node.js 18+ is required for updates; the app itself does not need Node.

## Automatic updates

<details>
<summary><strong>Windows</strong></summary>

Double-click **`tools\Enable automatic update.bat`** to install the 23:10 Europe/Paris scheduled task.

If the PC is off at that time, Windows may run the missed update when you next log in.

To disable the task without removing it:

```powershell
Disable-ScheduledTask -TaskName "Team Trials Builder Daily Update"
```

To remove it completely:

```powershell
Unregister-ScheduledTask -TaskName "Team Trials Builder Daily Update" -Confirm:$false
```

To re-enable a task that was only disabled:

```powershell
Enable-ScheduledTask -TaskName "Team Trials Builder Daily Update"
```

If you removed the task, reinstall it with **`tools\Enable automatic update.bat`** or:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools\install-daily-update.ps1
```

You can also find the task in Windows Task Scheduler under that name.

</details>

<details>
<summary><strong>Linux</strong></summary>

Install a silent systemd user timer:

```bash
bash tools/install-linux-update.sh
```

It runs daily at **22:10 UTC** (23:10 Paris in winter, 00:10 in summer) and catches up after login if the machine was off. No root required.

Check the next run:

```bash
systemctl --user list-timers team-trials-builder-update.timer
```

View logs:

```bash
journalctl --user -u team-trials-builder-update.service -n 50 --no-pager
```

Disable or re-enable it:

```bash
systemctl --user disable --now team-trials-builder-update.timer
systemctl --user enable --now team-trials-builder-update.timer
```

Remove it:

```bash
bash tools/install-linux-update.sh --remove
```

For systems without systemd, schedule `bash tools/update-roster.sh` with cron instead. Make sure `node` and ImageMagick are on the PATH used by the scheduler.

</details>

## Files

```text
index.html                app shell
start.bat                 Windows launcher
start.sh                  Linux/macOS launcher
src/                      app logic, styles, themes, translations
data/                     generated roster data
assets/                   chibi art, portraits, fonts, icons, export library
docs/                     screenshot, reference images, third-party notices
tools/                    GameTora updater, shell/batch helpers, artwork tools
```

## Data, credits, and legal

- Character data, chibi artwork, and portraits: [GameTora](https://gametora.com/umamusume).
- PNG export uses [html-to-image](https://github.com/bubkoo/html-to-image) (MIT).
- Fonts: [Nunito](https://fonts.google.com/specimen/Nunito) and [Fredoka](https://fonts.google.com/specimen/Fredoka) (SIL Open Font License 1.1).
- Uma Musume: Pretty Derby and all related characters and artwork are © Cygames, Inc.
- This is a free fan project, not affiliated with Cygames or GameTora.

The project code is released under the **MIT License**. Third-party artwork, game data, fonts, and libraries remain under their respective terms; see `LICENSE` and `docs/THIRD_PARTY_NOTICES.md`.

## Troubleshooting

<details>
<summary><strong>Windows</strong></summary>

- **Port 8765 already in use:** `start.bat` reuses the existing server. To use another port, run `set PORT=9000 && node tools\serve.mjs`.
- **“Data file missing”:** run `tools\Update roster.bat` once so `data/characters.js` exists.

</details>

<details>
<summary><strong>Linux / macOS</strong></summary>

- **Port 8765 already in use:** with Node, `start.sh` reuses the existing server. To use another port, run `PORT=9000 bash start.sh`.
- **“Data file missing”:** run `bash tools/update-roster.sh` once so `data/characters.js` exists.

</details>

- **Reset everything:** gear menu → Settings → **Reset all saved data**.
- **Collection closed:** use the round **Collection** button on the left.
