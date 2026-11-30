import type { EdgeId } from "./model"
import type { Timeline } from "./timeline"

export const GRID_COLS = 8
export const GRID_ROWS = 5
export const NODE_W = 0.78
export const NODE_H = 0.52
export const CELL_STEP = 4
export const MIN_CELL = 36
export const MAX_CELL = 128
export const EDGE_GAP = 6
export const EDGE_PAD = 8
/** Shortest visible edge line in px after trimming its ends. */
export const MIN_EDGE = 12
/** Line length in px a vertical edge between adjacent rows gets below the upper node's label. */
export const VERTICAL_EDGE = 26
/** Side padding, as a fraction of a cell, so labels under edge columns are not clipped. */
export const PAD_X = 0.35
/** Smallest node box width in px, so node art stays recognizable on phones. */
export const MIN_NODE_W = 40
/** Cells at or above this size use the larger label font. */
export const LARGE_LABEL_CELL = 72
/** Label box width, as a fraction of a cell. Nodes sit two columns apart, so this never meets a neighbor's label. */
export const LABEL_W = 1.7
/** Note box width, as a fraction of a cell. Notes are short, so they may reach over the empty columns beside a node. */
export const NOTE_W = 3.2
/** Gap between a node and its label (mt-1). */
export const LABEL_GAP = 4

