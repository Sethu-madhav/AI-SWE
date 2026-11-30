import { arrow, cross, defineRecipe, ellipsePoly, focusRing, wash, type Box, type Ink, type PaintKey, type Pt } from "@/lib/ink"
import { NODE_ROLE, type NodeKind, type NodeRole } from "./model"
import type { EdgeDef } from "./timeline"

export const ROLE_PAINT: Readonly<Record<NodeRole, PaintKey>> = {
  outside: "pencil",
  agent: "grass",
  memory: "sky",
  index: "lemon",
  skill: "tangerine",
  docs: "grape",
  exec: "teal",
  guard: "tomato",
  eval: "bubblegum",
}

const UNIT_W = 100
const UNIT_H = 66
const FILL_ALPHA = 0.42

interface Pad {
  fill(pts: readonly Pt[]): void
  ink(pts: readonly Pt[]): void
  pencil(pts: readonly Pt[]): void
  dot(x: number, y: number, r: number): void
  solid(pts: readonly Pt[]): void
}

function pad(ink: Ink, b: Box, color: PaintKey): Pad {
  const sx = b.w / UNIT_W
  const sy = b.h / UNIT_H
  const at = (pts: readonly Pt[]): Pt[] => pts.map(([x, y]) => [x * sx, y * sy])
  return {
    fill: (pts) => { wash(ink, at(pts), color, { alpha: FILL_ALPHA, material: "wash" }) },
    ink: (pts) => { ink.stroke(at(pts), "ink", { end: "soft", start: "soft" }) },
    pencil: (pts) => { ink.stroke(at(pts), "pencil", { end: "soft", start: "soft" }) },
    dot: (x, y, r) => { ink.poly("marker", ellipsePoly(x * sx, y * sy, r * sx, r * sy, 12), "ink", 0.95) },
    solid: (pts) => { ink.poly("marker", at(pts), "ink", 0.95) },
  }
}

const rect = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]]
const seg = (x1: number, y1: number, x2: number, y2: number): Pt[] => [[x1, y1], [x2, y2]]

