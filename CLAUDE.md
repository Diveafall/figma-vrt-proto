# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Figma-to-Code Visual Regression Testing (VRT) prototype** that verifies React components match their Figma designs. The workflow captures Figma screenshots as baselines, renders components in an isolated harness, and uses Playwright to compare renders against baselines.

## Commands

```bash
pnpm run dev              # Start dev server on http://localhost:3000
pnpm run build            # TypeScript check + Vite production build
pnpm run lint             # Run ESLint
pnpm run vrt              # Run all visual regression tests
pnpm run vrt:update       # Update baseline snapshots
pnpm run vrt:ui           # Open Playwright UI mode
```

Run a specific VRT test:
```bash
pnpm run vrt -- visual-tests/[component].spec.ts
```

Create baseline from Figma (requires `FIGMA_ACCESS_TOKEN` env var):
```bash
pnpm run baseline:figma "<figma-url>" <component-name>
```

## Architecture

### Visual Test Harness
Components render in isolation via URL parameters:
```
http://localhost:3000/?component=role-details-card&width=1280&height=150
```

- `src/harness/harness.tsx` - Sandbox wrapper that constrains dimensions
- `src/harness/harness-app.tsx` - Entry point with component registry and AnvilProvider

### Adding New Components

1. Create component in `src/components/[name]/`:
   - `[name].tsx` - Component implementation
   - `[name].module.scss` - SCSS module styles
   - `index.ts` - Barrel export

2. Register in `src/harness/harness-app.tsx` components registry

3. Create VRT test in `visual-tests/[name].spec.ts`

4. Run `pnpm run vrt:update` to generate baseline snapshot

### Visual Tests Structure
```
visual-tests/
├── playwright.config.ts              # 5% diff tolerance, localhost:3000
├── baselines/
│   └── [component].spec.ts-snapshots/  # Snapshot folder per spec file
│       └── [test-name]-chromium-darwin.png
├── test-results/                     # Diff images on failure
└── [component].spec.ts               # Test files
```

### Figma Integration

**Manual baseline creation** (CLI script):
```bash
FIGMA_ACCESS_TOKEN=xxx pnpm run baseline:figma "https://figma.com/design/abc/File?node-id=34-12886" my-component
```
This fetches the Figma node screenshot, extracts dimensions, and saves as a Playwright baseline.

**MCP tools** (when available):
- `get_design_context` - Extract component structure and styles
- `get_screenshot` - Capture design as baseline reference
- `get_metadata` - Get exact dimensions (width x height)

## Styling

- Use SCSS modules with `.module.scss` extension
- Import as: `import * as Styles from './component.module.scss'`
- Anvil2 components available via `@servicetitan/anvil2`