export interface Rect { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
export interface EdgeGeom { readonly id: EdgeId; readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number; readonly host: Rect }
export interface Layout {
  readonly cellPx: number
  readonly rowPx: number
  readonly width: number
  readonly height: number
  /** Font size in px for node labels and notes. */
  readonly labelPx: number
  /** Line height in px for node labels and notes. */
  readonly linePx: number
  /** Max width in px of a node label. */
  readonly labelW: number
  /** Max width in px of a note above a node. */
  readonly noteW: number
  readonly nodes: Readonly<Record<string, Rect>>
  readonly edges: Readonly<Record<EdgeId, EdgeGeom>>
}

export function gridOf(timeline: Timeline): { readonly cols: number; readonly rows: number } {
  return Object.values(timeline.nodes).reduce((grid, node) => ({
    cols: Math.max(grid.cols, node.at[0] + 1),
    rows: Math.max(grid.rows, node.at[1] + 1),
  }), { cols: 0, rows: 0 })
}

/** Cell size in px for a container width, bucketed to CELL_STEP and clamped to MIN_CELL and MAX_CELL. */
export function cellFor(cols: number, width: number): number {
  return Math.min(MAX_CELL, Math.max(MIN_CELL, Math.floor(width / (cols + 2 * PAD_X) / CELL_STEP) * CELL_STEP))
}

/** Moves an edge endpoint off a node rect along the edge, plus room for the label when it leaves through the bottom. */
function endpoint(n: Rect, dx: number, dy: number, length: number, clear: number): readonly [number, number] {
  const cx = n.x + n.w / 2
  const cy = n.y + n.h / 2
  const tx = dx / length
  const ty = dy / length
  const sx = dx === 0 ? Infinity : n.w / 2 / Math.abs(dx)
  const sy = dy === 0 ? Infinity : n.h / 2 / Math.abs(dy)
  const bottom = dy > 0 && sy <= sx
  const edge = Math.min(sx, sy) * length
  // Keep at least MIN_EDGE px of line once both ends are trimmed (the far end mirrors this one).
  const extra = bottom ? Math.min(clear / ty, Math.max(0, length - 2 * (edge + EDGE_GAP) - MIN_EDGE)) : 0
  const d = edge + EDGE_GAP + extra
  return [Math.round(cx + tx * d), Math.round(cy + ty * d)]
}

/** Rough line count of a label at a font size and box width. Hand fonts run about 0.6em per character. */
export function labelLines(label: string, labelPx: number, labelW: number): number {
  const charW = labelPx * 0.6
  let lines = 1
  let line = 0
  for (const word of label.split(/(?<=[ /_])/)) {
    const w = word.trimEnd().length * charW
    if (line > 0 && line + w > labelW) {
      lines += 1
      line = word.length * charW
    } else {
      line += word.length * charW
    }
  }
  return lines
}

export function layoutScene(timeline: Timeline, width: number): Layout {
  const { cols, rows } = gridOf(timeline)
  const cellPx = cellFor(cols, width)
  const padX = Math.round(cellPx * PAD_X)
  const w = Math.max(MIN_NODE_W, Math.round(NODE_W * cellPx / 4) * 4)
  const h = Math.round(w * NODE_H / NODE_W / 2) * 2
  const labelPx = cellPx >= LARGE_LABEL_CELL ? 14 : 12
  const linePx = Math.round(labelPx * 1.25)
  // Room above a node for a one-line note, and below it for a two-line label.
  const noteBlock = linePx + 6
  const labelBlock = LABEL_GAP + 2 * linePx + 2
  const labelW = Math.round(cellPx * LABEL_W)
  const clears: Record<string, number> = {}
  for (const [id, def] of Object.entries(timeline.nodes)) clears[id] = LABEL_GAP + labelLines(def.label, labelPx, labelW) * linePx
  // A row fits a node, the tallest label above the last row, and either the next row's note or a short vertical arrow.
  const tallest = Math.max(LABEL_GAP + linePx, ...Object.entries(timeline.nodes).filter(([, def]) => def.at[1] < rows - 1).map(([id]) => clears[id]))
  const rowPx = Math.max(cellPx, Math.ceil((h + tallest + Math.max(noteBlock + 4, 2 * EDGE_GAP + VERTICAL_EDGE)) / 2) * 2)
  const nodes: Record<string, Rect> = {}
  for (const [id, def] of Object.entries(timeline.nodes)) {
    const [col, row] = def.at
    nodes[id] = { x: padX + col * cellPx + (cellPx - w) / 2, y: noteBlock + row * rowPx, w, h }
  }
  const edges: Record<EdgeId, EdgeGeom> = {}
  for (const edge of timeline.edges) {
    const a = nodes[edge.a]
    const b = nodes[edge.b]
    const dx = b.x + b.w / 2 - (a.x + a.w / 2)
    const dy = b.y + b.h / 2 - (a.y + a.h / 2)
    const length = Math.hypot(dx, dy)
    const [x1, y1] = endpoint(a, dx, dy, length, clears[edge.a])
    const [x2, y2] = endpoint(b, -dx, -dy, length, clears[edge.b])
    const left = Math.min(x1, x2) - EDGE_PAD
    const top = Math.min(y1, y2) - EDGE_PAD
    const right = Math.max(x1, x2) + EDGE_PAD
    const bottom = Math.max(y1, y2) + EDGE_PAD
    edges[edge.id] = { id: edge.id, x1, y1, x2, y2, host: { x: left, y: top, w: Math.ceil((right - left) / 4) * 4, h: Math.ceil((bottom - top) / 2) * 2 } }
  }
  return {
    cellPx,
    rowPx,
    width: cols * cellPx + 2 * padX,
    height: noteBlock + (rows - 1) * rowPx + h + labelBlock,
    labelPx,
    linePx,
    labelW,
    noteW: Math.round(cellPx * NOTE_W),
    nodes,
    edges,
  }
}

export function pointOn(g: EdgeGeom, fromIsA: boolean, u: number): readonly [number, number] {
  const t = fromIsA ? u : 1 - u
  return [g.x1 + (g.x2 - g.x1) * t, g.y1 + (g.y2 - g.y1) * t]
}

function crosses(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  minX: number,
  maxX: number,
  minY: number,
  maxY: number,
): boolean {
  let t0 = 0
  let t1 = 1
  const dx = bx - ax
  const dy = by - ay
  const checks = [
    [-dx, ax - minX],
    [dx, maxX - ax],
    [-dy, ay - minY],
    [dy, maxY - ay],
  ]

  for (const check of checks) {
    const p = check[0]
    const q = check[1]
    if (p === 0) {
      if (q < 0) return false
    } else {
      const r = q / p
      if (p < 0) {
        if (r > t1) return false
        if (r > t0) t0 = r
      } else {
        if (r < t0) return false
        if (r < t1) t1 = r
      }
    }
  }

  return t0 <= t1
}

export function lintLayout(timeline: Timeline): readonly string[] {
  const problems: string[] = []
  const ids = Object.keys(timeline.nodes)

  for (const id of ids) {
    const [col, row] = timeline.nodes[id].at
    if (col >= GRID_COLS || row >= GRID_ROWS) problems.push(`${id} is outside the grid`)
  }

  for (const edge of timeline.edges) {
    const a = timeline.nodes[edge.a].at
    const b = timeline.nodes[edge.b].at
    const ax = a[0] + 0.5
    const ay = a[1] + 0.5
    const bx = b[0] + 0.5
    const by = b[1] + 0.5

    for (const id of ids) {
      if (id === edge.a || id === edge.b) continue
      const [col, row] = timeline.nodes[id].at
      const cx = col + 0.5
      const cy = row + 0.5
      if (
        crosses(ax, ay, bx, by, cx - NODE_W / 2, cx + NODE_W / 2, cy - NODE_H / 2, cy + NODE_H / 2)
      ) {
        problems.push(`edge ${edge.id} crosses ${id}`)
      }
    }
  }

  return problems
}
