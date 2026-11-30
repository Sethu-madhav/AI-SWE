import { useEffect, useMemo, useState } from "react"
import { href } from "@/app/routes"
import { Button } from "@/components/ui/button"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"
import { curriculum } from "@/content"
import { buildIndex, search } from "@/search"
import type { DocKind, SearchDoc, SearchIndex } from "@/search"

let cached: SearchIndex | undefined

function lessonIndex(): SearchIndex {
  cached ??= buildIndex(curriculum.flat)
  return cached
}

/** Rank across every doc, then cap per group, so a flood of section hits cannot push lessons out. */
const PER_GROUP_LIMIT = 6

const GROUPS: readonly { readonly kind: DocKind; readonly heading: string }[] = [
  { kind: "lesson", heading: "Lessons" },
  { kind: "section", heading: "Sections" },
  { kind: "lab", heading: "Build labs" },
  { kind: "step", heading: "Diagram steps" },
]

function target(doc: SearchDoc): string {
  const module = curriculum.bySlug.get(doc.slug)?.module ?? "skills"
  switch (doc.kind) {
    case "lesson":
      return href({ name: "lesson", module, slug: doc.slug })
    case "section":
    case "lab":
      return href({ name: "lesson", module, slug: doc.slug, section: doc.anchor })
    case "step":
      return href({ name: "lesson", module, slug: doc.slug, step: doc.anchor })
  }
}

export function SearchPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const onOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen)
    if (!nextOpen) setQuery("")
  }
  const hits = useMemo(() => {
    if (!open) return []
    const index = lessonIndex()
    return search(index, query, index.docs.length)
  }, [open, query])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        setOpen((value) => !value)
        setQuery("")
      }
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const targetElement = event.target
        const editable = targetElement instanceof HTMLElement && (
          targetElement.isContentEditable || targetElement.closest("input, textarea, select") !== null
        )
        if (!editable) {
          event.preventDefault()
          setOpen(true)
        }
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <>
      <Button variant="outline" size="sm" data-testid="search-open" onClick={() => setOpen(true)}>
        Search <Kbd className="max-md:hidden">⌘K</Kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={onOpenChange}
        className="max-sm:mb-auto max-sm:pb-3"
        title="Search lessons"
        description="Find a lesson, section, build lab, or diagram step."
        commandProps={{ shouldFilter: false, className: "min-w-0" }}
      >
        <CommandInput data-testid="search-input" placeholder="Search lessons, sections, build labs, and steps" value={query} onValueChange={setQuery} />
        <CommandList data-testid="search-results" className="max-h-[min(60dvh,28rem)]">
          {query.trim() === "" ? (
            <p data-testid="search-hint" className="px-2 py-3 font-hand text-base text-pencil-text">
              Type to find a lesson, section, build lab, or diagram step.
            </p>
          ) : (
            <>
              {GROUPS.map(({ kind, heading }) => {
                const groupHits = hits.filter((hit) => hit.doc.kind === kind).slice(0, PER_GROUP_LIMIT)
                if (groupHits.length === 0) return null
                return (
                  <CommandGroup key={kind} heading={heading}>
                    {groupHits.map((hit) => {
                      const t = target(hit.doc)
                      return (
                        <CommandItem key={`${hit.doc.kind}:${t}`} value={`${hit.doc.kind}:${t}`} data-testid="search-result" data-kind={hit.doc.kind} data-href={t} onSelect={() => {
                          window.location.hash = t
                          onOpenChange(false)
                        }}>
                          <div data-testid="search-result-content" className="min-w-0 flex-1">
                            <span className="font-bold">{hit.doc.title}</span>
                            {hit.doc.kind !== "lesson" && <span className="text-pencil-text"> · {hit.doc.lessonTitle}</span>}
                            <span className="block truncate text-sm text-pencil-text">
                              {hit.snippet.before}<strong className="text-ink">{hit.snippet.match}</strong>{hit.snippet.after}
                            </span>
                          </div>
                        </CommandItem>
                      )
                    })}
                  </CommandGroup>
                )
              })}
              {hits.length === 0 && <CommandEmpty>No matches.</CommandEmpty>}
            </>
          )}
        </CommandList>
      </CommandDialog>
    </>
  )
}
