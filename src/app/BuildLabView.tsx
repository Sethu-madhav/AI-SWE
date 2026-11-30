import { useId, type ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Icon } from "@/components/ui/icon"
import { Paper } from "@/components/ui/paper"
import { Tape } from "@/components/ui/tape"
import { H2, H3, InlineCode, List, P } from "@/components/ui/typography"
import type { BuildLab } from "@/content"
import { cn } from "@/lib/utils"
import { useProgress } from "@/progress"
import { CodeBlock } from "./CodeBlock"

/** Consistent, legible section label used inside the lab panel. */
function LabLabel({ children, as: Tag = "h4", className }: { children: ReactNode; as?: "h4" | "p"; className?: string }) {
  return (
    <Tag className={cn("flex items-center gap-2 font-hand text-base font-bold leading-snug text-ink", className)}>
      <span aria-hidden className="h-4 w-1 shrink-0 rounded-full bg-teal" />
      {children}
    </Tag>
  )
}

function SubLabel({ children }: { children: ReactNode }) {
  return <p className="font-hand text-sm font-bold text-ink-soft">{children}</p>
}

export function BuildLabView({ slug, lab }: { slug: string; lab: BuildLab }) {
  const { labDone, record } = useProgress()
  const completed = labDone(slug)
  const checkboxId = `lab-done-${useId()}`

  return (
    <section id="build-lab" data-testid="build-lab" className="space-y-6 pt-2">
      <H2>Build it yourself</H2>
      {/* Graph paper stays as a frame and header band; readable content sits on a solid panel. */}
      <Paper stock="graph" tilt={false} className="relative space-y-3 p-2.5 pt-4 sm:space-y-4 sm:p-5 sm:pt-6">
        <Tape
          seed={`${slug}:lab`}
          kind="washi-stripes"
          color="teal"
          angle={-2}
          aria-hidden
          className="absolute -top-3 left-1/2 -ml-9"
        />
        <div className="flex flex-wrap items-center gap-2 px-1.5 sm:px-0">
          <Badge variant="secondary">Hands-on lab</Badge>
          <InlineCode className="break-all bg-paper">{lab.artifact}</InlineCode>
        </div>

        <div className="space-y-6 rounded-sm border border-line bg-paper p-4 shadow-hair sm:p-6">
          <header className="space-y-2">
            <H3 className="text-2xl sm:text-3xl">{lab.title}</H3>
            <P>{lab.goal}</P>
          </header>

          {lab.starter !== undefined ? (
            <div className="space-y-2">
              <LabLabel>{lab.starter.label}</LabLabel>
              <CodeBlock code={lab.starter.code} lang={lab.starter.lang} copyLabel="Copy starter file" />
            </div>
          ) : null}

          <div className="space-y-2">
            <LabLabel>Steps</LabLabel>
            <List ordered>
              {lab.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </List>
          </div>

          <div className="space-y-3 rounded-sm border border-line bg-pad p-3 sm:p-4">
            <LabLabel>Verify your work</LabLabel>
            <div className="space-y-1.5">
              <SubLabel>Command</SubLabel>
              <CodeBlock code={lab.check.command} lang="shell" copyLabel="Copy command" className="bg-paper" />
            </div>
            <div className="space-y-1">
              <SubLabel>Expected result</SubLabel>
              <p className="font-hand text-base leading-relaxed">{lab.check.expects}</p>
            </div>
          </div>

          {completed ? (
            <div
              data-testid="lab-done-row"
              className="flex items-center gap-3 rounded-sm border-2 border-green bg-green/10 px-3 py-2.5"
            >
              {/* The real checkbox stays for assistive tech and tests; a done mark replaces its look. */}
              <Checkbox
                id={checkboxId}
                data-testid="lab-done-checkbox"
                checked
                disabled
                className="sr-only"
              />
              <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-green text-green">
                <Icon name="check" size={16} />
              </span>
              <label htmlFor={checkboxId} className="min-w-0 flex-1 font-hand text-base leading-snug font-bold text-green">
                Verified locally on this device
              </label>
              <span
                aria-hidden
                className="hidden -rotate-3 rounded-sm border-2 border-green px-2 py-0.5 font-hand text-sm font-bold text-green sm:inline-block"
              >
                Verified
              </span>
            </div>
          ) : (
            <div className="group/field flex items-start gap-3 rounded-sm border border-dashed border-line px-3 py-2.5">
              <Checkbox
                id={checkboxId}
                data-testid="lab-done-checkbox"
                checked={false}
                className="mt-1"
                onCheckedChange={(checked) => {
                  if (checked === true) record({ kind: "lab-done", slug, at: Date.now() })
                }}
              />
              <label htmlFor={checkboxId} className="cursor-pointer font-hand text-base font-bold">
                Mark build lab verified on this device
              </label>
            </div>
          )}
        </div>
      </Paper>
    </section>
  )
}
