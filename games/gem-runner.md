# Gem Runner Specification

## Purpose

Gem Runner teaches CSS through a side-scrolling platform game. Learners inspect a level's HTML and CSS, predict how their edits affect the world, then run the autonomous player through it. The browser's normal layout and styling rules remain the foundation; Gem Runner adds game behavior to configured classes and selected computed styles.

The player does not steer directly. They change the course, run, inspect the result, and revise their code.

## Routes and static content

- Player route: `/gem-runner/[locale]/[world]/[level]`.
- Embed route: `/gem-runner/[locale]/[world]/[level]/embed/`. The build statically generates embed pages for indexed levels with a `level.yaml`; `speed`, `delay`, and `version` query options are read client-side so they do not require request-time rendering.
- Development-only admin route: `/admin/gem-runner/[locale]/[world]/[level]`. The `/admin` pages and authoring APIs are excluded from production builds.
- The default locale is `en-US`.
- Level content is served from `public/game/levels/`; the locale's `levels.<locale>.json` is the campaign catalog and each registered ID has one shared source directory. Development-only admin pages and APIs write edits into those public files and update the catalog. Only indexed public levels are loaded; there is no separate runtime level store.
- Static production builds exclude the `/admin` pages and development-only save APIs. A static host serves the checked-in public content; authoring changes must be made during development and included in the next build.
- Campaign progress and learner HTML/CSS solutions use browser `localStorage` by default. An optional `store` query parameter configures one remote endpoint: the combined `{ progress, solutions }` state is loaded with `GET`, while each `POST` contains only the current level's `levelId` and changed progress and/or solution; the endpoint merges it into the stored state. When configured, neither progress nor solutions are read from or written to `localStorage`. For demos, `/api/progress` is a development-only endpoint that persists campaign state under the ignored `demo-storage/` directory, creating and saving an empty state on its first `GET`; production builds exclude it.
- The same user state also stores optional `preferences: { name, showTutorials, gameSpeed }`. Game speed is selected in the welcome setup or Game options: Very Slow (0.25x), Slow (0.5x), Normal (1x), Faster (1.5x), Fast (2x), Very Fast (4x), or Blazing (8x). Missing speed defaults to Normal. It scales gameplay simulation time, including jumps, with bounded physics steps; the score timer continues to measure real elapsed time. Playback/embed previews retain their separate speed option. Saving game preferences sends only `{ preferences }` to the configured store, without level data; without a store, preferences are saved in the local campaign state. Older states without preferences show the welcome setup, and local users retain preferences saved under the former preferences key. Display/debug settings and guided-tour completion are not part of these game preferences.
- Development and production builds use Turbopack. Monaco is bundled from its React/npm packages; the app does not serve Monaco or worker files from `public/`. `app/monaco-code.tsx` explicitly creates module workers for the core editor and HTML/CSS/JSON services so Turbopack bundles their dependencies instead of emitting the core worker as a raw asset.
- A level ID follows `XX-YY-ID`: `XX` is its original world number, `YY` its original position, and `ID` a readable slug. Keep IDs stable when moving levels so saved progress remains linked. The route's world segment is the world ID from the locale's level index; `worldId` is not authored in a level definition.
- Existing `selectors` URLs for levels moved to `advanced-selectors` remain usable. Player and admin pages navigate to the new world URL; old embed URLs continue to play the same level.

### Content layout

```text
public/game/
  gameobjects.yaml
  system.css
  levels/
    levels.en-US.json
  examples/
    en-US/levels.json
    01-03-jumping-stairs/
      level.yaml
      index.html
      index.css
      solution.html
      solution.css
      en-US/
        objective.md
        tutorial.md
  worlds/<world-id>/assets/...
```

