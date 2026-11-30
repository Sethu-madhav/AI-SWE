# AI SWE

Interactive learning web app for software engineers building with and building for AI coding agents. Every lesson pairs original prose, a step-by-step hand-drawn Looseleaf diagram, a hands-on local build lab, and a decision quiz.

## Modules

1. **Agent skills (live, Chapter 1 complete).** Know, learn, and build portable `SKILL.md` workflows, progressive disclosure, references, scripts, execution boundaries, evaluations, and security hardening.
2. **Model Context Protocol (planned).** Tool, resource, and prompt servers across coding agents.
3. **AI agent loops (planned).** Tool loops, context compaction, subagent delegation, and failure recovery.

See [implementation.md](./implementation.md) for the full 7-chapter, 25-lesson Module 1 curriculum and [docs/plan.md](./docs/plan.md) for the step-by-step build plan.

## Local development

Always use `pnpm`:

```bash
pnpm install
pnpm dev
```

## Verification commands

```bash
pnpm build
pnpm test
pnpm e2e
```

## License

MIT. See [LICENSE](./LICENSE) and [docs/sources.md](./docs/sources.md).
