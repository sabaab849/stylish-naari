# Stylissh Naari: Figma foundations

Files
- `DESIGN-TOKENS-AND-COMPONENT-SPECS.md`  the written tokens and component specs (generated).
- `plugin/`  the Figma plugin (`manifest.json`, `code.js`). Builds the FOUNDATIONS page.
- `tokens-data.cjs`  the one source of every value. Edit this, then run `node generate.cjs`.
- `plugin-src.js`  the plugin logic. `generate.cjs` joins it with the data into `plugin/code.js`.
- `mock-test.cjs`  runs the plugin against a strict mock of the Figma API (`node mock-test.cjs`, plus `--missing-fonts`, `--page-limit`, `--existing-page`).

Run the plugin (Figma desktop app, no MCP calls, so the Starter tool limit does not apply)
1. Open the `stylish-naree` file.
2. Menu: Plugins > Development > Import plugin from manifest... and choose `figma-foundations/plugin/manifest.json`.
3. Plugins > Development > Stylissh Naari Foundations.
4. It closes with a message saying what it built. Undo with Ctrl/Cmd+Z, or delete the FOUNDATIONS page.

What it creates
- A new page `FOUNDATIONS` (it stops, changing nothing, if that page already exists).
- Variable collections Colour (48), Spacing (22), Radius (4), Layout (9): single mode, scoped, with WEB code syntax (`var(--color-bg)` and so on).
- 30 text styles (15 styles x Desktop and Mobile) and 2 effect styles (hairline ring, checkout focus halo).
- Two components (Swatch, Type specimen) and ten documented sections, every fill and stroke bound to a variable.

Starter-plan notes
- A Starter file holds 3 pages. If the file already has 3, the plugin stops with a message before changing anything.
- Collections use one mode on purpose (more modes are a paid feature).
- Fonts: Inter, Inter Tight and Instrument Serif are Google fonts that Figma provides. If one is missing the plugin falls back to Inter and says so.

Not done by the plugin
- The logo and photographs are not embedded; the page has labelled placeholder frames to drop them into.
- Untested inside Figma itself (only against the mock).
