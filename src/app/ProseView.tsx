import { CodeBlock } from "@/app/CodeBlock"
import { Highlight } from "@/components/ui/highlight"
import { Icon } from "@/components/ui/icon"
import { Paper } from "@/components/ui/paper"
import { H2, H3, InlineCode, List, P } from "@/components/ui/typography"
import type { IconName } from "@/lib/ink/art/icons"
import { LINK_CLASS } from "@/app/link-class"
import { useSceneCue } from "@/scene"
import type { Block, Inline, Prose } from "@/content"
import type { KeyboardEvent, ReactNode } from "react"

type CalloutKind = Extract<Block, { t: "callout" }>["kind"]

const CALLOUT: Record<CalloutKind, { label: string; icon: IconName; border: string; tint: string }> = {
  note: { label: "Note", icon: "info", border: "border-sky", tint: "text-link" },
  tradeoff: { label: "Trade-off", icon: "flag", border: "border-tangerine", tint: "text-orange-text" },
  pitfall: { label: "Pitfall", icon: "triangle-alert", border: "border-red", tint: "text-red" },
}

/**
 * Cue phrases jump the diagram to a step. The highlight sits flush with the glyphs
 * (no mark padding, and the pen overshoot is clipped to a couple of pixels) so it never
 * starts in the space before the phrase. A small play glyph, joined to the last word with
 * a word joiner, signals that the phrase is clickable.
 */
const CUE_CLASS =
  "group/cue cursor-pointer rounded-sm outline-none decoration-ink decoration-2 underline-offset-[0.3em] " +
  "hover:underline hover:decoration-dotted focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-1 " +
  "data-active:underline data-active:decoration-solid"
const CUE_MARK_CLASS = "mx-0 px-0 [&>svg]:[clip-path:inset(-20%_8px_-20%_8px)]"

function Cue({ step, text }: { step: string; text: string }) {
  const { active, play } = useSceneCue(step)
  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return
    event.preventDefault()
    play()
  }
  return (
    <span
      role="button"
      tabIndex={0}
      data-cue={step}
      data-active={active ? "" : undefined}
      onClick={play}
      onKeyDown={onKeyDown}
      title="Show this step in the diagram"
      className={CUE_CLASS}
    >
      <Highlight seed={step} weight={active ? "heavy" : "regular"} tone={active ? "orange" : "yellow"} className={CUE_MARK_CLASS}>{text}</Highlight>
      {"\u2060"}
      <Icon
        name="circle-play"
        size={13}
        className="ms-0.5 inline-block align-[-0.12em] text-pencil-text transition-colors group-hover/cue:text-ink group-focus-visible/cue:text-ink group-data-active/cue:text-ink motion-reduce:transition-none"
      />
    </span>
  )
}

function renderInline(node: Inline, index: number): ReactNode {
  switch (node.t) {
    case "text":
      return node.v
    case "strong":
      return <strong key={index}>{node.c.map(renderInline)}</strong>
    case "em":
      return <em key={index}>{node.c.map(renderInline)}</em>
    case "code":
      return <InlineCode key={index}>{node.v}</InlineCode>
    case "link":
      return <a key={index} href={node.href} className={LINK_CLASS}>{node.c.map(renderInline)}</a>
    case "cue":
      return <Cue key={index} step={node.step} text={node.text} />
  }
}

function renderBlock(block: Block, index: number) {
  switch (block.t) {
    case "h":
      return block.level === 2
        ? <H2 key={index} id={block.id}>{block.c.map(renderInline)}</H2>
        : <H3 key={index} id={block.id}>{block.c.map(renderInline)}</H3>
    case "p":
      return <P key={index}>{block.c.map(renderInline)}</P>
    case "ul":
    case "ol":
      return (
        <List key={index} ordered={block.t === "ol"}>
          {block.items.map((item, itemIndex) => <li key={itemIndex}>{item.map(renderInline)}</li>)}
        </List>
      )
    case "callout":
      return (
        <Paper
          key={index}
          stock="slip"
          tilt={false}
          data-callout={block.kind}
          className={`my-4 space-y-2 border-s-4 p-4 ${CALLOUT[block.kind].border}`}
        >
          <p className={`flex items-center gap-1.5 font-hand text-sm font-bold ${CALLOUT[block.kind].tint}`}>
            <Icon name={CALLOUT[block.kind].icon} size={16} />
            <span>{CALLOUT[block.kind].label}</span>
          </p>
          <P className="m-0">{block.c.map(renderInline)}</P>
        </Paper>
      )
    case "code":
      return <CodeBlock key={index} code={block.v} lang={block.lang} className="my-4" />
  }
}

export function ProseView({ prose }: { prose: Prose }) {
  return <div data-testid="prose" className="space-y-4">{prose.blocks.map(renderBlock)}</div>
}
