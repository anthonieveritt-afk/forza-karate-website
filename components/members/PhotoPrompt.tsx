import type { PhotoStatus } from '@/lib/members/photo'

/** Friendly nudge shown only while this profile has no photo at all. */
export default function PhotoPrompt({ firstName, status }: { firstName: string; status: PhotoStatus | null }) {
  if (!status || status.hasPortalPhoto || status.hasOfficePhoto) return null
  const child = status.role === 'parent_guardian'
  return (
    <p className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-[#7f1d1d]" data-testid="photo-prompt">
      <span aria-hidden>📸 </span>
      {child
        ? `Add a photo of ${firstName} so their instructors can put a name to the face. Use the camera button next to the picture. Only a parent or guardian should add it, and it stays private to the club.`
        : 'Add a photo so your instructors can put a name to a face. Use the camera button next to your picture. It stays private to the club.'}
    </p>
  )
}
