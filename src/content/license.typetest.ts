import type { SourceRef } from "./sources"

export const specAsLink: SourceRef = {
  use: "link",
  repo: "agentskills/agentskills",
  title: "Agent Skills open specification",
  url: "https://github.com/agentskills/agentskills",
}

export const linkOnlyAsLink: SourceRef = {
  use: "link",
  repo: "anthropics/skills",
  title: "Anthropic skills repository",
  url: "https://github.com/anthropics/skills",
}

// @ts-expect-error no repo may be adapted, Apache-2.0 included
export const adaptSpec: SourceRef = { use: "adapted", repo: "agentskills/agentskills", title: "x", url: "https://example.com" }

// @ts-expect-error unlicensed repo is link only
export const adaptLinkOnly: SourceRef = { use: "adapted", repo: "anthropics/skills", title: "x", url: "https://example.com" }

// @ts-expect-error repo is not in the registry
export const unknownRepo: SourceRef = { use: "link", repo: "someone/random", title: "x", url: "https://example.com" }
