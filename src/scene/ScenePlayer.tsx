import * as React from "react"
import { createPortal } from "react-dom"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"
import { Kbd } from "@/components/ui/kbd"
import { Slider } from "@/components/ui/slider"
import { InkLayer, useInkBox, useInkContext } from "@/lib/ink"
import { frameAt, type Frame, type Motion, type Timeline } from "./timeline"
import { initialPlayer, reducePlayer, type PlayerEvent, type PlayerState } from "./player"
import { gridOf, layoutScene, pointOn } from "./layout"
import { NODE_ROLE, type PacketTone } from "./model"
import { sceneEdgeRecipe, sceneNodeRecipe } from "./ink"
import "./scene.css"

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)"
const MAX_TICK_MS = 100
/** A cue jump shorter than this (px) keeps the reader in place, so no back button. */
const JUMP_MIN_PX = 160
/** Back button hides once the reader scrolls back within this many px of where they were. */
const RETURN_NEAR_PX = 120

interface JumpOrigin {
  readonly y: number
  readonly el: HTMLElement | null
  readonly below: boolean
}

const TONE_CLASS: Readonly<Record<PacketTone, string>> = {
  request: "bg-sticky-yellow",
  response: "bg-sticky-blue",
  data: "bg-sticky-green",
  error: "bg-sticky-pink",
}

const KEYS: ReadonlyMap<string, PlayerEvent> = new Map<string, PlayerEvent>([
  [" ", { type: "toggle" }],
  ["ArrowRight", { type: "next" }],
  ["ArrowLeft", { type: "prev" }],
  ["Home", { type: "first" }],
  ["End", { type: "last" }],
])

interface SceneValue {
  timeline: Timeline
  motion: Motion
  state: PlayerState
  frame: Frame
  dispatch: React.Dispatch<PlayerEvent>
  stage: React.RefObject<HTMLElement | null>
}

interface SceneCueValue {
  stepId: string
  play: (id: string) => void
}

const SceneContext = React.createContext<SceneValue | null>(null)
const SceneCueContext = React.createContext<SceneCueValue | null>(null)

