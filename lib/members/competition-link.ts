// Each Competitions row on /members/portal links to where the result can be seen on FIKC.
// The Office sends `sourceUrl` (https://fikc.co.uk/results for now). Never trust it blindly:
// only an https link on fikc.co.uk (or a sub-domain) becomes a link; anything else shows no link.
export function competitionLink(sourceUrl: unknown): string | null {
  try {
    const u = new URL(String(sourceUrl ?? ''))
    if (u.protocol !== 'https:' || u.username || u.password) return null
    if (u.hostname === 'fikc.co.uk' || u.hostname.endsWith('.fikc.co.uk')) return u.toString()
  } catch {
    /* not a url */
  }
  return null
}
