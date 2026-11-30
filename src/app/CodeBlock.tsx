import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Icon } from "@/components/ui/icon"
import { cn } from "@/lib/utils"

const COPIED_MS = 1600

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), COPIED_MS)
    return () => window.clearTimeout(id)
  }, [copied])

  const copy = () => {
    void navigator.clipboard?.writeText(text).then(() => setCopied(true), () => setCopied(false))
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="xs"
      data-testid="code-copy"
      aria-label={copied ? "Copied" : label}
      onClick={copy}
      className="ms-auto font-mono text-xs font-normal"
    >
      <Icon name={copied ? "check" : "copy"} size={14} />
      <span aria-hidden>{copied ? "Copied" : "Copy"}</span>
    </Button>
  )
}

/**
 * Shared code block with an optional language label and a copy button.
 * `data-lang` stays on the `<pre>` so existing tests and selectors keep working.
 */
export function CodeBlock({
  code,
  lang = "",
  className,
  copyLabel = "Copy code",
}: {
  code: string
  lang?: string
  className?: string
  copyLabel?: string
}) {
  return (
    <div data-slot="code-block" className={cn("overflow-hidden rounded-sm border border-line bg-pad", className)}>
      <div className="flex min-h-8 items-center gap-2 border-b border-line bg-paper-shade px-3 py-0.5 font-mono text-xs text-pencil-text">
        {lang !== "" ? <span>{lang}</span> : null}
        <CopyButton text={code} label={copyLabel} />
      </div>
      <pre data-lang={lang} tabIndex={0} className="overflow-x-auto p-4 font-mono text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ink">
        <code>{code}</code>
      </pre>
    </div>
  )
}