function useScene(): SceneValue {
  const value = React.useContext(SceneContext)
  if (value === null) throw new Error("scene hooks must be used inside SceneProvider")
  return value
}

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia(REDUCED_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function useMotion(): Motion {
  const system = React.useSyncExternalStore(subscribeReduced, () => window.matchMedia(REDUCED_QUERY).matches, () => false)
  const ink = useInkContext().motion
  return system || ink === "reduced" ? "reduced" : "full"
}

function useClock(running: boolean, dispatch: React.Dispatch<PlayerEvent>) {
  React.useEffect(() => {
    if (!running) return
    let last = performance.now()
    let id = 0
    const loop = (now: number) => {
      dispatch({ type: "tick", dt: Math.min(now - last, MAX_TICK_MS) })
      last = now
      id = requestAnimationFrame(loop)
    }
    id = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(id)
  }, [running, dispatch])
}

export function SceneProvider({ timeline, step, onEnd, children }: { timeline: Timeline; step?: string; onEnd?: () => void; children: React.ReactNode }) {
  const motion = useMotion()
  const [state, dispatch] = React.useReducer((current: PlayerState, event: PlayerEvent) => reducePlayer(timeline, current, event), initialPlayer)
  useClock(state.mode !== "paused", dispatch)
  const atEnd = state.t === timeline.duration
  React.useEffect(() => {
    if (atEnd) onEnd?.()
  }, [atEnd, onEnd])
  const frame = React.useMemo(() => frameAt(timeline, state.t, motion), [timeline, state.t, motion])
  const stage = React.useRef<HTMLElement | null>(null)

  React.useEffect(() => {
    if (step === undefined) return
    const target = timeline.steps.find((entry) => entry.id === step)
    if (target === undefined) return
    dispatch({ type: "seek", t: target.start })
  }, [timeline, step])

  const [origin, setOrigin] = React.useState<JumpOrigin | null>(null)
  React.useEffect(() => setOrigin(null), [timeline])

  const value = React.useMemo(() => ({ timeline, motion, state, frame, dispatch, stage }), [timeline, motion, state, frame])
  const cue = React.useMemo(() => ({
    stepId: frame.stepId,
    play: (id: string) => {
      const index = timeline.steps.findIndex((entry) => entry.id === id)
      if (index < 0) return
      dispatch({ type: "goto", step: index })
      const figure = stage.current
      if (figure === null) return
      const active = document.activeElement
      const from = active instanceof HTMLElement && active !== document.body && !figure.contains(active) ? active : null
      const y = window.scrollY
      const rect = figure.getBoundingClientRect()
      if (rect.top >= 0 && rect.bottom <= window.innerHeight) {
        figure.focus({ preventScroll: true })
        return
      }
      const margin = Number.parseFloat(getComputedStyle(figure).scrollMarginTop) || 0
      const top = Math.max(0, Math.round(rect.top + y - margin))
      figure.focus({ preventScroll: true })
      window.scrollTo({ top, behavior: motion === "reduced" ? "instant" : "smooth" })
      if (Math.abs(top - y) < JUMP_MIN_PX) return
      setOrigin((prev) => (prev !== null && Math.abs(prev.y - top) > Math.abs(y - top) ? prev : { y, el: from, below: y > top }))
    },
  }), [timeline, frame.stepId, motion])

  return (
    <SceneContext.Provider value={value}>
      <SceneCueContext.Provider value={cue}>{children}</SceneCueContext.Provider>
      {origin !== null ? <BackToReading origin={origin} motion={motion} onDone={() => setOrigin(null)} /> : null}
    </SceneContext.Provider>
  )
}

/**
 * Floating button shown after a cue jump scrolls the page up to the diagram. It returns the
 * reader to where they were and puts focus back on the cue or button that started the jump.
 * It hides on Escape, or once the reader scrolls back near that spot on their own.
 */
function BackToReading({ origin, motion, onDone }: { origin: JumpOrigin; motion: Motion; onDone: () => void }) {
  React.useEffect(() => {
    let armed = false
    const onScroll = () => {
      const distance = Math.abs(window.scrollY - origin.y)
      if (!armed) armed = distance > RETURN_NEAR_PX
      else if (distance <= RETURN_NEAR_PX) onDone()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) onDone()
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("keydown", onKey)
    }
  }, [origin, onDone])

  const back = () => {
    window.scrollTo({ top: origin.y, behavior: motion === "reduced" ? "instant" : "smooth" })
    if (origin.el?.isConnected) origin.el.focus({ preventScroll: true })
    onDone()
  }

  return createPortal(
    <div data-testid="scene-back" className="pointer-events-none fixed inset-x-0 z-40 flex justify-center px-4" style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 1.25rem)" }}>
      {/* Solid backing: the ink fill is textured, so prose would show through it. */}
      <span className="pointer-events-auto rounded-md bg-paper p-1 shadow-lg ring-1 ring-line">
        <Button size="lg" onClick={back}>
          <Icon name={origin.below ? "arrow-down" : "arrow-up"} />
          Back to where you were
        </Button>
      </span>
    </div>,
    document.body,
  )
}

export function useSceneCue(stepId: string): { active: boolean; play: () => void } {
  const ctx = React.useContext(SceneCueContext)
  if (ctx === null) throw new Error("scene cue hooks must be used inside SceneProvider")
  return { active: ctx.stepId === stepId, play: () => ctx.play(stepId) }
}

/** Lets long file names wrap after "/" and "_" instead of spilling past the label box. */
function breakable(label: string): React.ReactNode {
  const parts = label.split(/(?<=[/_])/)
  return parts.length === 1 ? label : parts.map((part, index) => <React.Fragment key={index}>{part}{index < parts.length - 1 ? <wbr /> : null}</React.Fragment>)
}

const CONTROL_LABEL = "sr-only md:not-sr-only"

