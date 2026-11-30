import { compile, type Scene, type Timeline } from "@/scene"
import { makeCue, type Block, type CueFn, type Prose } from "./prose"
import { checkQuiz, type Quiz } from "./quiz"
import type { Sources } from "./sources"
import type { LiveModuleId, TrackId } from "./curriculum"

export type LessonTier = "Beginner" | "Intermediate" | "Advanced" | "Mastery"

export interface BuildLab {
  readonly title: string
  readonly goal: string
  readonly artifact: string
  readonly starter?: {
    readonly label: string
    readonly lang: string
    readonly code: string
  }
  readonly steps: readonly [string, string, ...string[]]
  readonly check: {
    readonly command: string
    readonly expects: string
  }
}

export interface LessonInput<N extends string, S extends string> {
  readonly module?: LiveModuleId
  readonly title: string
  readonly summary: string
  readonly track: TrackId
  readonly order: number
  readonly tier: LessonTier
  readonly sources: Sources
  readonly tags?: readonly string[]
  readonly scene: Scene<N, S>
  readonly body: (kit: { readonly cue: CueFn<S> }) => Prose
  readonly lab: BuildLab
  readonly quiz: Quiz<NoInfer<S>>
}

export interface LessonDraft {
  readonly module: LiveModuleId
  readonly title: string
  readonly summary: string
  readonly track: TrackId
  readonly order: number
  readonly tier: LessonTier
  readonly tags: readonly string[]
  readonly sources: Sources
  readonly body: Prose
  readonly timeline: Timeline
  readonly lab: BuildLab
  readonly quiz: Quiz
}

export interface Lesson extends LessonDraft {
  readonly slug: string
  readonly minutes: number
  readonly headings: readonly Extract<Block, { t: "h" }>[]
}

function checkLab(lab: BuildLab): readonly string[] {
  const problems: string[] = []
  if (lab.title.trim() === "") problems.push("lab needs a non-empty title")
  if (lab.goal.trim() === "") problems.push("lab needs a non-empty goal")
  if (lab.artifact.trim() === "") problems.push("lab needs a non-empty artifact")
  if (lab.steps.length < 2) problems.push("lab needs at least 2 steps")
  if (lab.steps.some((step) => step.trim() === "")) problems.push("lab steps must be non-empty")
  if (lab.check.command.trim() === "") problems.push("lab check needs a non-empty command")
  if (lab.check.expects.trim() === "") problems.push("lab check needs a non-empty expects")
  if (lab.starter !== undefined) {
    if (lab.starter.label.trim() === "") problems.push("lab starter needs a non-empty label")
    if (lab.starter.code.trim() === "") problems.push("lab starter needs non-empty code")
  }
  return problems
}

export function defineLesson<N extends string, S extends string>(input: LessonInput<N, S>): LessonDraft {
  const { scene, body, tags, module, ...rest } = input
  const timeline = compile(scene)
  const builtBody = body({ cue: makeCue<S>() })
  const problems = [...checkLab(input.lab), ...checkQuiz(input.quiz)]

  if (problems.length > 0) {
    throw new Error(`lesson "${input.title}": ${problems.join("; ")}`)
  }

  return {
    ...rest,
    module: module ?? "skills",
    tags: tags ?? [],
    body: builtBody,
    timeline,
  }
}

export function finishLesson(slug: string, draft: LessonDraft): Lesson {
  return {
    ...draft,
    slug,
    minutes: Math.max(1, Math.ceil(draft.body.words / 200 + draft.timeline.duration / 60000)),
    headings: draft.body.blocks.filter((block): block is Extract<Block, { t: "h" }> => block.t === "h"),
  }
}
