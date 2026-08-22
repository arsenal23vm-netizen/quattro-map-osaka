# Task 1: Standalone Vite Project and Test Harness

## Global constraints

- Work only in the independent repository at `jst-225-clock`.
- Use framework-free Vite and TypeScript.
- Production assets must work from a GitHub Pages repository subpath.
- Do not add clock UI or later-task behavior in this task.

## Files

- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/main.ts`
- Create: `src/smoke.test.ts`

## Interfaces

- Consumes: none
- Produces: `npm test`, `npm run typecheck`, `npm run build`; `#app` mount element

## Steps

1. Create `package.json` with `"type": "module"` and:

```json
{
  "scripts": {
    "dev": "vite",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc --noEmit",
    "build": "npm run typecheck && vite build"
  },
  "devDependencies": {
    "jsdom": "^26.1.0",
    "typescript": "^5.8.3",
    "vite": "^7.0.0",
    "vitest": "^3.2.4"
  }
}
```

2. Configure strict TypeScript with DOM libraries and Vitest globals. Configure
Vitest's environment as `jsdom`. Set Vite `base` from `VITE_BASE_PATH`, falling
back to `"./"`.

3. Write `src/smoke.test.ts`:

```ts
import { describe, expect, it } from "vitest";

describe("project harness", () => {
  it("runs TypeScript tests", () => {
    expect(2 + 2).toBe(4);
  });
});
```

4. Run `npm install`.

5. Run `npm test` and `npm run typecheck`. Expect one passing test and no type
errors.

6. Create `index.html` containing
`<main id="app" aria-busy="true">時計を読み込んでいます</main>` and load
`/src/main.ts`. `main.ts` replaces the loading text with `JST 225 Clock`.

7. Run `npm run build`. Expect `dist/index.html` and hashed assets.

8. Commit all task files with message:
`chore: scaffold JST 225 clock app`.

## Report contract

Write
`C:/Users/arsen/OneDrive/デスクトップ/javascript-study/quattro-map-osaka/.superpowers/sdd/2026-07-26-jst-225-clock/task-1-report.md`
containing:

- Status: `DONE`, `DONE_WITH_CONCERNS`, `NEEDS_CONTEXT`, or `BLOCKED`
- Files created
- Commands run and concise outputs
- Commit hash
- Self-review findings
- Concerns
