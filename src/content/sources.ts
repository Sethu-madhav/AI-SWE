export type Rule = "link" | "link-only"

export interface SourceInfo {
  readonly rule: Rule
  readonly title: string
  readonly author: string
  readonly url: string
  readonly license: string
}

export const SOURCES = {
  "agentskills/agentskills": {
    rule: "link",
    title: "Agent Skills open specification",
    author: "Agent Skills",
    url: "https://github.com/agentskills/agentskills",
    license: "Apache-2.0",
  },
  "vercel-labs/skills": {
    rule: "link",
    title: "Vercel Labs skills CLI",
    author: "Vercel Labs",
    url: "https://github.com/vercel-labs/skills",
    license: "MIT",
  },
  "openai/codex": {
    rule: "link",
    title: "OpenAI Codex CLI",
    author: "OpenAI",
    url: "https://github.com/openai/codex",
    license: "Apache-2.0",
  },
  "google-gemini/gemini-cli": {
    rule: "link",
    title: "Google Gemini CLI",
    author: "Google",
    url: "https://github.com/google-gemini/gemini-cli",
    license: "Apache-2.0",
  },
  "anthropics/skills": {
    rule: "link-only",
    title: "Anthropic skills repository",
    author: "Anthropic",
    url: "https://github.com/anthropics/skills",
    license: "None",
  },
  "vercel-labs/agent-skills": {
    rule: "link-only",
    title: "Vercel Labs agent skills",
    author: "Vercel Labs",
    url: "https://github.com/vercel-labs/agent-skills",
    license: "None",
  },
} as const satisfies Record<string, SourceInfo>

export type RepoId = keyof typeof SOURCES

export interface SourceRef {
  readonly use: "link"
  readonly title: string
  readonly url: string
  readonly repo?: RepoId
}

export type Sources = readonly [SourceRef, ...SourceRef[]]

function toRule(text: string): Rule {
  if (text === "Link.") return "link"
  if (text === "Link only.") return "link-only"
  throw new Error(`Unknown rule: ${text}`)
}

export function parseSourcesTable(markdown: string): ReadonlyMap<string, Rule> {
  const lines = markdown.split("\n")
  const headerIndex = lines.findIndex((line) => line.startsWith("| Repo |"))
  if (headerIndex === -1) {
    throw new Error("Repo table not found")
  }
  const separator = lines[headerIndex + 1] ?? ""
  if (!/^\|[-:| ]+\|$/.test(separator.trim())) {
    throw new Error(`Repo table has no separator row: ${separator}`)
  }

  const rules = new Map<string, Rule>()
  for (const line of lines.slice(headerIndex + 2)) {
    if (!line.startsWith("|")) break
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim())
    const key = /^\[([^\]]+)\]\(/.exec(cells[0] ?? "")?.[1]
    const rule = cells[3]
    if (key === undefined || rule === undefined) {
      throw new Error(`Malformed Repo row: ${line}`)
    }
    if (rules.has(key)) {
      throw new Error(`Duplicate Repo row: ${key}`)
    }
    rules.set(key, toRule(rule))
  }
  return rules
}
