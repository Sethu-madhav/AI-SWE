import { href } from "@/app/routes"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Icon } from "@/components/ui/icon"
import { IndexCard, IndexCardContent, IndexCardFooter, IndexCardHeader, IndexCardTitle } from "@/components/ui/index-card"
import { Progress } from "@/components/ui/progress"
import { Tape } from "@/components/ui/tape"
import { H1, H2, H3, Lead, List, P } from "@/components/ui/typography"
import { curriculum, MODULES, TRACKS } from "@/content"
import { useProgress, type LessonStatus } from "@/progress"
import { cn } from "@/lib/utils"

/** Card titles wrap onto the 30px ruled lines below the red header line instead of truncating. */
const CARD_TITLE = "font-script text-[1.45rem] leading-[30px] font-bold text-balance break-words"

/** Shared hover and keyboard focus affordance for link cards: slight lift, title underline, visible ring. */
const LINK_CARD =
  "group block h-full min-w-0 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
const LIFT =
  "h-full max-w-none transition-[translate,box-shadow] duration-150 motion-safe:group-hover:-translate-y-1 motion-safe:group-focus-visible:-translate-y-1 group-hover:shadow-lg group-focus-visible:shadow-lg motion-reduce:transition-none"
const TITLE_HOVER = "decoration-2 underline-offset-4 group-hover:underline group-focus-visible:underline"

const STATUS_META: Record<LessonStatus, { icon: string; label: string; className: string }> = {
  new: { icon: "circle", label: "Not started", className: "text-muted-foreground" },
  started: { icon: "circle-dot", label: "In progress", className: "text-foreground" },
  done: { icon: "circle-check", label: "Done", className: "text-foreground font-bold" },
}

function LessonStatusMark({ status }: { status: LessonStatus }) {
  const meta = STATUS_META[status]
  return (
    <span data-testid="lesson-card-status" data-status={status} className={cn("inline-flex items-center gap-1.5", meta.className)}>
      <Icon name={meta.icon} size={16} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  )
}

