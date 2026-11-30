import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Icon } from "@/components/ui/icon"
import { THEMES, useTheme, type Theme } from "@/theme"

const LABEL: Record<Theme, string> = { light: "Light", dark: "Dark", system: "System" }
const GLYPH: Record<Exclude<Theme, "system">, string> = { light: "sun", dark: "moon" }

function ThemeGlyph({ theme }: { theme: Theme }) {
  if (theme !== "system") return <Icon name={GLYPH[theme]} size={18} />
  return (
    <span data-glyph="system" className="relative inline-block size-[18px]" aria-hidden="true">
      <Icon name="sun" size={12} className="absolute top-0 left-0" />
      <Icon name="moon" size={12} className="absolute right-0 bottom-0" />
    </span>
  )
}

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon-sm" data-testid="theme-toggle" aria-label={`Theme: ${LABEL[theme]}. Change theme`}>
          <ThemeGlyph theme={theme} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" tilt={false} data-testid="theme-menu">
        <DropdownMenuLabel>Theme</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={theme} onValueChange={(value) => setTheme(value as Theme)}>
          {THEMES.map((option) => (
            <DropdownMenuRadioItem key={option} value={option}>
              {LABEL[option]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
