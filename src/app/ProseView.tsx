import { Badge } from "@/components/ui/badge"
import { Highlight } from "@/components/ui/highlight"
import { Paper } from "@/components/ui/paper"
import { H2, H3, InlineCode, List, P } from "@/components/ui/typography"
import { LINK_CLASS } from "@/app/link-class"
import { useSceneCue } from "@/scene"
import type { Block, Inline, Prose } from "@/content"
import type { KeyboardEvent, ReactNode } from "react"

const CALLOUT_LABEL: Record<Extract<Block, { t: "callout" }>["kind"], string> = {
  note: "Note",
  tradeoff: "Trade-off",
  pitfall: "Pitfall",
}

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
      className="cursor-pointer rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ink"
    >
      <Highlight seed={step}>{text}</Highlight>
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
          className="my-4 space-y-2 border-l-4 border-ink-you p-4"
        >
          <Badge variant="outline" size="sm">{CALLOUT_LABEL[block.kind]}</Badge>
          <P className="m-0">{block.c.map(renderInline)}</P>
        </Paper>
      )
    case "code":
      return (
        <div key={index} className="my-4 overflow-hidden rounded-sm border border-line bg-pad">
          {block.lang !== "" ? (
            <div className="border-b border-line bg-paper-shade px-3 py-1 font-mono text-xs text-pencil-text">
              {block.lang}
            </div>
          ) : null}
          <pre data-lang={block.lang} className="overflow-x-auto p-4 font-mono text-sm leading-relaxed">
            <code>{block.v}</code>
          </pre>
        </div>
      )
  }
}

export function ProseView({ prose }: { prose: Prose }) {
  return <div data-testid="prose" className="space-y-4">{prose.blocks.map(renderBlock)}</div>
}
