import { readdirSync, readFileSync, statSync } from 'fs'
import { join, relative, extname } from 'path'
import { describe, expect, it } from 'vitest'

/**
 * Forza's own portal (office.forzakarate.co.uk) is called "Forza Office".
 * Bare "Club Honbu" is the product sold to other clubs, not Forza's copy.
 *
 * This guard fails if user-facing copy (emails, pages, components, content,
 * staff notifications) still calls Forza's portal "Club Honbu".
 *
 * Allowed: comments, code identifiers, env vars, URLs and domains,
 * internal logs / thrown errors / API detail strings, and the product
 * credit "Powered by Club Honbu".
 */
const ROOT = join(__dirname, '..')
const SCAN = ['app', 'components', 'lib', 'content', 'middleware.ts']
const EXTS = new Set(['.ts', '.tsx', '.js', '.jsx', '.html', '.json', '.mdx'])
const SKIP_DIR = new Set(['node_modules', '.git', 'dist', '.next', 'coverage', 'tests'])

const PHRASE = 'Club Honbu'
const PRODUCT_CREDIT = /Powered by[\s\S]{0,80}Club Honbu/

function listFiles(target: string): string[] {
  const full = join(ROOT, target)
  const st = statSync(full)
  if (st.isFile()) return [full]
  const out: string[] = []
  const walk = (dir: string) => {
    for (const ent of readdirSync(dir)) {
      const p = join(dir, ent)
      const s = statSync(p)
      if (s.isDirectory()) {
        if (!SKIP_DIR.has(ent)) walk(p)
      } else if (EXTS.has(extname(p))) {
        out.push(p)
      }
    }
  }
  walk(full)
  return out
}

/** Remove // and /* * / comments, leaving string contents intact. */
function stripComments(source: string, ext: string): string {
  if (ext === '.json') return source
  let out = ''
  let i = 0
  let quote: string | null = null
  while (i < source.length) {
    const c = source[i]
    const next = source[i + 1]
    if (quote) {
      out += c
      if (c === '\\' && i + 1 < source.length) {
        out += source[i + 1]
        i += 2
        continue
      }
      if (c === quote) quote = null
      i++
      continue
    }
    if (c === "'" || c === '"' || c === '`') {
      quote = c
      out += c
      i++
      continue
    }
    if (c === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2)
      const block = source.slice(i, end === -1 ? source.length : end + 2)
      out += block.replace(/[^\n]/g, ' ')
      i = end === -1 ? source.length : end + 2
      continue
    }
    if (c === '/' && next === '/' && source[i - 1] !== ':') {
      const end = source.indexOf('\n', i)
      if (end === -1) break
      i = end
      continue
    }
    out += c
    i++
  }
  return out
}

/** Blank out console.*(...) and throw new Error(...) including wrapped arguments. */
function stripDevFacingCalls(source: string): string {
  const re = /console\.(error|warn|log|info|debug)\s*\(|throw new Error\s*\(/g
  let out = ''
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(source))) {
    const start = m.index
    let i = start + m[0].length
    let depth = 1
    let quote: string | null = null
    while (i < source.length && depth > 0) {
      const c = source[i]
      if (quote) {
        if (c === '\\') {
          i += 2
          continue
        }
        if (c === quote) quote = null
        i++
        continue
      }
      if (c === "'" || c === '"' || c === '`') {
        quote = c
        i++
        continue
      }
      if (c === '(') depth++
      else if (c === ')') depth--
      i++
    }
    out += source.slice(last, start)
    out += source.slice(start, i).replace(/[^\n]/g, ' ')
    last = i
    re.lastIndex = i
  }
  out += source.slice(last)
  return out
}

function phraseOnlyInBlockComment(line: string): boolean {
  if (!line.includes(PHRASE)) return false
  return !line.replace(/\/\*[\s\S]*?\*\//g, '').includes(PHRASE)
}

function isCommentLine(line: string): boolean {
  const t = line.trim()
  // JSDoc / block-comment body lines (also covers cases where a regex literal
  // earlier in the file confuses the comment stripper).
  return t.startsWith('//') || t.startsWith('*') || t.startsWith('/*') || t === '*/'
}

function isAllowedRemainder(line: string): boolean {
  if (PRODUCT_CREDIT.test(line)) return true
  // Internal API detail strings and the regex that matches them — not shown as UI copy.
  if (/\bdetail:\s*[`'']/.test(line)) return true
  if (/\/not configured\|Club Honbu/.test(line)) return true
  return false
}

describe('Forza Office wording', () => {
  it("does not call Forza's portal 'Club Honbu' in user-facing copy", () => {
    const files = SCAN.flatMap(listFiles)
    const offenders: string[] = []

    for (const file of files) {
      const ext = extname(file)
      const raw = readFileSync(file, 'utf8')
      if (!raw.includes(PHRASE)) continue
      const cleaned = stripDevFacingCalls(stripComments(raw, ext))
      const rel = relative(ROOT, file)
      const rawLines = raw.split('\n')
      cleaned.split('\n').forEach((line, idx) => {
        const original = rawLines[idx] ?? line
        if (isCommentLine(original) || phraseOnlyInBlockComment(original)) return
        // After comments and dev-facing calls are stripped, only leftover copy is checked.
        if (!line.includes(PHRASE)) return
        if (isAllowedRemainder(line) || isAllowedRemainder(original)) return
        offenders.push(`${rel}:${idx + 1}: ${original.trim()}`)
      })
    }

    expect(offenders, offenders.join('\n')).toEqual([])
  })
})
