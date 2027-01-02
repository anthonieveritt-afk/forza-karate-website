const federations = [
  { id: 'wkf', name: 'World Karate Federation', href: 'https://www.wkf.net/', width: 119, height: 160 },
  { id: 'ekf', name: 'European Karate Federation', href: 'https://www.europeankaratefederation.net/', width: 275, height: 160 },
  { id: 'bkf', name: 'British Karate Federation', href: 'https://britishkaratefederation.com/', width: 339, height: 160 },
  { id: 'ekngb', name: 'English Karate National Governing Body', href: 'https://ekngb.co.uk', width: 109, height: 160 },
  { id: 'fka', name: 'Frontier Karate Association', href: 'https://www.frontierkarateassociation.co.uk', width: 160, height: 160 },
]

export default function FederationLogos({ inDrawer = false }: { inDrawer?: boolean }) {
  return (
    <nav
      aria-label="Karate federations"
      data-testid={inDrawer ? 'federation-logos-drawer' : 'federation-logos'}
      className={inDrawer
        ? 'md:hidden border-b border-black/8 pb-3'
        : 'hidden md:flex shrink-0 items-center ml-8 lg:ml-10 pl-8 lg:pl-10 border-l border-black/20 xl:order-3 xl:ml-0 xl:pl-0 xl:border-l-0'}
    >
      <ul className={inDrawer ? 'flex items-center justify-between gap-2 sm:gap-3' : 'flex items-center gap-2 xl:gap-[clamp(6px,_calc(3.75vw_-_42px),_12px)]'}>
        {federations.map((f) => (
          <li key={f.id} className="flex items-center shrink-0">
            <a
              href={f.href}
              target="_blank"
              rel="noopener noreferrer"
              title={`${f.name} (opens in a new tab)`}
              className="flex items-center justify-center rounded-sm transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dc2626]"
            >
              {/* Optimised local copies of the official federation logos. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/images/federations/${f.id}-logo.webp`}
                alt={`${f.name} logo`}
                width={f.width}
                height={f.height}
                className={inDrawer ? 'h-8 min-[360px]:h-9 w-auto object-contain' : 'h-[34px] lg:h-14 xl:h-[clamp(36px,_calc(6.25vw_-_44px),_46px)] w-auto object-contain'}
              />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
