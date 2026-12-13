# Nav clearance regression evidence

The desktop clearance spec (`nav-desktop-clearance.spec.ts`) uses an 8px minimum gap between logo, link text, and controls. To confirm it catches the pre-R1 overlap at 1536px (search field vs. Karriere), check out commit `25e03af` (before `min-[1680px]` search gating), run the dev server, and execute:

```bash
pnpm exec playwright test __vibe_tests__/nav-desktop-clearance.spec.ts -g "1536.*no nav clearance.*/ \\(/ \\(top\\)"
```

Captured on 2025-12-13 against commit `25e03af` (2xl search field, no `min-[1680px]` gating):

```
Expected: >= 8
Received:    -59.90625   (gapBeforeControls at 1536px on /, top)
```

See `pre-r1-1536-failure.log` for the full Playwright output.