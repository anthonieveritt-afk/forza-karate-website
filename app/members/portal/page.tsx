import { redirect } from 'next/navigation'
import { getMemberPortalData, getMemberLicenceSlipMeta, getMemberAwards, getMemberPhotoStatus } from '@/app/actions/portal'
import ProfilePhoto from '@/components/members/ProfilePhoto'
import PhotoPrompt from '@/components/members/PhotoPrompt'
import { AwardsWon } from '@/components/members/AwardsWon'
import MembersArea from '@/components/members/MembersArea'
import { LicenceCard } from '@/components/members/LicenceCard'
import { LicenceSlipPreview } from '@/components/members/LicenceSlipPreview'
import { BeltJourney } from '@/components/members/BeltJourney'
import { cleanLeagueRows, leagueLine, isLeagueAttendance } from '@/lib/members/fikc-league'
import { competitionLink } from '@/lib/members/competition-link'
import { sortCompetitionsNewestFirst } from '@/lib/members/competitions-order'

function beltBadgeClass(belt: string | null): string {
  if (!belt) return 'bg-gray-100 text-gray-600'
  const b = belt.toLowerCase()
  if (b.includes('black')) return 'bg-gray-900 text-white'
  if (b.includes('brown')) return 'bg-amber-100 text-amber-800'
  if (b.includes('purple')) return 'bg-purple-100 text-purple-700'
  if (b.includes('blue')) return 'bg-blue-100 text-blue-700'
  if (b.includes('green')) return 'bg-green-100 text-green-700'
  if (b.includes('yellow')) return 'bg-yellow-100 text-yellow-700'
  if (b.includes('red')) return 'bg-red-100 text-red-700'
  if (b.includes('orange')) return 'bg-orange-100 text-orange-700'
  return 'bg-gray-100 text-gray-600'
}

function medalEmoji(medal: string | null): string {
  if (!medal) return ''
  const m = medal.toLowerCase()
  if (m.includes('gold')) return '🥇 '
  if (m.includes('silver')) return '🥈 '
  if (m.includes('bronze')) return '🥉 '
  return '🏅 '
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '—'
  try {
    return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return dateStr
  }
}

// Members only (gated in middleware): render per request, never from a static/shared cache.
export const dynamic = 'force-dynamic'