export function ScenePlayer() {
  const { timeline, motion, state, frame, dispatch, stage } = useScene()
  const { ref, box } = useInkBox()
  const { cols, rows } = gridOf(timeline)
  const layout = React.useMemo(() => box ? layoutScene(timeline, box.w - 2) : null, [timeline, box?.w])
  const paused = state.mode === "paused"
  const scrolls = layout !== null && box !== null && layout.width > box.w
  const total = timeline.steps.length

  const onKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return
    const next = KEYS.get(event.key)
    if (next === undefined) return
    event.preventDefault()
    dispatch(next)
  }

  return (
    <figure
      ref={stage}
      data-testid="scene"
      data-step-id={frame.stepId}
      data-mode={state.mode}
      data-motion={motion}
      tabIndex={0}
      aria-label="Diagram player"
      aria-keyshortcuts="Space ArrowLeft ArrowRight Home End"
      onKeyDown={onKeyDown}
      className="scroll-mt-4 space-y-3 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-4 focus-visible:ring-offset-paper"
    >
      <div
        ref={ref}
        tabIndex={scrolls ? 0 : undefined}
        role={scrolls ? "region" : undefined}
        aria-label={scrolls ? "Diagram, scrolls sideways" : undefined}
        data-scrolls={scrolls ? "" : undefined}
        className={scrolls ? "scene-scroll w-full overflow-x-auto overflow-y-hidden" : "w-full"}
        style={layout ? undefined : { aspectRatio: `${cols} / ${rows * 0.8}`, minHeight: 160 }}
      >
        {layout ? (
          <div data-testid="stage" role="img" aria-label={frame.caption} className="relative mx-auto" style={{ width: layout.width, height: layout.height, fontSize: layout.labelPx, lineHeight: `${layout.linePx}px` }}>
            {timeline.edges.map((edge) => {
              const g = layout.edges[edge.id]
              const view = frame.edges[edge.id]
              return <div key={edge.id} data-scene-edge={edge.id} data-visible={String(view.visible)} aria-hidden={!view.visible} data-active={view.active ? "" : undefined} className="absolute" style={{ left: g.host.x, top: g.host.y, width: g.host.w, height: g.host.h }}>
                <InkLayer recipe={sceneEdgeRecipe} seed={edge.id} params={{ x1: g.x1 - g.host.x, y1: g.y1 - g.host.y, x2: g.x2 - g.host.x, y2: g.y2 - g.host.y, heads: edge.heads }} />
              </div>
            })}
            {Object.entries(timeline.nodes).map(([id, def]) => {
              const rect = layout.nodes[id]
              const view = frame.nodes[id]
              return <div key={id} data-scene-node={id} data-kind={def.kind} data-role={NODE_ROLE[def.kind]} data-visible={String(view.visible)} aria-hidden={!view.visible} data-focus={view.focus ? "" : undefined} data-down={view.status === "down" ? "" : undefined} className="absolute" style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}>
                <InkLayer recipe={sceneNodeRecipe} seed={id} params={{ kind: def.kind }} />
                <span data-scene-label className="absolute top-full left-1/2 mt-1 w-max -translate-x-1/2 scene-chip rounded-sm px-0.5 text-center font-hand" style={{ maxWidth: layout.labelW }}>{breakable(def.label)}</span>
                {view.note ? <span data-testid="scene-note" className="absolute bottom-full left-1/2 mb-1 w-max -translate-x-1/2 scene-chip rounded-sm px-1 text-center font-hand text-red" style={{ maxWidth: layout.noteW }}>{view.note}</span> : null}
              </div>
            })}
            {frame.packets.map((packet) => {
              const edge = timeline.edges.find((entry) => entry.id === packet.edge)
              if (edge === undefined) return null
              const [x, y] = pointOn(layout.edges[packet.edge], edge.a === packet.from, packet.u)
              return (
                <div
                  key={packet.key}
                  data-scene-packet={packet.key}
                  data-tone={packet.tone}
                  aria-hidden
                  className={`pointer-events-none absolute left-0 top-0 min-w-4 whitespace-nowrap rounded-sm border border-ink px-1 text-center font-hand text-xs leading-tight shadow-sm ${TONE_CLASS[packet.tone]}`}
                  style={{ transform: `translate(${x}px, ${y}px) translate(-50%, -50%)` }}
                >
                  {packet.label}
                </div>
              )
            })}
          </div>
        ) : null}
      </div>
      {scrolls ? <p className="flex items-center justify-center gap-1 text-sm text-pencil-text"><Icon name="arrow-right" size={14} />Scroll the diagram sideways to see all of it</p> : null}
      <div aria-live="polite" className="mx-auto max-w-[60ch] space-y-1 px-1 text-center">
        <p data-testid="step-count" className="font-hand text-sm font-bold text-pencil-text">Step {frame.stepIndex + 1} of {total}</p>
        <p data-testid="caption" className="text-pretty text-base leading-snug md:text-lg">{frame.caption}</p>
      </div>
      <div role="group" aria-label="Playback" className="flex flex-nowrap items-center justify-center gap-1.5 sm:gap-2">
        <Button variant="outline" size="sm" aria-label="First step" title="First step" disabled={frame.t === 0} onClick={() => dispatch({ type: "first" })}><Icon name="skip-back" /><span className={CONTROL_LABEL}>First</span></Button>
        <Button variant="outline" size="sm" aria-label="Previous step" title="Previous step" disabled={frame.stepIndex === 0} onClick={() => dispatch({ type: "prev" })}><Icon name="chevron-left" /><span className={CONTROL_LABEL}>Previous</span></Button>
        <Button variant="default" size="sm" aria-label={paused ? "Play" : "Pause"} className="min-w-[5.5rem]" onClick={() => dispatch({ type: "toggle" })}><Icon name={paused ? "play" : "pause"} />{paused ? "Play" : "Pause"}</Button>
        <Button variant="outline" size="sm" aria-label="Next step" title="Next step" disabled={frame.t === timeline.duration} onClick={() => dispatch({ type: "next" })}><span className={CONTROL_LABEL}>Next</span><Icon name="chevron-right" /></Button>
        <Button variant="outline" size="sm" aria-label="Last step" title="Last step" disabled={frame.t === timeline.duration} onClick={() => dispatch({ type: "last" })}><span className={CONTROL_LABEL}>Last</span><Icon name="skip-forward" /></Button>
      </div>
      <div className="pb-5">
       <div className="relative">
        <Slider data-testid="scrubber" className="will-change-transform" aria-label="Scrub through the diagram" min={0} max={timeline.duration} step={10} value={[frame.t]} getValueText={() => `Step ${frame.stepIndex + 1} of ${total}`} onValueChange={(values) => dispatch({ type: "seek", t: values[0] ?? 0 })} />
        {timeline.steps.map((step, index) => (
          <button
            key={step.id}
            type="button"
            tabIndex={-1}
            data-step-tick={step.id}
            data-current={index === frame.stepIndex ? "" : undefined}
            aria-label={`Go to step ${index + 1}`}
            title={`Step ${index + 1}`}
            onClick={() => dispatch({ type: "goto", step: index })}
            className="scene-tick group absolute top-full -mt-1 flex h-6 w-6 -translate-x-1/2 cursor-pointer items-start justify-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ink"
            style={{ left: `calc(10px + (100% - 20px) * ${step.start / timeline.duration})` }}
          >
            <span aria-hidden className="mt-1.5 block h-2.5 w-0.5 rounded-full bg-pencil transition-[height,background-color] group-hover:h-3.5 group-hover:bg-ink group-data-current:h-3.5 group-data-current:w-1 group-data-current:bg-ink motion-reduce:transition-none" />
          </button>
        ))}
       </div>
      </div>
      <p className="hidden text-center text-sm text-pencil-text md:block"><Kbd>Space</Kbd> play or pause, <Kbd>←</Kbd> <Kbd>→</Kbd> step</p>
    </figure>
  )
}
