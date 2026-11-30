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
import { IndexCard, IndexCardContent, IndexCardFooter, IndexCardHeader, IndexCardTitle } from "@/components/ui/index-card"
import { Progress } from "@/components/ui/progress"
import { Tape } from "@/components/ui/tape"
import { H1, H2, H3, Lead, List, P } from "@/components/ui/typography"
import { curriculum, MODULES } from "@/content"
import { useProgress } from "@/progress"

export function HomePage() {
  const { summary, status, clear } = useProgress()
  const nextLesson = summary.nextSlug !== undefined ? curriculum.bySlug.get(summary.nextSlug) : undefined

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <H1>AI SWE</H1>
        <Lead className="font-hand text-pencil-text">
          Step-by-step engineering lessons on building with AI coding agents. Start with Module 1 on portable Agent skills, then expand into Model Context Protocol and AI agent loops.
        </Lead>
      </header>

      <section data-testid="modules" className="space-y-4">
        <H2>Modules</H2>
        <div className="grid gap-5 md:grid-cols-3">
          {MODULES.map((mod) => (
            <IndexCard key={mod.id} data-testid="module-card" data-module={mod.id} data-status={mod.status} className="relative">
              {mod.status === "planned" ? (
                <Tape seed={`module:${mod.id}`} color="lemon" className="mx-auto -mt-5 mb-1" />
              ) : null}
              <IndexCardHeader className="space-y-2">
                <div>
                  {mod.status === "live" ? (
                    <Badge>Live · Module 1</Badge>
                  ) : (
                    <Badge variant="outline">Coming soon</Badge>
                  )}
                </div>
                <IndexCardTitle>{mod.title}</IndexCardTitle>
              </IndexCardHeader>
              <IndexCardContent>{mod.summary}</IndexCardContent>
            </IndexCard>
          ))}
        </div>
      </section>

      <section data-testid="progress-summary" className="space-y-4">
        <p data-testid="progress-count">{summary.done} of {summary.total} lessons done</p>
        <Progress value={summary.done} max={summary.total} aria-label="Lessons done" />
        {nextLesson !== undefined ? (
          <a
            data-testid="next-lesson"
            data-slug={nextLesson.slug}
            data-status={status(nextLesson.slug)}
            href={href({ name: "lesson", module: nextLesson.module, slug: nextLesson.slug })}
            className="block max-w-md"
          >
            <Card className="p-5">
              <p className="font-hand text-sm text-pencil-text">
                {status(nextLesson.slug) === "new" ? "Start here" : "Continue"}
              </p>
              <p className="font-script text-2xl font-bold">{nextLesson.title}</p>
            </Card>
          </a>
        ) : <p data-testid="all-done">You finished every lesson.</p>}
      </section>

      <section data-testid="how-it-works" className="space-y-4">
        <H2>How a lesson works</H2>
        <div className="grid gap-5 sm:grid-cols-2">
          <IndexCard>
            <IndexCardHeader>
              <IndexCardTitle>Read</IndexCardTitle>
            </IndexCardHeader>
            <IndexCardContent>Each lesson opens with a real coding agent failure, then explains the files, token math, and trade-offs behind the fix.</IndexCardContent>
          </IndexCard>
          <IndexCard>
            <IndexCardHeader>
              <IndexCardTitle>Watch</IndexCardTitle>
            </IndexCardHeader>
            <IndexCardContent>Click any highlighted cue phrase to step through the hand-drawn agent runtime diagram and see what enters context.</IndexCardContent>
          </IndexCard>
          <IndexCard>
            <IndexCardHeader>
              <IndexCardTitle>Build</IndexCardTitle>
            </IndexCardHeader>
            <IndexCardContent>Every lesson includes a local build lab with a concrete file artifact, exact steps, and a shell check to verify on disk.</IndexCardContent>
          </IndexCard>
          <IndexCard>
            <IndexCardHeader>
              <IndexCardTitle>Check</IndexCardTitle>
            </IndexCardHeader>
            <IndexCardContent>Finish with a short decision quiz. Passing marks the lesson done on this device with zero account required.</IndexCardContent>
          </IndexCard>
        </div>
      </section>

      <section data-testid="audience" className="space-y-4">
        <H2>Who this module is for</H2>
        <P>You write software every week and already use an AI coding agent such as Claude Code, Codex, Cursor, OpenCode, or Gemini CLI. You know Git and the terminal, and you want repeatable workflows instead of pasting long prompts into chat.</P>
        <P>After finishing Module 1, you can do 5 things.</P>
        <List ordered>
          <li>Pick the right mechanism between an Agent Skill, an AGENTS.md rule, a lifecycle hook, a subagent, or an MCP server.</li>
          <li>Write portable SKILL.md packages that follow the open agentskills.io specification across coding agents.</li>
          <li>Organize multi-file skills with references, assets, and deterministic scripts to protect the context window.</li>
          <li>Constrain execution with invocation flags, allowed-tools, isolated subagent forks, and pre-tool hooks.</li>
          <li>Verify skill quality and safety with trigger evaluations, baseline benchmarks, and static audits.</li>
        </List>
      </section>

      <section data-testid="lessons-intro" className="space-y-4">
        <H2>Module 1 lessons</H2>
        <P>Chapters run in order so each lesson builds on concepts and files from earlier chapters.</P>
        {curriculum.tracks.map((track) => (
          <section key={track.id} data-testid="track" data-track={track.id} className="space-y-4">
            <H3>{track.title}</H3>
            <div className="flex flex-wrap gap-5">
              {track.lessons.map((lesson) => (
                <a
                  key={lesson.slug}
                  href={href({ name: "lesson", module: lesson.module, slug: lesson.slug })}
                  data-testid="lesson-card"
                  data-slug={lesson.slug}
                  className="block w-full max-w-md focus-visible:outline-2 focus-visible:outline-offset-4"
                >
                  <IndexCard>
                    <IndexCardHeader className="space-y-2">
                      <div>
                        <Badge variant="outline" size="sm">{lesson.tier}</Badge>
                      </div>
                      <IndexCardTitle>{lesson.title}</IndexCardTitle>
                    </IndexCardHeader>
                    <IndexCardContent>{lesson.summary}</IndexCardContent>
                    <IndexCardFooter>{lesson.minutes} min</IndexCardFooter>
                  </IndexCard>
                </a>
              ))}
            </div>
          </section>
        ))}
      </section>

      <footer className="pt-4">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline">Reset progress</Button>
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