The active locale's `levels.<locale>.json` (for example `levels.en-US.json`, directly in `levels/`) groups available worlds and levels in order. Each world has an `{ id, name, levels }` record, and each level has `{ id, name, shortDescription }`, with optional `kind`, `hidden` and `version` fields. Set `kind` to `quiz` or `builder` for those levels so the campaign map can display their type without loading their definitions; omitted means `runner`. Keep it consistent with `level.yaml`. Its contract is defined in `public/game/schemas/levels-index.schema.json` and validated when the campaign loads. A hidden world or level is omitted from campaign progress and navigation, but can still be opened directly by URL. The index can also define a global `version`; the level override takes precedence. The resolved version is appended as `?v=<version>` to requests for that level's YAML and presentation slides, HTML, CSS, the shared game-object configuration, and referenced `/game/` assets. The index request also carries a hook-managed `?v=` value from `app/level-index-version.ts`; the hook bumps it when an index changes. The index is revalidated so a published version change is discovered. The index is the only source for level names and short descriptions; it does not contain level source or mechanics. The game and admin load the index for navigation and fetch level files only when a level is opened. An embedded preview loads its own referenced level. Level source normally lives in `levels/<level-id>/`; a world whose ID is `examples` loads source from `examples/<level-id>/`. For regular levels, presentation files sit beside the source as `objective.<locale>.md` and `tutorial.<locale>.md`. Example-world decks live in `<locale>/objective.md` and `<locale>/tutorial.md` inside the level folder.

Author decks in Markdown with `---` between horizontal slides; vertical separators are disabled. Narrow previews keep left/right slide navigation instead of switching to Reveal's scroll view (`scrollActivationWidth: 0`). The app uses Reveal.js's native React `Markdown` component, including supported raw HTML for fragments and same-origin live world embeds. It does not use a separate Markdown parser. Existing HTML decks saved through the admin remain supported; newly loaded file-based decks use Markdown in both game and admin previews.

For Markdown slides, add attributes at the end of a heading, paragraph, or list item, for example `- First point {.fragment .fade-up data-fragment-index="0"}`. Use `.class` and quoted `name="value"` attributes; these apply to the Markdown element itself. Prefix an attribute or class with a descendant tag, such as `code:data-id="example"` or `code:.highlight-red`, to apply it to all matching descendants. On a code fence, the element itself is `<pre>`: use `` ```css [1|2|3] {data-id="code1" code:data-fragment-index="2"} `` to put the Auto-Animate ID on `<pre>` and the highlight index on `<code>`. If no descendant matches, the attributes are not applied and the browser console reports a warning. Braces inside code examples are left unchanged. Reveal's existing `<!-- .element ... -->` syntax remains supported, including the fragment index for progressive code highlighting.

For fenced code size, add a class after the language, for example `` ```html small ``. Relative to the default size, `medium` is 95%, `small` (or `s`) is 90%, `xs` is 85%, and `2xs` through `8xs` decrease in 5% steps from 80% to 50%. The older `smaller` and `tiny` classes remain available at 12px and 10px.

In the app, use fragment shorthand inside an attribute group: `{.fg}` adds `.fragment`, `{.fg-1}` also sets `data-fragment-index="1"`, `{.fg-fade-up}` adds `.fade-up`, and `{.fg-fade-down-3}` adds `.fade-down` and index 3. Only a final numeric segment is treated as an index. The shorthand also works with descendant and `wrap:` prefixes and on code fences; the standalone vscode-reveal preview requires the expanded attributes instead.

For raw HTML in Markdown slides, add the same shorthand as a class, for example `<div class="rendered-result fg-fade-up-0">...</div>`. A leading dot in the HTML class (`.fg-fade-up-0`) is also accepted.

To set attributes on the slide's `<section>`, place one or more attribute lines at the very start of the slide:

```md
{data-auto-animate="true"}
Slide content
```

These lines support classes and attributes on the section itself, not descendant or `wrap:` targets. In the standalone vscode-reveal preview, use `<!-- .slide: data-auto-animate -->` instead.

Use `wrap:` to add a block-displayed `<span>` around the element. Unqualified attributes before `wrap:` apply to the element; those starting with `wrap:` and following it apply to the wrapper. Explicit descendant prefixes still target descendants of the original element. For example, `Text {.fragment data-fragment-index="0" wrap:.fragment .fade-out data-fragment-index="1"}` reveals the text first, then fades its wrapper out. A code block's header and trailing attribute line share the same wrapper.

Consecutive attribute lines can also be used together:

```md
> A selector chooses elements.
{.info .fragment .fade-left data-fragment-index="0"}
{wrap:.fragment .semi-fade-out data-fragment-index="1"}
```