export default async function MembersPortalPage() {
  const data = await getMemberPortalData()
  if (!data) redirect('/members')

  const { profile, gradings, attendance, competitions: competitionsRaw, courses } = data
  const competitions = sortCompetitionsNewestFirst(
    (Array.isArray(competitionsRaw) ? competitionsRaw : []) as {
      id: number; competitionName: string; competitionDate: string; category: string | null; result: string | null; medal: string | null; sourceUrl?: string | null
    }[],
  )
  const leagueRows = cleanLeagueRows((data as { fikcLeague?: unknown }).fikcLeague)
  const [slip, awardsData, photoStatus] = await Promise.all([getMemberLicenceSlipMeta(), getMemberAwards(), getMemberPhotoStatus()])

  return (
    <div className="min-h-screen bg-[#fafaf9]">
      <MembersArea hideBack>
        <div className="space-y-8">

          {/* Profile card */}
          <div className="bg-white rounded-2xl border border-black/8 p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <ProfilePhoto key={profile.id} firstName={profile.firstName} surname={profile.surname} status={photoStatus} />
              <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#111111]">
                    {profile.firstName} {profile.surname}
                  </h1>
                  <div className="flex items-center gap-3 mt-2 flex-wrap">
                    {profile.currentBelt && (
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${beltBadgeClass(profile.currentBelt)}`}>
                        {profile.currentBelt}
                      </span>
                    )}
                    {profile.clubName && (
                      <span className="text-sm text-gray-500">{profile.clubName}</span>
                    )}
                  </div>
                </div>
                <div className="text-sm text-gray-500 space-y-1 sm:text-right">
                  {profile.licenceNumber && (
                    <p>Licence: <span className="font-medium text-[#111111]">{profile.licenceNumber}</span></p>
                  )}
                  {profile.licenceExpiryDate && (
                    <p>Expires: <span className="font-medium text-[#111111]">{formatDate(profile.licenceExpiryDate)}</span></p>
                  )}
                  {profile.joinedDate && (
                    <p>Joined: <span className="font-medium text-[#111111]">{formatDate(profile.joinedDate)}</span></p>
                  )}
                </div>
              </div>
            </div>
            <PhotoPrompt firstName={profile.firstName} status={photoStatus} />
          </div>

          {/* Licence */}
          <LicenceCard
            licenceNumber={profile.licenceNumber}
            licenceStartDate={profile.licenceStartDate}
            licenceExpiryDate={profile.licenceExpiryDate}
          />

          {/* Licence slips (in main flow so the mobile menu doesn't cover them) */}
          {slip && (slip.slipId > 0 || slip.sporting) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {slip.slipId > 0 && <LicenceSlipPreview slipId={slip.slipId} slipFileName={slip.fileName} />}
              {slip.sporting && (
                <LicenceSlipPreview
                  slipId={slip.sporting.slipId}
                  slipFileName={slip.sporting.fileName}
                  title="Sporting licence (Sport:80)"
                />
              )}
            </div>
          )}

          {/* Belt journey */}
          <div className="bg-white rounded-2xl border border-black/8 p-8 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-6 h-0.5 bg-[#dc2626]" />
              <h2 className="text-lg font-bold text-[#111111]">Belt journey</h2>
            </div>
            <BeltJourney gradings={gradings} currentBelt={profile.currentBelt} studentName={`${profile.firstName} ${profile.surname}`.trim()} />
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Attendance */}
            <div className="bg-white rounded-2xl border border-black/8 p-6 shadow-sm">
              <p className="text-sm text-gray-500 mb-1">Sessions attended</p>
              <p className="text-3xl font-bold text-[#111111]">{attendance.length}</p>
            </div>

            {/* Competitions */}
            <div className="bg-white rounded-2xl border border-black/8 p-6 shadow-sm">
              <p className="text-sm text-gray-500 mb-1">Competitions entered</p>
              <p className="text-3xl font-bold text-[#111111]">{competitions.length}</p>
            </div>

            {/* Courses */}
            <div className="bg-white rounded-2xl border border-black/8 p-6 shadow-sm">
              <p className="text-sm text-gray-500 mb-1">Courses enrolled</p>
              <p className="text-3xl font-bold text-[#111111]">{courses.length}</p>
            </div>
          </div>

          {/* Competitions detail */}
          {(competitions.length > 0 || leagueRows.length > 0) && (
            <div className="bg-white rounded-2xl border border-black/8 p-8 shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-6 h-0.5 bg-[#dc2626]" />
                <h2 className="text-lg font-bold text-[#111111]">Competitions</h2>
              </div>
              {leagueRows.length > 0 && (
                <div className="mb-4 space-y-2" data-testid="fikc-league">
                  {leagueRows.map((r) => (
                    <p key={`${r.season}-${r.division}`} className="text-sm font-semibold text-blue-900 bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">{leagueLine(r)}</p>
                  ))}
                </div>
              )}
              <div className="space-y-3">
                {competitions.map((c: { id: number; competitionName: string; competitionDate: string; category: string | null; result: string | null; medal: string | null; sourceUrl?: string | null }) => {
                  const href = competitionLink(c.sourceUrl)
                  const rowClass = 'flex items-start justify-between gap-4 py-3 border-b border-black/5 last:border-0'
                  const row = (
                    <>
                      <div>
                        <p className="text-sm font-medium text-[#111111]">
                          {medalEmoji(c.medal)}{c.competitionName}
                        </p>
                        {c.category && <p className="text-xs text-gray-400 mt-0.5">{c.category}</p>}
                        {href && <p className="text-xs font-medium text-[#dc2626] mt-1">See results on FIKC ↗</p>}
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-gray-400">{formatDate(c.competitionDate)}</p>
                        {c.result && (isLeagueAttendance(c)
                          ? <p className="text-xs font-semibold text-blue-700 mt-0.5">{c.result}</p>
                          : <p className="text-xs font-medium text-[#111111] mt-0.5">{c.result}</p>)}
                      </div>
                    </>
                  )
                  return href ? (
                    <a key={c.id} href={href} target="_blank" rel="noopener noreferrer" data-testid={`competition-link-${c.id}`} className={`${rowClass} -mx-2 px-2 rounded-lg hover:bg-black/[0.03] transition-colors`}>{row}</a>
                  ) : (
                    <div key={c.id} className={rowClass}>{row}</div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Awards won: always shown; only released certificates are listed */}
          <AwardsWon awards={awardsData.awards} upcoming={awardsData.upcoming} />

        </div>
      </MembersArea>
    </div>
  )
}
