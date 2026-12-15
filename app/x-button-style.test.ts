import { describe, expect, it } from "vitest"
import { readdirSync, readFileSync } from "node:fs"
import { relative, resolve } from "node:path"

const repoRoot = resolve(__dirname, "..")
const closeStyles = readFileSync(resolve(repoRoot, "app/no-borders.css"), "utf8")
const flatUiStyles = readFileSync(resolve(repoRoot, "app/flat-ui.css"), "utf8")
const chromeStyles = readFileSync(resolve(repoRoot, "app/chrome-buttons.css"), "utf8")
const sourceRoots = ["app", "components"]
const sourceFiles = sourceRoots.flatMap((root) => walkTsxFiles(resolve(repoRoot, root)))

function walkTsxFiles(directory: string): string[] {
  const entries = readdirSync(directory, { withFileTypes: true }) as Array<{
    name: string
    isDirectory: () => boolean
  }>

  return entries.flatMap((entry) => {
    const path = resolve(directory, entry.name)
    if (entry.isDirectory()) return walkTsxFiles(path)
    return path.endsWith(".tsx") ? [path] : []
  })
}

describe("X-button red hover-chip contract", () => {
  it("keeps the shared hover state solid red with white content", () => {
    expect(closeStyles).toContain("Every X/close/remove control")
    expect(closeStyles).toContain("background: #dc2626 !important")
    expect(closeStyles).toContain("color: #fff !important")
    expect(closeStyles).toContain("border-radius: 9999px !important")
    expect(closeStyles).toContain(".abh-close-chip")
    expect(closeStyles).toContain(".abh-close-x-hover")
    expect(closeStyles).toContain(".abh-notice-dismiss")
    expect(closeStyles).toContain(".abh-dismiss-action")
    expect(closeStyles).toContain(":not(.abh-share-backdrop)")
    expect(flatUiStyles).toContain(":not(.abh-share-backdrop)")
    expect(closeStyles).toContain('[data-slot="dialog-close"]')
    expect(closeStyles).toContain('button[aria-label^="Close"]')
    expect(closeStyles).toContain('button[aria-label^="Cancel"]')
    expect(closeStyles).toContain('button[aria-label^="Dismiss"]')
    expect(closeStyles).toContain('button[aria-label^="Remove"]')
    expect(closeStyles).toContain('button[aria-label^="Delete"]')
    expect(closeStyles).toContain('button[aria-label^="Clear"]')
  })

  it("excludes close controls from generic rest, hover and active backgrounds", () => {
    const exclusions = ':not(.abh-close-chip):not(.abh-close-x-hover):not(.abh-notice-dismiss):not(.abh-dismiss-action)'
    expect(chromeStyles.split(exclusions)).toHaveLength(4)
  })

  it("preserves calculator bulk badge backgrounds", () => {
    expect(closeStyles).toContain(':not(.abh-calc-bulk-label)')
  })

  it("covers every JSX button that renders an X or close glyph", () => {
    const uncovered: string[] = []
    const controlPattern = /<(?:button|DialogClose|DialogPrimitive\.Close)\b[\s\S]*?<\/(?:button|DialogClose|DialogPrimitive\.Close)>/g
    const xPattern = /<(?:X|XIcon)\b|>×</
    const coveragePattern = /abh-(?:close-(?:chip|x-hover)|notice-dismiss|dismiss-action)|data-slot=["']dialog-close|aria-label\s*=\s*(?:["'][^"']*(?:Close|Cancel|Dismiss|Remove|Delete|Clear)|\{[^}]*?(?:Close|Cancel|Dismiss|Remove|Delete|Clear))/i

    for (const file of sourceFiles) {
      const source = readFileSync(file, "utf8")
      for (const control of source.matchAll(controlPattern)) {
        const markup = control[0]
        if (xPattern.test(markup) && !coveragePattern.test(markup)) {
          uncovered.push(`${relative(repoRoot, file)}: ${markup.split("\n")[0].trim()}`)
        }
      }
    }

    expect(uncovered, `Uncovered X controls:\n${uncovered.join("\n")}`).toEqual([])
  })
})