Each `{...}` group starts by targeting the original element; use `wrap:` again to target its existing wrapper. Groups are applied in order: classes accumulate and later attribute values override earlier ones. Multiple consecutive attribute lines also work after a code fence.

Code block attributes may instead appear on a separate line immediately after the closing fence. Both forms can be combined; later attribute values override earlier ones and classes accumulate:

````md
```css [1|2] {data-id="code1"}
.button { color: red; }
```
{.fragment code:data-fragment-index="0"}
````

For question and answer blocks, put attributes on the line immediately after a Markdown blockquote. Questions have a blue tint and answers a green tint. The attributes apply to the whole blockquote; a bare class name after a `.class` is also accepted:

```md
> Which button matches `.save-button`?
{ .qa question }

> **Both.** Each button has the class.
{ .qa .answer .fragment .fade-down }
```

Use `{.info}` or `{.warning}` after a blockquote for a callout with the corresponding icon. Warnings also have a label:

```md
> Write the class name without the dot.
{.info}

> A class selector needs the dot.
{.warning}
```

For a labeled divider within a slide, use the `separator` class with an icon and text:

```html
<div class="separator"><img class="icon" src="/icons/info.svg" alt=""> Quick check</div>
```

In the app, Markdown paragraphs also work: `✨ Quick check {.separator}`. The icon and label are optional author-provided content; `---` still separates slides.

Code fences use a square-cornered background with a shadow by default. Add `window` after the language for a labeled window, or `window buttons` to include the traffic-light buttons:

````md
```html window buttons
<p>Hello!</p>
```
````

The attribute forms `{.window}` and `{.window .buttons}` also work in the app. Line highlighting can be combined with either form, such as `css [1|2] window buttons`.

Wrap live HTML examples in `<div class="rendered-result">...</div>` to give them a labeled window matching the code blocks. Add Reveal fragment attributes to the wrapper when the result should appear on a later step.

The app renders each presentation inside a Shadow DOM boundary. Only Reveal's core/theme CSS and the shared presentation stylesheet are loaded inside it; app selectors from `globals.css` and CSS Modules cannot style slide content. Inherited app typography and colors are reset at the boundary, so form controls keep their browser defaults unless the presentation styles explicitly change them. Keep slide-specific styling in the shared presentation stylesheet, not app globals.

For code Auto-Animate, start both adjacent slides with `{data-auto-animate="true"}` (or `<!-- .slide: data-auto-animate -->` for both previews) and give each matching code block the same `data-id`. Use a numbered fence such as ` ```css [] ` on both blocks to animate individual lines without highlighting a specific range. With a plain ` ```css ` fence, Reveal can animate the block's size but cannot animate individual lines. The preview moves Reveal's generated animation stylesheet into the deck's shadow root.

For vscode-reveal, the workspace settings use the same 640 by 640 logical slide size and load the shared theme from `http://localhost:3000/game/presentation-preview.css` with a version query to bypass older cached copies. Run the app on port 3000 while editing slides, or update that workspace URL to the development server's port. Keep `revealjs.embedded` disabled: the extension's standalone document has no explicitly sized parent and otherwise collapses to zero height. After changing Reveal settings, stop its preview server and reopen the presentation so the extension regenerates the deck. If a preview still shows the old blue gradient, confirm it uses the versioned stylesheet URL from the workspace settings rather than the older unversioned URL. Root-relative images and game embeds still resolve against the extension server, not the app.

The shared theme targets `.presentationDeck` in the app and `body > .reveal` in the extension using plain selectors, leaving the legacy game deck's styles separate. Its Reveal main, heading, and code font variables explicitly select the same self-hosted Liberation Mono font as the app, without inheriting app variables. Liberation Mono 2.1.5 is self-hosted in `public/game/fonts/liberation-mono-2.1.5/`, including regular, bold, italic, and bold italic WOFF2 faces and the original SIL Open Font License. These fonts come from the [official release](https://github.com/liberationfonts/liberation-fonts/releases/tag/2.1.5); the font responses allow cross-origin loading from the extension preview. This avoids depending on fonts installed on the author's machine. Both previews use the app's dark `#191919` slide background and border-box sizing. The public stylesheet is revalidated on reload so cached styles do not hide updates in the extension.

