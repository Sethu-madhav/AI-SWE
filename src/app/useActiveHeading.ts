import { useEffect, useState } from "react"

/** How far below the viewport top a target may sit and still count as "being read". */
function readingLine(): number {
  return Math.max(96, window.innerHeight * 0.25)
}

/**
 * Scroll-spy for an "On this page" list. Returns the id of the last target whose top
 * has scrolled above the reading line, or the first id when the reader is above all of them.
 * IntersectionObserver drives updates as targets cross the top band; a `scrollend` and
 * `resize` pass catches fast jumps that skip over the band entirely.
 */
export function useActiveHeading(ids: readonly string[]): string | undefined {
  const [active, setActive] = useState<string | undefined>(ids[0])
  const key = ids.join("\u0000")

  useEffect(() => {
    const list = key === "" ? [] : key.split("\u0000")
    const targets = list.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null)
    if (targets.length === 0) return

    const update = () => {
      const line = readingLine()
      const doc = document.documentElement
      const atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 2
      let current = targets[0]
      for (const el of targets) {
        if (el.getBoundingClientRect().top <= line) current = el
        else break
      }
      if (atBottom && targets[targets.length - 1].getBoundingClientRect().top < window.innerHeight) current = targets[targets.length - 1]
      setActive(current.id)
    }

    const observer = new IntersectionObserver(update, { rootMargin: "0px 0px -60% 0px", threshold: [0, 1] })
    for (const el of targets) observer.observe(el)
    update()
    window.addEventListener("scrollend", update, { passive: true })
    window.addEventListener("resize", update, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener("scrollend", update)
      window.removeEventListener("resize", update)
    }
  }, [key])

  return active
}
