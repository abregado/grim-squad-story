# Grim Squad Story

PWA narrative dashboard. Players navigate branching grimdark stories via choices, tags, and briefing moments. Vanilla TypeScript, no framework.

## Commands

- `npm run dev` — build + watch + serve on :3000
- `npm run build` — type-check + minify to `dist/`

## Structure

```
src/
  main.ts            router; Screen union type drives which screen is mounted
  types/             story.ts (data shapes), state.ts (SaveSlot, RuntimeState)
  data/              stories.ts (registry), sample-story.json
  engine/            story-engine.ts (pure state), save-manager.ts (localStorage)
  screens/           main-menu, story-select, team-select, game-screen
  tabs/              narrative-tab, briefing-tab, moments-tab
  components/        dialog, story-node, moment-card
  styles/            main.css, theme.css, components.css
public/              manifest.json, sw.js, icons/
```

## State model

`SaveSlot.history` is the only thing saved. `deriveState()` recomputes all runtime state from it on every change and on load.

Moment history entries use `nodeIndex: -1`; the node is found via `fromMomentKurzel`. A moment is *visited* (card greyed) when clicked; it is *chose* only when the user picks a choice inside it. `unlockedKurzels` propagation uses *chose*, not *visited*.

**Briefing visibility:** count choices with `continueAfter: true` in history. Odd = briefing visible (nth briefing node, n = `Math.ceil(count/2) − 1`). Even = hidden.

## Adding a story

1. Add `src/data/your-story.json` conforming to `Story` in `src/types/story.ts`.
2. Import and push into `STORIES` in `src/data/stories.ts`.