## Builder blueprint challenges

Builder levels use `kind: builder` and a `builder` settings object. Older example data is accepted and normalized when loaded. In the admin editor, authors set player instructions, HTML/CSS budgets, and one or more viewport widths and heights. **Save** renders Initial and Solution in isolated browser viewports with html2canvas and stores a PNG reference and a mask of the pixels changed between them for each viewport as static files in the level's `references/` directory. Files are named by viewport and type (for example, `360x400-reference.png` and `360x400-mask.png`); the level definition records their public paths. Each save advances the level's content version, which is appended to asset requests as `?v=` to prevent stale cached images. Viewport sizes must be unique, and saving requires at least one changed pixel per viewport. Mask pixels with nonzero alpha are included in scoring.

On the player route, the learner can open the tutorial and objective decks, see the blueprint at each configured viewport size, edit HTML and CSS in Monaco, and preview the design. In both player and admin, pinning Live preview moves its tab into a separate middle pane, resizable on either side. The reference and preview remain equally scaled when shown together. Both the reference image and the preview offer optional 4, 5, 8, 10, 12, or 16 CSS-pixel grids. Drag across either one to measure a rectangle; with a grid enabled, the measurement snaps to it. Hover to inspect the rendered color, then click to copy it and dismiss any measurement. A single inspector toolbar above the panels controls the reference and live preview together: grid size, zoom (scrolling one zoomed view keeps the other centred on the same region), **Split Compare** (a draggable reveal of the reference over the live design), **Diff Compare** (the results heatmap, marking differing scored pixels in red over the live design), and **Box model** (margins tinted orange, paddings pink; the reference measures the level solution it was rendered from, so learner CSS that looks the same but uses different margins or paddings shows a different box model). A measurement marquee appears at the same position in both views. **Check design** captures the learner output at every reference size and compares its pixels against the stored image. Visual match is weighted 2 and the HTML/CSS budget score is weighted 1:

```text
final score = (visual match × 2 + budget score) ÷ 3
```

The builder help tour demonstrates the inspector and pins and unpins the preview and CSS editor. Closing or finishing the tour restores the learner's previous tabs, layout, and inspector settings without submitting their design.

The visual score averages normalized color similarity over the masked pixels in each viewport, then averages the viewport scores. Pixels outside the mask do not affect the score or the differences highlight. For older references without masks, checking renders Initial and Solution to generate a mask on demand; saving the level persists one. Empty or incorrectly sized masks produce an error rather than a score. The budget score averages only editable sources. If both are read-only, the final score is the visual score alone. Every successful check records progress, even for an incomplete design, and the rounded score does not verify which CSS syntax was used. The level's public `level.yaml` records references and masks as public image paths.

Files under `examples/` can be references or active level source. They generate campaign routes only when the level ID is listed under a world with ID `examples` in the active `levels.<locale>.json`; the legacy `examples/en-US/levels.json` is not the active registry. Check the active index before assuming an example has a player or admin route. Current spike references are `examples/01-05-spike-hazard/` and `examples/01-11-spikes/`; `examples/01-12-teleports/` demonstrates paired teleports.

### Level definition

`level.yaml` contains the level ID, standard solution filenames, scoring, and optional runtime options and restrictions. Initial files are always `index.html` and `index.css`. Explicitly set `source.solutionHtml` and `source.solutionCss`: use the corresponding `index` filename when that source is unchanged, or `solution.html` / `solution.css` when it differs. An optional `system.css` holds hidden base CSS for the level: declare it with `source.systemCss: system.css`. It loads before the learner's CSS in every version (initial and solution), is not shown to or counted against the learner, and is edited in the Admin **System CSS** tab (empty content removes the file). Omitted options default to gravity `980`, run speed `180`, and `2` lives; each option can also be set independently. Omitted restrictions behave as empty restriction lists with both editors writable.

```yaml
schemaVersion: 1
levelId: 01-03-jumping-stairs
source:
  solutionHtml: solution.html
  solutionCss: solution.css
scoring:
  parSeconds: 60
  htmlBudget: 178
  cssBudget: 62
options:
  gravity: 980
  runSpeed: 180
  maxLives: 2
restrictions:
  forbiddenSelectors:
    - '\.noclip'
    - '^div$'
  readonlyHtml: false
  readonlyCss: false
  forbiddenProperties:
    - transform
    - "background: red"
```

