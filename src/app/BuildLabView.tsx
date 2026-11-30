import { useId } from "react"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Paper } from "@/components/ui/paper"
import { Tape } from "@/components/ui/tape"
import { H2, H3, InlineCode, List, P } from "@/components/ui/typography"
import type { BuildLab } from "@/content"
import { useProgress } from "@/progress"

export function BuildLabView({ slug, lab }: { slug: string; lab: BuildLab }) {
  const { labDone, record } = useProgress()
  const completed = labDone(slug)
  const checkboxId = `lab-done-${useId()}`

  return (
    <section id="build-lab" data-testid="build-lab" className="space-y-4 pt-2">
      <H2>Build it yourself</H2>
      <Paper stock="graph" tilt={false} className="relative space-y-4 p-6">
        <Tape seed={`${slug}:lab`} color="teal" className="mx-auto -mt-9 mb-2" />
        <header className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Hands-on lab</Badge>
            <InlineCode className="break-all">{lab.artifact}</InlineCode>
          </div>
          <H3>{lab.title}</H3>
          <P>{lab.goal}</P>
        </header>

        {lab.starter !== undefined ? (
          <div className="space-y-2">
            <p className="font-hand text-sm font-bold text-pencil-text">{lab.starter.label}</p>
            <div className="overflow-hidden rounded-sm border border-line bg-pad">
              {lab.starter.lang !== "" ? (
                <div className="border-b border-line bg-paper-shade px-3 py-1 font-mono text-xs text-pencil-text">
                  {lab.starter.lang}
                </div>
              ) : null}
              <pre data-lang={lab.starter.lang} className="overflow-x-auto p-4 font-mono text-sm leading-relaxed">
                <code>{lab.starter.code}</code>
              </pre>
            </div>
          </div>
        ) : null}

        <div className="space-y-2">
          <p className="font-hand text-sm font-bold text-pencil-text">Steps</p>
          <List ordered>
            {lab.steps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </List>
        </div>

        <div className="space-y-2 rounded-sm border border-line bg-paper p-4">
          <p className="font-hand text-sm font-bold text-pencil-text">Verify your work</p>
          <div className="space-y-1">
            <p className="font-hand text-xs text-pencil-text">Command</p>
            <pre className="overflow-x-auto rounded-sm bg-pad px-3 py-2 font-mono text-sm">
              <code>{lab.check.command}</code>
            </pre>
          </div>
          <div className="space-y-1">
            <p className="font-hand text-xs text-pencil-text">Expected result</p>
            <p className="font-hand text-base">{lab.check.expects}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <Checkbox
            id={checkboxId}
            data-testid="lab-done-checkbox"
            checked={completed}
            onCheckedChange={(checked) => {
              if (checked === true && !completed) {
                record({ kind: "lab-done", slug, at: Date.now() })
              }
            }}
          />
          <label htmlFor={checkboxId} className="cursor-pointer font-hand text-base font-bold">
            {completed ? "Verified locally on this device" : "Mark build lab verified on this device"}
          </label>
        </div>
      </Paper>
    </section>
  )
}
