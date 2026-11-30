const BANNED_PHRASES = [
  "crucial",
  "delve",
  "enduring",
  "enhance",
  "fostering",
  "garner",
  "interplay",
  "intricate",
  "landscape",
  "pivotal",
  "showcase",
  "tapestry",
  "testament",
  "underscore",
  "vibrant",
  "utilize",
  "leverage",
  "facilitate",
  "numerous",
  "substrate",
  "paradigm",
  "modality",
  "flywheel",
  "north star",
  "serves as",
  "stands as",
  "boasts",
] as const

const BANNED_REGEX = new RegExp(`\\b(?:${BANNED_PHRASES.join("|")})\\b`, "gi")
const EMOJI_REGEX = /\p{Extended_Pictographic}/u

export function checkUnslop(text: string, label: string): string[] {
  const issues: string[] = []

  if (text.includes("\u2014")) {
    issues.push(`${label}: contains em dash`)
  }
  if (text.includes("\u2013")) {
    issues.push(`${label}: contains en dash`)
  }
  if (text.includes(" - ")) {
    issues.push(`${label}: contains spaced hyphen dash`)
  }
  if (/[\u201c\u201d\u2018\u2019]/.test(text)) {
    issues.push(`${label}: contains curly quotes`)
  }
  if (EMOJI_REGEX.test(text)) {
    issues.push(`${label}: contains decorative emoji`)
  }

  const found = new Set<string>()
  for (const match of text.matchAll(BANNED_REGEX)) {
    found.add(match[0].toLowerCase())
  }
  for (const word of found) {
    issues.push(`${label}: contains banned filler "${word}"`)
  }

  return issues
}