The JSON schemas under `public/game/schemas/` define the gameplay definition, locale level index, and game object configuration. The current runtime does not use the older style-signature trigger registry; game object classes and their parameters are defined in `gameobjects.yaml`.

Place tiles side by side in the level's flex row. Apply `.level-0` through `.level-5` to the outer tile to raise it by 0 to 100 px in 20 px bottom-margin increments. For example, two adjacent 20 px tiles on `.level-0` and `.level-1` form a 20 px stair when they have solid borders. Start and portal tiles apply elevation once, on the outer tile, while keeping their artwork offsets. Their inner blocks do not inherit that elevation.

A grounded runner that hits a solid side can automatically step onto a runnable top up to 20 CSS pixels above its feet if there is headroom. A low arc lifts the running sprite onto the step without swapping artwork or changing its size. Collision and running speed are unchanged; reduced motion skips the hop animation. Taller walls and obstacles without runnable tops still block it; existing turnaround tiles keep their turn behavior. A top-only border is still a one-way surface, not a side wall.

Running off an edge keeps the running sprite through the fall. The jump sprite is reserved for launched jumps and knockback.

### Level kinds

`kind` is optional and defaults to `runner`.

- `runner` uses the platform physics and game object rules described below.
- `quiz` shows a multiple-choice knowledge check. Its `quiz` settings contain the instructions and questions with a prompt, choices, zero-based correct answer index, and explanation. An optional worked `example` contains a title, HTML, and CSS. A question may supply `questionExample` with either or both `html` and `css`; omitted or whitespace-only sources inherit from the worked example. Each non-empty question override adds a Preview / Original switch to its source pane, initially Original. A one-time tip explains the switches when they first appear; the quiz help tour also describes them. The rendered result uses the selected HTML and CSS. When all switches are set to Original, the result is always shown. If any override is selected, `renderPreview` controls visibility: `"yes"` (default), `"no"`, or `"answer"` (after checking an answer); quote these values in YAML. If there are no source overrides, the flag still controls visibility. An `explanationExample` with non-empty HTML or CSS appears with feedback and inherits blank sources from the question example, then the original. Learners can check each answer for feedback, then finish to see their score. In the admin Quiz tab, use Quiz, Question, and Explanation to edit each example's sources, or Preview to try the selected question and see its explanation before answering. Question and Explanation source panes switch between an editable Preview override and the read-only Original they inherit from; Explanation inherits from the resolved Question example. Their rendered results update with the selected HTML and CSS, independently of the learner's preview timing.
- `builder` is displayed as **Builder** and shows a design blueprint. Its settings contain instructions, viewport dimensions, and reference images generated from Solution HTML/CSS with html2canvas.

The `selectors` world includes the Color and Border Builder immediately after the introduction quiz. The `examples` world includes the newsletter and profile builder samples.

## World markup and system styling

- A level is a `<main class="level">` whose children form a horizontal row. The world uses Flexbox, aligns items to the left and bottom, and keeps tiles next to each other.
- System styling lives in `public/game/system.css`. It is loaded separately from player CSS and cannot be changed in the editor.
- The shared block fill and ground border defaults are set by `--block-background-color`, `--ground-border-color`, and `--ground-border-width` in `public/game/system.css`.
- `.block` is a 20px-high ground/block tile. Blocks, platforms, and spacers default to 50px (`m`). Standalone size classes such as `.xs` and `.xl` override `--block-width`.
- `.spacer` uses the same width classes to add horizontal space without making a solid tile.
- Ground blocks with `id="start"` or `id="portal"` get the corresponding artwork, either directly inside `main.level` or nested in a wrapper. The artwork takes up no layout space. A plain `.tile` stacks its children; use `.tile.h` to lay them out side by side.
- Add `.gem` to an element to place a collectible gem above its bounding box, for example `<div class="gem block ground xl"></div>`. The gem is centered by default (or with `.center`); add `.left` or `.right` to align it with that side. A plain `.gem` defaults to a 50 × 20 px transparent box; add `.block ground` for a solid platform. Collecting the gem leaves the element and its collision borders intact. Existing `.tile.gem` pickup tiles remain supported. Heart pickup tiles place the graphic above a 20 px ground block; for a pickup between custom platforms in a `.tile`, use `pickup-art` on the pickup itself.
- Start and Portal artwork share `--endpoint-art-height` (180px) and keep their native aspect ratios. The artwork height does not change the ground blocks or collision geometry.
- The system adds a hidden `.kill-zone` unless the level already has one. It is not part of the authored tile row.
- Level markup can use classes, IDs, nested elements, and child tiles. The browser renders the level HTML with system CSS followed by the learner's CSS.

