import { useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Confetti } from "@/components/ui/confetti"
import { Icon } from "@/components/ui/icon"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { H2 } from "@/components/ui/typography"
import { grade, shuffledOrder, type Answer, type Option, type Question, type Quiz, type QuizResult } from "@/content"
import { cn } from "@/lib/utils"
import { useSceneCue } from "@/scene"
import { useProgress } from "@/progress"

type QuizState =
  | { readonly phase: "answering"; readonly index: number; readonly answers: readonly (Answer | null)[] }
  | { readonly phase: "result"; readonly answers: readonly (Answer | null)[]; readonly result: QuizResult }

const HINTS: Partial<Record<Question["kind"], string>> = {
  multi: "Select all that apply.",
  order: "Use the arrows to put these in order.",
}

function firstState(slug: string, quiz: Quiz): QuizState {
  return {
    phase: "answering",
    index: 0,
    answers: quiz.map((question, index) =>
      question.kind === "order" ? shuffledOrder(question.items.length, `${slug}:${index}`) : null,
    ),
  }
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
}

/** Bring the quiz back into view if its top scrolled off screen, then move focus without a second jump. */
function refocus(section: HTMLElement | null, target: HTMLElement | null) {
  if (section && section.getBoundingClientRect().top < 0) {
    section.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" })
  }
  target?.focus({ preventScroll: true })
}

function ShowMe({ step }: { step: string }) {
  const { play } = useSceneCue(step)
  return <Button variant="outline" size="sm" onClick={play}>Show me in the diagram</Button>
}

const OPTION_ROW =
  "group/field flex cursor-pointer items-start gap-3 rounded-sm border border-line bg-paper px-3 py-2.5 transition-colors " +
  "hover:border-ink-soft hover:bg-paper-shade " +
  "has-[[data-state=checked]]:border-ink has-[[data-state=checked]]:bg-hi-select/40 " +
  "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus " +
  "motion-reduce:transition-none"

function QuestionInput({
  question,
  answer,
  onAnswer,
  onMove,
  legendRef,
}: {
  question: Question
  answer: Answer | null
  onAnswer: (answer: Answer | null) => void
  onMove: (from: number, to: number) => void
  legendRef: RefObject<HTMLLegendElement | null>
}) {
  const id = `quiz-${useId()}`
  const hint = HINTS[question.kind]

  return (
    <fieldset
      data-testid="quiz-question"
      data-kind={question.kind}
      aria-describedby={hint ? `${id}-hint` : undefined}
      className="space-y-4"
    >
      <legend
        ref={legendRef}
        tabIndex={-1}
        className="font-hand text-xl leading-snug font-bold outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-focus"
      >
        {question.prompt}
      </legend>
      {hint ? (
        <p id={`${id}-hint`} data-testid="quiz-hint" className="-mt-2 font-hand text-sm font-bold text-ink-soft">
          {hint}
        </p>
      ) : null}
      {question.kind === "choice" ? (
        <RadioGroup
          className="gap-2"
          value={typeof answer === "number" ? String(answer) : ""}
          onValueChange={(value) => onAnswer(Number(value))}
        >
          {question.options.map((option, index) => (
            <label key={option.text} htmlFor={`${id}-${index}`} className={OPTION_ROW}>
              <RadioGroupItem value={String(index)} id={`${id}-${index}`} className="mt-1" />
              <span className="font-hand text-base leading-normal">{option.text}</span>
            </label>
          ))}
        </RadioGroup>
      ) : null}
      {question.kind === "multi" ? (
        <div className="grid gap-2">
          {question.options.map((option, index) => {
            const selected = answer !== null && typeof answer !== "number" ? answer : []
            return (
              <label key={option.text} htmlFor={`${id}-${index}`} className={OPTION_ROW}>
                <Checkbox
                  id={`${id}-${index}`}
                  className="mt-1"
                  checked={selected.includes(index)}
                  onCheckedChange={(checked) => {
                    const next = checked
                      ? [...selected, index].sort((a, b) => a - b)
                      : selected.filter((item) => item !== index)
                    onAnswer(next.length ? next : null)
                  }}
                />
                <span className="font-hand text-base leading-normal">{option.text}</span>
              </label>
            )
          })}
        </div>
      ) : null}
      {question.kind === "order" ? (
        <ol data-testid="quiz-order" className="grid gap-2">
          {(Array.isArray(answer) ? answer : []).map((itemIndex, position, items) => {
            const text = question.items[itemIndex]
            return (
              <li
                key={itemIndex}
                data-item={itemIndex}
                className="flex items-start gap-3 rounded-sm border border-line bg-paper px-3 py-2 font-hand text-base"
              >
                <span aria-hidden className="mt-1 w-5 shrink-0 text-end font-bold text-ink-soft">{position + 1}.</span>
                <span className="mt-1 flex-1 leading-normal">{text}</span>
                <span className="flex shrink-0 flex-col gap-1 sm:flex-row">
                  <Button
                    size="icon-sm"
                    variant="outline"
                    aria-label={`Move "${text}" up`}
                    disabled={position === 0}
                    onClick={() => onMove(position, position - 1)}
                  >↑</Button>
                  <Button
                    size="icon-sm"
                    variant="outline"
                    aria-label={`Move "${text}" down`}
                    disabled={position === items.length - 1}
                    onClick={() => onMove(position, position + 1)}
                  >↓</Button>
                </span>
              </li>
            )
          })}
        </ol>
      ) : null}
    </fieldset>
  )
}

