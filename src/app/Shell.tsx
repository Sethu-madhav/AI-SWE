import { useState, type ReactNode } from "react"
import { href, useRoute } from "@/app/routes"
import { SearchPalette } from "@/app/SearchPalette"
import { ThemeToggle } from "@/app/ThemeToggle"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"
import { Paper } from "@/components/ui/paper"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { curriculum } from "@/content"
import { cn } from "@/lib/utils"
import { useProgress } from "@/progress"
import type { LessonStatus } from "@/progress"

const STATUS_MARK: Record<LessonStatus, { icon: string; label: string; className: string }> = {
  new: { icon: "circle", label: "Not started", className: "text-pencil-text" },
  started: { icon: "pencil", label: "Started", className: "text-ink-you" },
  done: { icon: "check", label: "Done", className: "text-green" },
}

function LessonNav({ onNavigate, className }: { onNavigate?: () => void; className?: string }) {
  const route = useRoute()
  const { status } = useProgress()
  return (
    <Sidebar collapsible="none" className={cn("w-full", className)}>
      <SidebarContent>
        {curriculum.tracks.map((track, index) => (
          <SidebarGroup key={track.id}>
            <SidebarGroupLabel className="h-auto items-baseline gap-1.5 border-b-2 border-ink-you/40 bg-ink-you/10 py-1.5 font-script text-xl leading-tight font-bold tracking-normal text-ink-you">
              <span className="shrink-0 tabular-nums">{index + 1}.</span>
              <span className="min-w-0">{track.title}</span>
            </SidebarGroupLabel>
            <SidebarMenu>
              {track.lessons.map((lesson) => {
                const lessonStatus = status(lesson.slug)
                const mark = STATUS_MARK[lessonStatus]
                return (
                  <SidebarMenuItem key={lesson.slug}>
                    <SidebarMenuButton asChild className="h-auto min-h-8 items-start" isActive={route.name === "lesson" && route.slug === lesson.slug}>
                      <a href={href({ name: "lesson", module: lesson.module, slug: lesson.slug })} onClick={onNavigate}>
                        <span data-testid="lesson-status" data-slug={lesson.slug} data-status={lessonStatus} title={mark.label} className={cn("mt-0.5 inline-flex size-4 shrink-0", mark.className)}>
                          <Icon name={mark.icon} size={16} label={mark.label} />
                        </span>
                        <div className="min-w-0 flex-1 leading-snug break-words">{lesson.title}</div>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>
    </Sidebar>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)

  return (
    <SidebarProvider className="block">
      <header className="mx-auto flex max-w-[88rem] items-center justify-between gap-2 px-4 py-4 md:px-8 md:py-6">
        <div className="flex min-w-0 items-center gap-2">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon-sm" data-testid="menu-open" aria-label="Open lessons" className="md:hidden">
                <Icon name="menu" size={18} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" data-testid="sidebar-sheet">
              <SheetHeader><SheetTitle>Lessons</SheetTitle></SheetHeader>
              <LessonNav onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <a href={href({ name: "home" })} className="flex min-w-0 items-center gap-2 font-script text-2xl font-bold whitespace-nowrap text-ink">
            <span>AI SWE</span>
            <Badge variant="secondary" size="sm" className="max-sm:hidden">Agent skills</Badge>
          </a>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <SearchPalette />
          <ThemeToggle />
        </div>
      </header>
      <div className="mx-auto flex max-w-[88rem] flex-col gap-6 overflow-x-clip px-4 pb-12 md:grid md:grid-cols-[14rem_1fr] md:px-8">
        <aside data-testid="sidebar" aria-label="Lessons" className="hidden md:sticky md:top-4 md:block md:self-start">
          <LessonNav className="h-auto max-h-[calc(100dvh-2rem)]" />
        </aside>
        <main data-testid="page" className="min-w-0">
          <Paper stock="paper" as="article" tilt={false} className="px-4 py-6 md:px-10 md:py-12">
            {children}
          </Paper>
        </main>
      </div>
    </SidebarProvider>
  )
}
