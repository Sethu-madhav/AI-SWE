# Project instructions and guidelines

## Package management and tool execution

- **Package manager.** Always use **`pnpm`** (`pnpm install`, `pnpm add`, `pnpm remove`, `pnpm run <script>`).
- **Binary execution.** Always use **`pnpm dlx`** instead of `npx` for one-off CLI packages.
- **Banned managers.** Never run `npm`, `npx`, `yarn`, or `bun`.

## Component library and diagrams

- **UI components.** Looseleaf hand-drawn components live in `src/components/ui/` with registry `@looseleaf` in `components.json` and paper/ink engine in `src/lib/ink/`.
- **Scene diagrams.** Every lesson includes a step-by-step animated diagram built with `defineScene` and rendered with `src/scene/ink.ts` recognizable hand-drawn agent-runtime node shapes colored by role.
- **Recipe rule.** `defineRecipe` may only be called at top-level module scope in `src/scene/ink.ts` or `src/lib/ink/recipes/*.ts`.

## Plain prose rules (`unslop`)

Every doc, curriculum file, lesson body, scene caption, build lab, and quiz question or explanation must pass these checks:

1. No em dashes (`—`), en dashes (`–`), or spaced hyphen dashes (` - `) in prose. Use periods or commas.
2. No decorative emojis in headings, prose, callouts, or quiz text.
3. Curly quotes (`“ ” ‘ ’`) are banned. Use straight quotes (`"` and `'`).
4. Sentence case headings everywhere (`## Progressive disclosure and the context budget`, never Title Case).
5. Avoid AI filler vocabulary (`crucial`, `delve`, `landscape`, `pivotal`, `showcase`, `tapestry`, `testament`, `underscore`, `vibrant`, `utilize`, `leverage`, `facilitate`, `numerous`, `paradigm`, `modality`, `flywheel`, `north star`, `serves as`, `stands as`, `boasts`).
6. Prefer short, active sentences with concrete mechanisms, file paths, and numbers.