## Game objects and physics

`gameobjects.yaml` defines recognized game object classes and configurable parameters. A DOM element becomes a game object when it has a configured class; its classes also act as its tags. A `data-<parameter>` attribute overrides that parameter's configured default on the element.

The game evaluates physics continuously while running:

- Gravity defaults to `980px/s²` and the run speed defaults to `180px/s`; level options and the `level` game object can set them.
- The runner spawns with its center 75% of the way from the left edge of the `#start` ground block (the default, same as class `right`). Add class `left` to `#start` to spawn at 25% or `middle` for 50%; the runner always stays fully on the platform. Admin reports missing Start and Portal blocks separately for Initial and Solution HTML, or together when they share the same HTML. Endpoints must be written explicitly; there is no `.tile.start` / `.tile.portal` shorthand.
- The runner world width is measured from the flexed `<main class="level">` content. It is not a per-level option.
- The runner world is 300px tall. Leave `main.level` height to the system stylesheet so ground at `.level-0` aligns with the bottom of the game. Admin can scale the preview down to fit its pane.
- The player's collision box is 40 × 60 px. Sprite offsets align the runner's feet to the bottom of that box on the ground.
- A non-zero solid border is a collider. Top, right, bottom, and left edges are checked independently, including transformed or angled borders. The player follows sloped collision edges.
- Ground borders styled `dotted` or `dashed` retain a walkable top edge. Other border styles only collide when they are solid.
- Collision visualization highlights only active colliding edges in green. **Highlight tiles** outlines objects, including spacers.
- There is no `.collider` class requirement. Border styles define collision surfaces.
- Ground actions begin when the player reaches the middle of the tile. Dotted ground slows the runner; dashed ground speeds the runner up; a red ground background stops the runner.
- A brown block launches a jump on top contact. A brown block reverses direction on side contact. Jump height presets are `small` = 30px, `medium` = 50px, and `high` = 100px; their values belong in `gameobjects.yaml` and can be overridden by the corresponding `data-<parameter>` attribute. Horizontal landing reach follows tile widths and current run speed: matching-width landing tiles are targeted about one-third of a tile into the next platform.
- Each collision/trigger update announces the full set of newly contacted objects through the game status message.
- Trigger objects use classes such as `.trigger`, `.gem`, `.health`, `.enemy`, `.spike`, `.hazard`, `.portal`, and `.exit`. The `#portal` ground block completes the run when the player touches a collidable border and the player's horizontal center is strictly within 15px of the block's midpoint, from either direction. Touching neighboring ground or passing over the portal in the air does not count. Pickable gems increase the gem count, health restores a heart, and hazards remove health and knock the player back.

### Spikes and teleports

- A `.spike` is a lethal trigger: its rendered collision box ignores 5px at each horizontal end, then the first overlap inside that box removes all remaining hearts. `data-damage` cannot make a spike nonlethal. CSS cannot remove its class tag, but collision uses the current rendered box: `display: none` removes the box, while `visibility: hidden`, zero opacity, and clipping leave its geometry. Shared `system.css` also forces spike artwork visible and unclipped. See `examples/01-05-spike-hazard/` for hazard triggers and `examples/01-11-spikes/` for focus/hover-controlled manual spikes and an animated spike. Pointer interaction for a level must be enabled in its options; the player can interact with the level only while it is running.
- Teleports are game-specific, not a browser CSS feature. A `.teleport.start` matches exactly one `.teleport.end` with the same non-transparent computed `background-color`; no match or multiple matching ends means no destination. The start needs solid-border contact and must reach its action point; the destination must also have `.ground` with a solid top border. Keep each pair's color unique. Avoid red ground endpoints because red ground stops the runner. See `examples/01-12-teleports/`.

