# Builder verification

Generate the reference and mask from the verified solution:

```sh
node public/game/levels/03-06-builder-repair-festival-theme/capture-reference.mjs
```

The capture script checks the browser-rendered source budgets, reproducible solution image, visual score, and the level's starter and solution assertions. Inspect the source manually for the intended cascade repair because the visual score cannot require the removal of `!important`.
