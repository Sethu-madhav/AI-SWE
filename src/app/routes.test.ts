import { describe, expect, test } from "vitest"
import { href, parseRoute, type Route } from "@/app/routes"

const shapes: ReadonlyArray<Exclude<Route, { name: "not-found" }>> = [
  { name: "home" },
  { name: "lesson", module: "skills", slug: "why-skills-exist" },
  { name: "lesson", module: "skills", slug: "café au lait", section: "what/why" },
  { name: "lesson", module: "skills", slug: "why-skills-exist", step: "split" },
]

function randomStrings(count: number): string[] {
  const chars = "#/%abcdefghijklmnopqrstuvwxyz0123456789 .?&="
  let seed = 42
  const next = () => {
    seed = (seed * 16807) % 2147483647
    return seed
  }
  const values: string[] = []
  for (let i = 0; i < count; i += 1) {
    const length = next() % 31
    let value = ""
    for (let j = 0; j < length; j += 1) {
      value += chars[next() % chars.length]
    }
    values.push(value)
  }
  return values
}

describe("parseRoute", () => {
  test("empty hash is home", () => {
    expect(parseRoute("")).toEqual({ name: "home" })
    expect(parseRoute("#")).toEqual({ name: "home" })
  })

  test("#/ is home", () => {
    expect(parseRoute("#/")).toEqual({ name: "home" })
  })

  test("#/skills/why-skills-exist is lesson", () => {
    expect(parseRoute("#/skills/why-skills-exist")).toStrictEqual({
      name: "lesson",
      module: "skills",
      slug: "why-skills-exist",
    })
  })

  test("trailing slash is ignored", () => {
    expect(parseRoute("#/skills/why-skills-exist/")).toEqual(parseRoute("#/skills/why-skills-exist"))
  })

  test("missing leading slash is tolerated", () => {
    expect(parseRoute("#skills/why-skills-exist")).toStrictEqual({
      name: "lesson",
      module: "skills",
      slug: "why-skills-exist",
    })
  })

  test("#/skills/why-skills-exist/build-lab sets section", () => {
    expect(parseRoute("#/skills/why-skills-exist/build-lab")).toStrictEqual({
      name: "lesson",
      module: "skills",
      slug: "why-skills-exist",
      section: "build-lab",
    })
  })

  test("#/skills/why-skills-exist/step/split sets step", () => {
    expect(parseRoute("#/skills/why-skills-exist/step/split")).toStrictEqual({
      name: "lesson",
      module: "skills",
      slug: "why-skills-exist",
      step: "split",
    })
  })

  test("a section may be named step", () => {
    expect(parseRoute("#/skills/x/step")).toStrictEqual({
      name: "lesson",
      module: "skills",
      slug: "x",
      section: "step",
    })
  })

  test("percent-encoded slug decodes", () => {
    expect(parseRoute("#/skills/caf%C3%A9")).toStrictEqual({
      name: "lesson",
      module: "skills",
      slug: "café",
    })
  })

  test("malformed percent-encoding is not-found", () => {
    expect(parseRoute("#/skills/%E0%A4%A")).toStrictEqual({ name: "not-found", path: "/skills/%E0%A4%A" })
  })

  test("planned or unknown module path is not-found", () => {
    expect(parseRoute("#/mcp/transports")).toStrictEqual({ name: "not-found", path: "/mcp/transports" })
    expect(parseRoute("#/agents/loops")).toStrictEqual({ name: "not-found", path: "/agents/loops" })
    expect(parseRoute("#/nowhere/x")).toStrictEqual({ name: "not-found", path: "/nowhere/x" })
  })

  test("#/skills/ with no slug is not-found", () => {
    expect(parseRoute("#/skills/")).toStrictEqual({ name: "not-found", path: "/skills/" })
  })

  test("empty segment is not-found", () => {
    expect(parseRoute("#/skills//x")).toStrictEqual({ name: "not-found", path: "/skills//x" })
  })

  test("extra segments are not-found", () => {
    expect(parseRoute("#/skills/x/a/b").name).toBe("not-found")
    expect(parseRoute("#/skills/x/step/a/b").name).toBe("not-found")
  })

  test("parseRoute never throws on 200 random strings", () => {
    const names = ["home", "lesson", "not-found"]
    const values = randomStrings(200)
    expect(values.join("")).toContain("/")
    expect(values.join("")).toContain("%")
    for (const value of values) {
      expect(names).toContain(parseRoute(value).name)
    }
  })
})

describe("href", () => {
  test("href round-trips every route shape", () => {
    for (const route of shapes) {
      expect(parseRoute(href(route))).toStrictEqual(route)
    }
  })

  test("href output starts with #/", () => {
    for (const route of shapes) {
      expect(href(route).startsWith("#/")).toBe(true)
    }
  })
})