export const NODE_SHAPES: Readonly<Record<NodeKind, (p: Pad) => void>> = {
  user: (p) => {
    p.fill(rect(22, 8, 56, 38))
    p.ink(rect(22, 8, 56, 38))
    p.ink([[12, 52], [88, 52], [82, 59], [18, 59], [12, 52]])
    p.ink([[33, 21], [41, 27], [33, 33]])
    p.pencil(seg(45, 33, 57, 33))
  },
  agent: (p) => {
    p.fill(rect(24, 14, 52, 44))
    p.ink(rect(24, 14, 52, 44))
    p.ink(seg(50, 4, 50, 14))
    p.dot(50, 4, 2.5)
    p.dot(38, 31, 3)
    p.dot(62, 31, 3)
    p.pencil(seg(38, 46, 62, 46))
  },
  subagent: (p) => {
    p.fill(rect(40, 14, 46, 38))
    p.ink(seg(8, 33, 28, 33))
    p.ink([[28, 33], [40, 18]])
    p.ink([[28, 33], [40, 48]])
    p.ink(rect(40, 14, 46, 38))
    p.dot(55, 29, 2.6)
    p.dot(71, 29, 2.6)
    p.pencil(seg(55, 42, 71, 42))
  },
  context: (p) => {
    p.ink(rect(24, 6, 52, 54))
    p.fill(rect(30, 13, 40, 7))
    p.ink(rect(30, 13, 40, 7))
    p.fill(rect(30, 24, 34, 7))
    p.ink(rect(30, 24, 34, 7))
    p.fill(rect(30, 35, 26, 7))
    p.ink(rect(30, 35, 26, 7))
    p.pencil(rect(30, 46, 40, 7))
  },
  catalog: (p) => {
    p.fill(rect(16, 20, 68, 40))
    p.ink([[20, 20], [20, 12], [36, 12], [36, 20]])
    p.ink([[38, 20], [38, 12], [54, 12], [54, 20]])
    p.ink([[56, 20], [56, 12], [72, 12], [72, 20]])
    p.ink(rect(16, 20, 68, 40))
    p.pencil(seg(26, 32, 72, 32))
    p.pencil(seg(26, 42, 66, 42))
    p.pencil(seg(26, 51, 56, 51))
  },
  skill: (p) => {
    const page: Pt[] = [[24, 6], [64, 6], [76, 18], [76, 60], [24, 60], [24, 6]]
    p.fill(page)
    p.ink(page)
    p.ink([[64, 6], [64, 18], [76, 18]])
    p.ink(seg(30, 24, 68, 24))
    for (const y of [34, 43, 52]) {
      p.dot(33, y, 2)
      p.pencil(seg(40, y, 66, y))
    }
  },
  refs: (p) => {
    p.fill(rect(24, 16, 42, 44))
    p.ink([[36, 6], [78, 6], [78, 48]])
    p.ink([[30, 11], [72, 11], [72, 53]])
    p.ink(rect(24, 16, 42, 44))
    p.pencil(seg(31, 28, 59, 28))
    p.pencil(seg(31, 38, 59, 38))
    p.pencil(seg(31, 48, 53, 48))
  },
  script: (p) => {
    p.fill(rect(16, 10, 68, 46))
    p.ink(rect(16, 10, 68, 46))
    p.ink(seg(16, 21, 84, 21))
    p.ink([[26, 31], [34, 37], [26, 43]])
    p.ink(seg(38, 43, 50, 43))
    p.solid([[68, 27], [60, 38], [66, 38], [62, 49], [73, 35], [67, 35], [68, 27]])
  },
  fs: (p) => {
    const folder: Pt[] = [[16, 16], [40, 16], [46, 23], [84, 23], [84, 58], [16, 58], [16, 16]]
    p.fill(folder)
    p.ink(folder)
    p.pencil(seg(26, 36, 72, 36))
    p.pencil(seg(26, 46, 62, 46))
  },
  rules: (p) => {
    p.fill(rect(24, 12, 52, 48))
    p.ink(rect(24, 12, 52, 48))
    p.ink(rect(38, 6, 24, 9))
    for (const y of [27, 38, 49]) {
      p.dot(33, y, 2)
      p.pencil(seg(40, y, 67, y))
    }
  },
  hook: (p) => {
    const shield: Pt[] = [[50, 6], [76, 14], [76, 32], [70, 46], [50, 60], [30, 46], [24, 32], [24, 14], [50, 6]]
    p.fill(shield)
    p.ink(shield)
    p.ink([[38, 33], [47, 42], [63, 24]])
  },
  mcp: (p) => {
    p.fill(rect(16, 20, 28, 26))
    p.fill(rect(56, 16, 28, 34))
    p.ink(seg(6, 33, 16, 33))
    p.ink(rect(16, 20, 28, 26))
    p.ink(seg(44, 27, 54, 27))
    p.ink(seg(44, 39, 54, 39))
    p.ink(rect(56, 16, 28, 34))
    p.ink(seg(84, 33, 94, 33))
  },
  eval: (p) => {
    p.ink(rect(20, 8, 60, 50))
    p.fill(rect(30, 38, 8, 14))
    p.ink(rect(30, 38, 8, 14))
    p.fill(rect(44, 28, 8, 24))
    p.ink(rect(44, 28, 8, 24))
    p.fill(rect(58, 18, 8, 34))
    p.ink(rect(58, 18, 8, 34))
    p.ink([[28, 19], [32, 23], [40, 14]])
  },
}

export const sceneNodeRecipe = defineRecipe<{ kind: NodeKind }>({
  id: "scene-node",
  layers: ["rest", "focus", "invalid"],
  pad: 14,
  draw(ink, b, { kind }) {
    ink.layer("rest", () => NODE_SHAPES[kind](pad(ink, b, ROLE_PAINT[NODE_ROLE[kind]])))
    ink.layer("focus", () => focusRing(ink, 0, 0, b.w, b.h, { gap: 5 }))
    ink.layer("invalid", () => {
      const s = Math.min(b.w, b.h) * 0.8
      cross(ink, (b.w - s) / 2, (b.h - s) / 2, s)
    })
  },
})

export interface EdgeParams { x1: number; y1: number; x2: number; y2: number; heads: EdgeDef<string>["heads"] }

export const sceneEdgeRecipe = defineRecipe<EdgeParams>({
  id: "scene-edge",
  layers: ["rest", "checked"],
  pad: 10,
  draw(ink, _b, p) {
    const drawEdge = (color: "pencil" | "blue") => {
      if (p.heads === "a->b") arrow(ink, p.x1, p.y1, p.x2, p.y2, { pen: color, curve: 0 })
      else if (p.heads === "b->a") arrow(ink, p.x2, p.y2, p.x1, p.y1, { pen: color, curve: 0 })
      else {
        const mx = (p.x1 + p.x2) / 2
        const my = (p.y1 + p.y2) / 2
        arrow(ink, mx, my, p.x1, p.y1, { pen: color, curve: 0 })
        arrow(ink, mx, my, p.x2, p.y2, { pen: color, curve: 0 })
      }
    }
    ink.layer("rest", () => drawEdge("pencil"))
    ink.layer("checked", () => drawEdge("blue"))
  },
})