- `restrictions.forbiddenSelectors` lists plain-language selector rules (one per line in Level Admin), tested against each comma-separated selector in the learner's CSS (see `app/selector-rules.ts`): `class` (any class selector), `.bottom` (that class anywhere in a selector), `id`, `#hero`, `element` (any element selector), `single element` (a selector that is just one element), `div, span` (those elements), `*` (universal selector), `attribute`, `pseudo`, and `"div > *"` (quoted: exact match, whitespace around combinators ignored). `restrictions.forbiddenProperties` lists properties or `property: value` declarations. Any occurrence in the learner's CSS counts, including ones in the starter. Violations are underlined in the CSS editor and turn a completed run into a “Solution Not Accepted” result that is not recorded.
- Optional `restrictions.allowedSelectors` and `restrictions.allowedProperties` are independent allowlists. An omitted or empty list imposes no allowlist. Each selector in a comma-separated rule must exactly match an allowed entry (including case and internal whitespace). Each property entry allows any value, while `property: value` permits only that exact value, including `!important` if used; ordinary property names are case-insensitive; custom property names are case-sensitive. Existing prohibitions still apply. All learner CSS, including starter rules, is checked. When either allowlist is active, CSS escapes and at-rules are rejected; comments inside a selector and nested CSS rules are also rejected when selectors are limited. Editable HTML cannot contain inline style attributes, `<style>`, stylesheet links, or embedded documents; lock HTML to retain fixed styling. Runner violations are marked and reject completion; builder checks reject violations before scoring. The Admin Level tab edits both lists, and the Rules panel displays them. Choose allowances that include the starter and solution. Extra allowed choices can provide plausible distractors or multiple valid solutions, but must not let learners earn full credit without meeting the learning objectives. Test them adversarially.
- `restrictions.readonlyHtml` and `restrictions.readonlyCss` make the corresponding learner source editor view-only when set to `true`; both default to `false`. In the runner view, a lock icon marks each read-only tab. These settings do not restrict editing or formatting in Level Admin. If a solution uses “Same as initial,” edit the shared source in the Initial version.
- Jump, speed, stop, health, hazard, gem, and portal parameters live in `gameobjects.yaml`. A `data-<parameter>` attribute on the HTML element overrides its configured value.
- The idle sprite is shown before play and when the player stops. Its render size and offset compensate for extra transparent padding so the visible character matches the running sprite without changing the collision box. The run sprite is shown while moving on the ground; the jump sprite is shown while airborne. On portal contact, the jump animation plays for the configured win duration, then the player returns to idle.

## Run controls and results

A loaded or reset level places the player at the start in the idle state and shows **Play**. Play changes the controls to **Pause** and **Reset**. Pause freezes the run; Resume continues it without resetting. Reset restores the start position, player animation, lives, timer, and collected objects.

Falling into the kill zone or losing all lives shows an animated **You Died** dialog with **Close**. Close resets the level so only **Play** remains. Reaching the portal shows an animated **You Win!** results dialog. It offers **Next** when another level exists and **Restart**; the final level uses the game-completion message.

### Score calculation

- Time score is the percentage of `parSeconds` remaining, clamped to 0–100.
- HTML and CSS budget scores are calculated separately. At or below budget, a category scores 100. Above budget, its score is `max(0, 100 × (1 − overage / budget))`. A zero budget scores 100 only when no code is used.
- Budget score averages only the editable sources. The results omit read-only sources, and Admin disables their budget fields without clearing the stored values.
- Gems are worth equal portions of the gem score. Partial gem scores round down; collecting the final gem brings the category to 100. Levels without gems omit the category from the calculation and results.
- Total score is a rounded weighted average: budget × 2, gems × 4, and time × 1. Edit `RUNNER_SCORE_WEIGHTS` in [game-rules.ts](../app/game-rules.ts) to change these multipliers. If both sources are read-only or the level has no gems, omit the corresponding category and its weight.
- Star thresholds: below 20% is zero stars; 20–34% is one; 35–54% is two; 55–69% is three; 70–84% is four; 85–100% is five. The total counts up and earned stars appear in sequence with zoom-and-fade animation.

