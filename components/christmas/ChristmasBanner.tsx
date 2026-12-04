import { CHRISTMAS_MESSAGE, shouldShowChristmasDecorations } from '@/lib/christmas'

export default function ChristmasBanner() {
  if (!shouldShowChristmasDecorations()) return null

  return (
    <section
      aria-label={CHRISTMAS_MESSAGE}
      className="relative overflow-hidden bg-[#C41230] text-white"
    >
      {/* Side characters sit in the banner, not over the page, and stay off small screens. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/christmas/santa.webp"
        alt=""
        width={650}
        height={900}
        aria-hidden
        className="pointer-events-none absolute bottom-2 left-0 z-20 hidden h-44 w-auto select-none lg:block xl:h-52"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/christmas/reindeer.webp"
        alt=""
        width={592}
        height={900}
        aria-hidden
        className="pointer-events-none absolute bottom-2 right-0 z-20 hidden h-44 w-auto select-none lg:block xl:h-52"
      />
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-4 pt-5 sm:pt-6">
        <p className="text-center text-[1.65rem] leading-tight font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
          {CHRISTMAS_MESSAGE}
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/christmas/snowman-gi.webp"
          alt="A snowman in a white Forza Karate gi with the club logo on the chest and a black belt"
          width={744}
          height={900}
          className="mt-3 h-36 w-auto select-none sm:h-44 md:h-52"
        />
      </div>
      <div
        className="relative z-10 h-5 bg-white sm:h-6"
        style={{ borderTopLeftRadius: '50% 100%', borderTopRightRadius: '50% 100%' }}
        aria-hidden
      />
    </section>
  )
}
