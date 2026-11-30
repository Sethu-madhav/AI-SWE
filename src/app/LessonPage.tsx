import { useCallback, useEffect, useRef, type MouseEvent } from "react"
import { BuildLabView } from "@/app/BuildLabView"
import { LINK_CLASS, TOC_LINK_CLASS } from "@/app/link-class"
import { NotFoundPage } from "@/app/NotFoundPage"
import { ProseView } from "@/app/ProseView"
import { QuizView } from "@/app/QuizView"
import { href, type LessonRoute } from "@/app/routes"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { H1, H2 } from "@/components/ui/typography"
import { blockText, curriculum, neighbors } from "@/content"
import { useProgress } from "@/progress"
import { Icon } from "@/components/ui/icon"
import { ScenePlayer, SceneProvider } from "@/scene"
import { useActiveHeading } from "@/app/useActiveHeading"

const SECTION_SCROLL_MARGIN = "[&_:is(h2,h3)[id]]:scroll-mt-8 [&_#build-lab]:scroll-mt-8 [&_#quiz]:scroll-mt-8"

function prefersReducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false
}

const NAV_CARD_CLASS =
  "group flex flex-col gap-1 rounded-sm border-2 border-line bg-pad px-4 py-3 transition-colors hover:border-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink motion-reduce:transition-none"

export function LessonPage({ route }: { route: LessonRoute }) {
  const candidate = curriculum.bySlug.get(route.slug)
  const lesson = candidate?.module === route.module ? candidate : undefined
  const { record } = useProgress()
  const slug = lesson?.slug
  const smoothNext = useRef(false)
  const tocIds = lesson ? [...lesson.headings.map((heading) => heading.id), "build-lab", "quiz"] : []
  const activeId = useActiveHeading(tocIds)

  useEffect(() => {
    if (lesson !== undefined) record({ kind: "opened", slug: lesson.slug, at: Date.now() })
  }, [lesson, record])

  const onEnd = useCallback(() => {
    if (slug !== undefined) record({ kind: "scene-done", slug, at: Date.now() })
  }, [record, slug])

  useEffect(() => {
    const section = route.section
    if (!section) {
      window.scrollTo(0, 0)
      return
    }
    const smooth = smoothNext.current && !prefersReducedMotion()
    smoothNext.current = false
    const scroll = () => document.getElementById(section)?.scrollIntoView({ behavior: smooth ? "smooth" : "auto" })
    scroll()
    let current = true
    void document.fonts.ready.then(() => {
      if (current && !smooth) scroll()
    })
    return () => {
      current = false
    }
  }, [route.section, lesson])

  if (!lesson) {
    return <NotFoundPage path={href(route).slice(1)} />
  }

  const onTocClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (route.section === id) {
      // Same hash: the router will not fire, so scroll here.
      event.preventDefault()
      document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" })
      return
    }
    smoothNext.current = true
  }

  const tocLink = (id: string, label: string) => (
    <a
      data-toc={id}
      href={href({ name: "lesson", module: lesson.module, slug: lesson.slug, section: id })}
      aria-current={activeId === id ? "location" : undefined}
      onClick={(event) => onTocClick(event, id)}
      className={TOC_LINK_CLASS}
    >
      {label}
    </a>
  )

  const track = curriculum.tracks.find((item) => item.id === lesson.track)
  const lessonNeighbors = neighbors(curriculum, lesson.slug)

  return (
    <SceneProvider key={lesson.slug} timeline={lesson.timeline} step={route.step} onEnd={onEnd}>
      <div data-testid="lesson" data-slug={lesson.slug} className={`grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_13rem] ${SECTION_SCROLL_MARGIN}`}>
        <header className="min-w-0 space-y-3 xl:col-span-2">
          <Breadcrumb data-testid="breadcrumb">
            <BreadcrumbList className="flex-nowrap sm:flex-wrap">
              <BreadcrumbItem className="shrink-0"><BreadcrumbLink href={href({ name: "home" })}>Home</BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator className="shrink-0" />
              {track ? (
                <>
                  <BreadcrumbItem className="hidden sm:inline-flex">{track.title}</BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden sm:list-item" />
                </>
              ) : null}
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="max-w-full truncate sm:overflow-visible sm:whitespace-normal">{lesson.title}</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <H1 className="text-4xl text-balance sm:text-5xl">{lesson.title}</H1>
          <div className="flex flex-wrap items-center gap-3">
            <Badge variant="outline" size="sm">{lesson.tier}</Badge>
            <p className="font-hand text-lg text-pencil-text">{lesson.minutes} min read</p>
          </div>
        </header>
        <div className="min-w-0 xl:col-span-2"><ScenePlayer /></div>
        <nav
          data-testid="toc"
          aria-label="On this page"
          className="hidden max-h-[calc(100vh-3rem)] self-start overflow-y-auto overscroll-contain ps-3 pe-1 xl:sticky xl:top-6 xl:col-start-2 xl:row-start-3 xl:block"
        >
          <p className="mb-1 font-hand text-base font-bold text-pencil-text">On this page</p>
          <ul className="space-y-0.5 font-hand text-[15px] leading-snug">
            {lesson.headings.map((heading) => (
              <li key={heading.id} className={heading.level === 3 ? "ps-3" : undefined}>
                {tocLink(heading.id, blockText(heading))}
              </li>
            ))}
            <li>{tocLink("build-lab", "Build it yourself")}</li>
            <li>{tocLink("quiz", "Quiz")}</li>
          </ul>
        </nav>
        <div className="min-w-0 space-y-10 xl:col-start-1 xl:row-start-3">
          <ProseView prose={lesson.body} />
          <BuildLabView slug={lesson.slug} lab={lesson.lab} />
          <QuizView slug={lesson.slug} quiz={lesson.quiz} />
          <section data-testid="further-reading" className="space-y-2">
            <H2>Further reading</H2>
            <ul className="list-disc space-y-1 ps-6">
              {lesson.sources.map((item) => (
                <li key={item.url}>
                  <a href={item.url} target="_blank" rel="noreferrer" className={LINK_CLASS}>
                    {item.title}
                    {"\u2060"}
                    <Icon name="external-link" size={14} className="ms-1 inline-block align-[-0.1em]" />
                    <span className="sr-only"> (opens in new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
          <nav data-testid="lesson-nav" aria-label="Lesson navigation" className="grid gap-3 font-hand sm:grid-cols-2">
            {lessonNeighbors.prev ? (
              <a href={href({ name: "lesson", module: lessonNeighbors.prev.module, slug: lessonNeighbors.prev.slug })} className={NAV_CARD_CLASS}>
                <span className="text-sm text-pencil-text">Previous</span>
                <span className="text-lg leading-snug font-bold text-ink group-hover:text-link">← {lessonNeighbors.prev.title}</span>
              </a>
            ) : null}
            {lessonNeighbors.next ? (
              <a
                href={href({ name: "lesson", module: lessonNeighbors.next.module, slug: lessonNeighbors.next.slug })}
                className={`${NAV_CARD_CLASS} sm:col-start-2 sm:items-end sm:text-end`}
              >
                <span className="text-sm text-pencil-text">Next</span>
                <span className="text-lg leading-snug font-bold text-ink group-hover:text-link">{lessonNeighbors.next.title} →</span>
              </a>
            ) : null}
          </nav>
        </div>
      </div>
    </SceneProvider>
  )
}