function AnswerList({ label, options, tone }: { label: string; options: readonly Option[]; tone: "neutral" | "good" }) {
  return (
    <div className="space-y-1">
      <p className="text-sm font-bold text-ink-soft">{label}</p>
      {options.length ? (
        <ul className="grid gap-1">
          {options.map((option) => (
            <li
              key={option.text}
              className={cn(
                "rounded-sm border-s-2 px-2 py-0.5 leading-normal",
                tone === "good" ? "border-green bg-green/10" : "border-line bg-paper-shade",
              )}
            >
              {option.text}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-soft">No answer</p>
      )}
    </div>
  )
}

function ResultCard({
  quiz,
  result,
  scoreRef,
  retake,
}: {
  quiz: Quiz
  result: QuizResult
  scoreRef: RefObject<HTMLDivElement | null>
  retake: ReactNode
}) {
  const passed = result.passed
  return (
    <Card data-testid="quiz-result" className="relative gap-6 p-4 sm:p-6">
      <div
        ref={scoreRef}
        tabIndex={-1}
        className="flex flex-wrap items-center gap-x-6 gap-y-4 outline-none focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-focus"
      >
        <div>
          <p className="font-hand text-sm font-bold text-ink-soft">Your score</p>
          <p data-testid="quiz-score" className="font-script text-5xl leading-none font-bold sm:text-6xl">
            {result.correct}/{result.total}
          </p>
        </div>
        <p
          data-testid="quiz-verdict"
          data-passed={String(passed)}
          className={cn(
            "max-w-64 -rotate-3 rounded-sm border-[3px] px-3 py-1 font-hand text-lg leading-snug font-bold",
            passed ? "border-green bg-green/10 text-green" : "border-red bg-red/10 text-red",
          )}
        >
          {passed ? "Passed" : `Not passed yet. You need ${result.needed} of ${result.total}.`}
        </p>
        <div className="sm:ms-auto">{retake}</div>
      </div>
      <ol className="grid gap-4">
        {quiz.map((question, index) => {
          const questionResult = result.perQuestion[index]
          const picked = questionResult?.picked
          const pickedIndices = typeof picked === "number" ? [picked] : Array.isArray(picked) ? picked : []
          const correct = questionResult?.correct ?? false

          return (
            <li
              key={question.prompt}
              data-testid="quiz-answer"
              data-index={index}
              data-correct={String(correct)}
              className={cn(
                "space-y-3 rounded-sm border border-s-4 border-line bg-paper p-3 font-hand sm:p-4",
                correct ? "border-s-green" : "border-s-red",
              )}
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden
                  className={cn(
                    "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border-2",
                    correct ? "border-green text-green" : "border-red text-red",
                  )}
                >
                  <Icon name={correct ? "check" : "x"} size={16} />
                </span>
                <div className="min-w-0 space-y-0.5">
                  <p className={cn("text-sm font-bold", correct ? "text-green" : "text-red")}>
                    {correct ? "Right" : "Wrong"}
                  </p>
                  <p className="font-bold leading-snug">{question.prompt}</p>
                </div>
              </div>
              {question.kind === "choice" || question.kind === "multi" ? (
                <div className={cn("grid gap-3", !correct && "sm:grid-cols-2")}>
                  <AnswerList
                    label="Your answer"
                    options={question.options.filter((_, optionIndex) => pickedIndices.includes(optionIndex))}
                    tone={correct ? "good" : "neutral"}
                  />
                  {!correct ? (
                    <AnswerList
                      label="Correct answer"
                      options={question.options.filter((option) => option.correct === true)}
                      tone="good"
                    />
                  ) : null}
                </div>
              ) : null}
              {question.kind === "choice" || question.kind === "multi"
                ? question.options.map((option, optionIndex) =>
                    pickedIndices.includes(optionIndex) && option.correct !== true && option.why
                      ? <p key={option.text} className="leading-normal text-red">{option.why}</p>
                      : null,
                  )
                : null}
              {question.kind === "order" && !correct ? (
                <div className="space-y-1">
                  <p className="text-sm font-bold text-ink-soft">The right order:</p>
                  <ol className="list-decimal ps-6 leading-normal">
                    {question.items.map((item) => <li key={item}>{item}</li>)}
                  </ol>
                </div>
              ) : null}
              <p className="leading-normal">{question.explain}</p>
              {question.replay ? <ShowMe step={question.replay} /> : null}
            </li>
          )
        })}
      </ol>
    </Card>
  )
}

export function QuizView({ slug, quiz }: { slug: string; quiz: Quiz }) {
  const [state, setState] = useState<QuizState>(() => firstState(slug, quiz))
  const { record } = useProgress()
  const sectionRef = useRef<HTMLElement>(null)
  const legendRef = useRef<HTMLLegendElement>(null)
  const scoreRef = useRef<HTMLDivElement>(null)
  // Skip the first render so landing on the lesson does not steal focus or scroll.
  const moved = useRef(false)
  const helpId = `quiz-help-${useId()}`

  const stepKey = state.phase === "answering" ? `q${state.index}` : "result"
  useEffect(() => {
    if (!moved.current) return
    refocus(sectionRef.current, stepKey === "result" ? scoreRef.current : legendRef.current)
  }, [stepKey])

  const go = (next: QuizState) => {
    moved.current = true
    setState(next)
  }

  const updateAnswer = (index: number, answer: Answer | null) => {
    setState((current) => current.phase === "answering"
      ? { ...current, answers: current.answers.map((item, itemIndex) => itemIndex === index ? answer : item) }
      : current,
    )
  }

  const moveOrderItem = (index: number, from: number, to: number) => {
    setState((current) => {
      if (current.phase !== "answering") return current
      const answer = current.answers[index]
      if (!Array.isArray(answer)) return current
      const items = [...answer]
      const moving = items[from]
      const neighbor = items[to]
      if (moving === undefined || neighbor === undefined) return current
      items[from] = neighbor
      items[to] = moving
      return { ...current, answers: current.answers.map((item, itemIndex) => itemIndex === index ? items : item) }
    })
  }

  const question = state.phase === "answering" ? quiz[state.index] : null
  const answer = state.phase === "answering" ? state.answers[state.index] ?? null : null
  const hasAnswer = question?.kind === "order" || typeof answer === "number" || (Array.isArray(answer) && answer.length > 0)
  const lastQuestion = state.phase === "answering" && state.index === quiz.length - 1
  const retake = (
    <Button variant="outline" onClick={() => go(firstState(slug, quiz))}>
      <Icon name="rotate-cw" />
      Retake
    </Button>
  )

  return (
    <section ref={sectionRef} id="quiz" data-testid="quiz" data-phase={state.phase} className="relative scroll-mt-20 space-y-5">
      <H2>Quiz</H2>
      {state.phase === "answering" && question ? (
        <div className="space-y-5">
          <div className="space-y-2">
            <p data-testid="quiz-count" className="font-hand font-bold text-ink-soft">Question {state.index + 1} of {quiz.length}</p>
            <Progress value={state.index + 1} max={quiz.length} aria-label="Quiz progress" />
          </div>
          <QuestionInput
            key={state.index}
            question={question}
            answer={answer}
            legendRef={legendRef}
            onAnswer={(next) => updateAnswer(state.index, next)}
            onMove={(from, to) => moveOrderItem(state.index, from, to)}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              disabled={state.index === 0}
              onClick={() => go({ ...state, index: state.index - 1 })}
            >
              <Icon name="chevron-left" />
              Back
            </Button>
            <Button
              disabled={!hasAnswer}
              aria-describedby={hasAnswer ? undefined : helpId}
              onClick={() => {
                if (lastQuestion) {
                  const result = grade(quiz, state.answers)
                  record({ kind: "quiz", slug, correct: result.correct, total: result.total, at: Date.now() })
                  go({ phase: "result", answers: state.answers, result })
                } else {
                  go({ ...state, index: state.index + 1 })
                }
              }}
            >{lastQuestion ? "Submit" : "Next"}</Button>
            {!hasAnswer ? (
              <p id={helpId} data-testid="quiz-next-help" className="font-hand text-sm text-ink-soft">
                Pick an answer to continue.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
      {state.phase === "result" ? (
        <div className="space-y-5">
          <ResultCard quiz={quiz} result={state.result} scoreRef={scoreRef} retake={retake} />
          {retake}
          <Confetti active={state.result.passed} />
        </div>
      ) : null}
    </section>
  )
}