export function HomePage() {
  const { summary, status, clear } = useProgress()
  const nextLesson = summary.nextSlug !== undefined ? curriculum.bySlug.get(summary.nextSlug) : undefined
  const moduleEntry = nextLesson ?? curriculum.flat[0]

  return (
    <div className="space-y-12">
      <header className="space-y-4 pt-2">
        <H1>AI SWE</H1>
        <Lead className="max-w-[60ch] font-hand text-lg leading-relaxed text-pencil-text">
          Step-by-step engineering lessons on building with AI coding agents. Start with Module 1 on portable Agent skills, then expand into Model Context Protocol and AI agent loops.
        </Lead>
      </header>

      <section data-testid="modules" className="space-y-5">
        <H2>Modules</H2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {MODULES.map((mod) => {
            const live = mod.status === "live"
            const card = (
              <IndexCard
                data-testid="module-card"
                data-module={mod.id}
                data-status={mod.status}
                className={cn("relative", live ? LIFT : "h-full max-w-none opacity-80 saturate-50")}
              >
                {live ? null : <Tape seed={`module:${mod.id}`} color="lemon" className="absolute -top-3 left-1/2 -translate-x-1/2" />}
                <IndexCardHeader>
                  {live ? <Badge>Live · Module 1</Badge> : <Badge variant="outline">Coming soon</Badge>}
                </IndexCardHeader>
                <h3 className={cn(CARD_TITLE, live ? TITLE_HOVER : "text-muted-foreground")}>{mod.title}</h3>
                <IndexCardContent className={live ? undefined : "text-muted-foreground"}>{mod.summary}</IndexCardContent>
                {live && moduleEntry !== undefined ? (
                  <IndexCardFooter className="text-foreground">
                    <span>{curriculum.flat.length} lessons</span>
                    <span className="inline-flex items-center gap-1 font-bold">
                      {status(moduleEntry.slug) === "new" ? "Start" : "Continue"}
                      <Icon name="arrow-right" size={16} aria-hidden="true" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" />
                    </span>
                  </IndexCardFooter>
                ) : null}
              </IndexCard>
            )
            return live && moduleEntry !== undefined ? (
              <a
                key={mod.id}
                href={href({ name: "lesson", module: moduleEntry.module, slug: moduleEntry.slug })}
                className={LINK_CARD}
              >
                {card}
              </a>
            ) : (
              <div key={mod.id} className="min-w-0">
                {card}
              </div>
            )
          })}
        </div>
      </section>

      <section data-testid="progress-summary" aria-labelledby="progress-heading">
        <Card className="gap-5 p-5 sm:p-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 id="progress-heading" className="font-script text-2xl font-bold">Your progress</h2>
              <p data-testid="progress-count" className="font-hand text-pencil-text">{summary.done} of {summary.total} lessons done</p>
            </div>
            <Progress value={summary.done} max={summary.total} aria-label="Lessons done" />
          </div>
          {nextLesson !== undefined ? (
            <a
              data-testid="next-lesson"
              data-slug={nextLesson.slug}
              data-status={status(nextLesson.slug)}
              href={href({ name: "lesson", module: nextLesson.module, slug: nextLesson.slug })}
              className={cn(LINK_CARD, "h-auto")}
            >
              <Card stock="index-card" className="flex-row items-center justify-between gap-4 px-5 py-4 transition-[translate,box-shadow] duration-150 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-focus-visible:-translate-y-0.5 group-hover:shadow-lg group-focus-visible:shadow-lg motion-reduce:transition-none">
                <div className="min-w-0 space-y-1">
                  <p className="font-hand text-sm font-bold text-pencil-text">
                    {status(nextLesson.slug) === "new" ? "Start here" : "Continue"}
                  </p>
                  <p className={cn("font-script text-2xl font-bold break-words", TITLE_HOVER)}>{nextLesson.title}</p>
                </div>
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground motion-safe:transition-transform motion-safe:group-hover:translate-x-1">
                  <Icon name="arrow-right" size={22} aria-hidden="true" />
                </span>
              </Card>
            </a>
          ) : (
            <p data-testid="all-done" className="inline-flex items-center gap-2 font-hand text-lg">
              <Icon name="circle-check" size={20} aria-hidden="true" />
              You finished every lesson.
            </p>
          )}
        </Card>
      </section>

      <section data-testid="how-it-works" className="space-y-5">
        <H2>How a lesson works</H2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {[
            ["Read", "Each lesson opens with a real coding agent failure, then explains the files, token math, and trade-offs behind the fix."],
            ["Watch", "Click any highlighted cue phrase to step through the hand-drawn agent runtime diagram and see what enters context."],
            ["Build", "Every lesson includes a local build lab with a concrete file artifact, exact steps, and a shell check to verify on disk."],
            ["Check", "Finish with a short decision quiz. Passing marks the lesson done on this device with zero account required."],
          ].map(([title, body]) => (
            <IndexCard key={title} className="h-full max-w-none">
              <IndexCardHeader>
                <IndexCardTitle>{title}</IndexCardTitle>
              </IndexCardHeader>
              <IndexCardContent>{body}</IndexCardContent>
            </IndexCard>
          ))}
        </div>
      </section>

      <section data-testid="audience" className="space-y-4">
        <H2>Who this module is for</H2>
        <P className="max-w-[70ch]">You write software every week and already use an AI coding agent such as Claude Code, Codex, Cursor, OpenCode, or Gemini CLI. You know Git and the terminal, and you want repeatable workflows instead of pasting long prompts into chat.</P>
        <P>After finishing Module 1, you can do 5 things.</P>
        <List ordered className="max-w-[70ch]">
          <li>Pick the right mechanism between an Agent Skill, an AGENTS.md rule, a lifecycle hook, a subagent, or an MCP server.</li>
          <li>Write portable SKILL.md packages that follow the open agentskills.io specification across coding agents.</li>
          <li>Organize multi-file skills with references, assets, and deterministic scripts to protect the context window.</li>
          <li>Constrain execution with invocation flags, allowed-tools, isolated subagent forks, and pre-tool hooks.</li>
          <li>Verify skill quality and safety with trigger evaluations, baseline benchmarks, and static audits.</li>
        </List>
      </section>

      <section data-testid="lessons-intro" className="space-y-5">
        <H2>Module 1 lessons</H2>
        <P className="max-w-[70ch]">Chapters run in order so each lesson builds on concepts and files from earlier chapters.</P>
        {curriculum.tracks.map((track) => {
          const chapter = TRACKS.findIndex((t) => t.id === track.id) + 1
          return (
            <section key={track.id} data-testid="track" data-track={track.id} className="space-y-4">
              <H3>{track.title}</H3>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {track.lessons.map((lesson, index) => {
                  const lessonStatus = status(lesson.slug)
                  const number = chapter > 0 ? `${chapter}.${index + 1}` : undefined
                  return (
                    <a
                      key={lesson.slug}
                      href={href({ name: "lesson", module: lesson.module, slug: lesson.slug })}
                      data-testid="lesson-card"
                      data-slug={lesson.slug}
                      data-status={lessonStatus}
                      className={LINK_CARD}
                    >
                      <IndexCard className={LIFT}>
                        <IndexCardHeader className="justify-start">
                          {number !== undefined ? <span className="font-hand text-sm font-bold leading-5 text-pencil-text">{number}</span> : null}
                          <Badge variant="outline" size="sm">{lesson.tier}</Badge>
                        </IndexCardHeader>
                        <h4 className={cn(CARD_TITLE, TITLE_HOVER)}>{lesson.title}</h4>
                        <IndexCardContent>{lesson.summary}</IndexCardContent>
                        <IndexCardFooter>
                          <span>{lesson.minutes} min</span>
                          <LessonStatusMark status={lessonStatus} />
                        </IndexCardFooter>
                      </IndexCard>
                    </a>
                  )
                })}
              </div>
            </section>
          )
        })}
      </section>

      <footer className="flex justify-end border-t border-dashed border-border pt-4">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
              <Icon name="trash" aria-hidden="true" />
              Reset progress
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset progress?</AlertDialogTitle>
              <AlertDialogDescription>This clears every mark, build lab check, and quiz score saved in this browser.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={clear}>Reset</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </footer>
    </div>
  )
}