## Player editor

The player workspace keeps the rendered world in an iframe and provides HTML, CSS, and Options tabs. HTML and CSS edits update the rendered level and budget meters reactively. Options include **Highlight solid borders** and **Highlight tiles**. The player can pan the world by dragging and use the scrollbar to move between the exact start and end positions.

Budget rules apply to editable source only:

- HTML: each element costs 5 and each attribute costs 1. Subtract the starter HTML's cost from both the learner's usage and the configured HTML budget, flooring both at zero. Formatting and line breaks do not change the cost.
- CSS: each selector in a selector list costs 2 and each declaration costs 1. CSS usage counts the full editable stylesheet.

The engine and `system.css` are outside the editors and do not count. Levels set `scoring.htmlBudget` and `scoring.cssBudget` independently. Restriction violations block a run; budget overages affect the score.

The class-selector level includes an `index.test.ts` browser completion check using the course's `skillpies-testing` and `dom-testing` host helpers. It intentionally fails on the unfinished starter and passes on `solution.html`. These hosted browser checks are excluded from the Next.js application type-check.

## Admin editor

Admin uses `/admin/gem-runner/[locale]/[world]/[level]` and has the same level playback controls and display options as the player.

In the game or admin preview, hover over a game element to see its formatted, syntax-highlighted outer HTML. Display options are arranged in two columns when the panel is wide enough and stack in narrow panels. Turn on **Display options → Auto Annotate** to show each block's classes, IDs, attributes, and inline properties as text without tinting the block. These labels do not change the level source or its budget.

In the game view, **Options** and **Inspector** sit beside **Tutorial** and **Objective**. Click an element in the game world to select it, then open **Inspector** to read its computed styles as a CSS rule. Both the game Inspector and the admin tile inspector show resolved values for properties set by matching stylesheets or inline styles, not the browser's full list of defaults. The other group contains the HTML and CSS editors and the run controls.

- The level header has a modal selector with search by level name or short description, plus previous/next chevrons. Level IDs retain their `XX-YY-ID` prefix when edited.
- HTML and CSS tabs switch between initial and solution source. Objective and Tutorial tabs use Monaco to edit localized presentation HTML and render the React Reveal preview after a short delay. The Level tab edits level metadata, physics options, scoring budgets, and restrictions. Options is a separate tab beside the source tabs and applies in edit and play modes.
- Admin can preview initial, solution, or hidden source and can play the selected version.
- The HTML and CSS source summary shows whether each editor is editable or read-only for learners, alongside the restriction counts.
- Clicking the rendered level selects a tile, including a spacer, and opens the inspector to the right of the preview. Drag the divider to resize it; the inspector scrolls independently. Clicking the background deselects the tile. The inspector exposes its class, ID, inline style, image source, text, computed styles, and outer HTML. Its searchable preset picker previews and inserts jump, stop, slow, speed, gem, heart, ground, start, spikes, finish, turn, enemy, spacer, or plain block tiles. It supports inserting after the selected parent tile (even when a child is selected) or deleting the tile. Image source and centered tile text can be edited.
- In the admin preview, custom HTML elements (including images and blocks without a built-in tile class) can be selected and edited. Clicking a generated part of a shorthand tile selects the authored tile. Drag horizontally to move a tile within its row; dragging a child moves the tile that contains it. Levels can be reordered by dragging their handles in the level list.
- **Highlight solid borders** and **Highlight tiles** work in edit mode as well as play mode. Tile outlines follow the rendered bounds of authored blocks, including blocks with custom classes such as `.panel`.
- Saving writes admin changes to the level's public HTML, CSS, YAML, Markdown, and locale index files. Creating a level adds its files and registers it in the public index.

## Localization and accessibility

`en-US` is the default locale. Each active locale has its own ordered `levels.<locale>.json` for localized world names, level names, and short descriptions; objective and tutorial slides live beside each level definition. Example definitions remain separate under `examples/`. Routes include locale, world, and level IDs. Keep code identifiers and CSS syntax unchanged when localizing human-readable text.

Dialogs and editor controls have accessible names and keyboard interaction. Status messages use live regions. Preserve visible focus, readable contrast, touch-sized controls, and reduced-motion support for animated feedback.
