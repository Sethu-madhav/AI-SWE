import { expect, test } from "vitest"
import { defineScene } from "./model"
import { compile } from "./timeline"
import { cellFor, layoutScene, lintLayout, MIN_CELL, pointOn } from "./layout"

test("edge through a third node is reported", () => {
  const straight = compile(
    defineScene({
      a: { kind: "user", label: "A", at: [0, 0] },
      m: { kind: "rules", label: "M", at: [1, 0] },
      b: { kind: "agent", label: "B", at: [2, 0] },
    }).steps((s) => ({ go: s.step("A sends to B.", s.send("a", "b")) })),
  )

  expect(lintLayout(straight)).toEqual(["edge a~b crosses m"])

  const diagonal = compile(
    defineScene({
      a: { kind: "user", label: "A", at: [0, 0] },
      m: { kind: "rules", label: "M", at: [1, 1] },
      b: { kind: "agent", label: "B", at: [2, 2] },
    }).steps((s) => ({ go: s.step("A sends to B.", s.send("a", "b")) })),
  )

  expect(lintLayout(diagonal)).toEqual(["edge a~b crosses m"])
})

test("edge that clears every node is not reported", () => {
  const timeline = compile(
    defineScene({
      a: { kind: "user", label: "A", at: [0, 0] },
      m: { kind: "rules", label: "M", at: [1, 1] },
      b: { kind: "agent", label: "B", at: [2, 1] },
    }).steps((s) => ({ go: s.step("A sends to B.", s.send("a", "b")) })),
  )

  expect(lintLayout(timeline)).toEqual([])
})

test("node outside the 8 by 5 grid is reported", () => {
  const wide = compile(
    defineScene({
      m: { kind: "agent", label: "M", at: [8, 0] },
    }).steps((s) => ({ go: s.step("M waits.", s.focus("m")) })),
  )

  expect(lintLayout(wide)).toEqual(["m is outside the grid"])

  const tall = compile(
    defineScene({
      m: { kind: "agent", label: "M", at: [0, 5] },
    }).steps((s) => ({ go: s.step("M waits.", s.focus("m")) })),
  )

  expect(lintLayout(tall)).toEqual(["m is outside the grid"])
})

test("edge that passes near a node's center is reported", () => {
  const timeline = compile(
    defineScene({
      a: { kind: "user", label: "A", at: [0, 0] },
      m: { kind: "rules", label: "M", at: [1, 0] },
      b: { kind: "agent", label: "B", at: [3, 1] },
    }).steps((s) => ({ go: s.step("A sends to B.", s.send("a", "b")) })),
  )

  expect(lintLayout(timeline)).toEqual(["edge a~b crosses m"])
})

const wide = compile(
  defineScene({
    user: { kind: "user", label: "Developer", at: [0, 1] },
    rules: { kind: "rules", label: "AGENTS.md", at: [2, 0] },
    context: { kind: "context", label: "Context window", at: [4, 1] },
    agent: { kind: "agent", label: "Coding agent", at: [6, 1] },
    fs: { kind: "fs", label: "App files", at: [6, 2] },
  }).steps((s) => ({
    go: s.step("Go.", s.send("user", "context"), s.send("rules", "context"), s.send("context", "agent"), s.send("agent", "fs")),
  })),
)

const flow = compile(
  defineScene({
    you: { kind: "user", label: "You", at: [0, 1] },
    agent: { kind: "agent", label: "Agent", at: [2, 1] },
    skill: { kind: "skill", label: "Skill", at: [4, 0] },
    refs: { kind: "refs", label: "Refs", at: [4, 2], hidden: true },
  }).steps((s) => ({
    go: s.step("Go.", s.send("you", "agent"), s.send("agent", "skill"), s.send("skill", "agent", "steps", "response")),
    more: s.step("More.", s.show("refs"), s.send("agent", "refs")),
  })),
)

test("cellPx is bucketed to 4 and clamped", () => {
  expect([500, 100, 5000].map((width) => layoutScene(flow, width).cellPx)).toEqual([84, MIN_CELL, 128])
})

test("same width bucket gives identical layout", () => {
  expect(layoutScene(flow, 485)).toEqual(layoutScene(flow, 498))
})

test("a seven column scene fits phone widths without scrolling", () => {
  for (const width of [296, 326, 358]) {
    const layout = layoutScene(wide, width)
    expect(layout.width).toBeLessThanOrEqual(width)
    expect(cellFor(7, width)).toBe(layout.cellPx)
    expect(layout.labelPx).toBeGreaterThanOrEqual(12)
  }
})

test("nodes and labels stay inside the stage", () => {
  for (const width of [296, 326, 728]) {
    const layout = layoutScene(wide, width)
    for (const rect of Object.values(layout.nodes)) {
      const cx = rect.x + rect.w / 2
      expect(rect.y).toBeGreaterThanOrEqual(layout.linePx)
      expect(rect.y + rect.h + 4 + 2 * layout.linePx).toBeLessThanOrEqual(layout.height)
      expect(cx - layout.cellPx).toBeGreaterThanOrEqual(-layout.labelW / 2)
      expect(cx + layout.labelW / 2).toBeLessThanOrEqual(layout.width + layout.labelW / 4)
    }
  }
})

test("an edge leaving a node's bottom starts below its label", () => {
  for (const width of [326, 728]) {
    const layout = layoutScene(wide, width)
    const agent = layout.nodes.agent
    const edge = layout.edges["agent~fs"]
    expect(edge.x1).toBe(edge.x2)
    expect(Math.min(edge.y1, edge.y2)).toBeGreaterThanOrEqual(agent.y + agent.h + 4 + layout.linePx)
    expect(Math.abs(edge.y2 - edge.y1)).toBeGreaterThanOrEqual(12)
  }
})

test("node rects are integers", () => {
  for (const width of [300, 517, 733, 1200]) {
    for (const rect of Object.values(layoutScene(flow, width).nodes)) {
      expect([rect.x, rect.y, rect.w, rect.h].every(Number.isInteger)).toBe(true)
      expect(rect.w % 4).toBe(0)
      expect(rect.h % 2).toBe(0)
    }
  }
})

test("edge endpoints clipped outside both node rects", () => {
  const layout = layoutScene(flow, 517)
  for (const edge of Object.values(layout.edges)) {
    const [a, b] = edge.id.split("~")
    for (const rect of [layout.nodes[a], layout.nodes[b]]) {
      for (const [x, y] of [[edge.x1, edge.y1], [edge.x2, edge.y2]]) {
        expect(x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h).toBe(false)
      }
    }
  }
})

test("pointOn u=0 at from, u=1 at to, reversed when from is b", () => {
  const edge = layoutScene(flow, 517).edges["agent~you"]
  expect(pointOn(edge, true, 0)).toEqual([edge.x1, edge.y1])
  expect(pointOn(edge, true, 1)).toEqual([edge.x2, edge.y2])
  expect(pointOn(edge, false, 0)).toEqual([edge.x2, edge.y2])
  expect(pointOn(edge, false, 1)).toEqual([edge.x1, edge.y1])
})
