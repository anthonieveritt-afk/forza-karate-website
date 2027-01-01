const federations = [
  { id: 'wkf', name: 'World Karate Federation', href: 'https://www.wkf.net/', width: 119, height: 160 },
  { id: 'ekf', name: 'European Karate Federation', href: 'https://www.europeankaratefederation.net/', width: 275, height: 160 },
  { id: 'bkf', name: 'British Karate Federation', href: 'https://britishkaratefederation.com/', width: 339, height: 160 },
  { id: 'fka', name: 'Frontier Karate Association', href: 'https://www.frontierkarateassociation.co.uk', width: 160, height: 160 },
]

export default function FederationLogos() {
  return (
    <nav aria-label="Karate federations" data-testid="federation-logos" className="border-b border-black/8 bg-white">
      <ul className="mx-auto grid max-w-7xl grid-cols-4 items-center gap-1 px-2 py-1 sm:gap-3 sm:px-6 md:max-w-4xl md:py-1.5">
        {federations.map((f) => (
          <li key={f.id} className="min-w-0">
            <a
              href={f.href}
              target="_blank"
              rel="noopener noreferrer"
              title={`${f.name} (opens in a new tab)`}
              className="group flex h-8 items-center justify-center rounded-md border border-transparent bg-white px-1 transition-all hover:border-[#dc2626] hover:bg-[#fff7f7] hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#dc2626] md:h-11"
            >
              {/* Optimised local copies of the official federation logos. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/images/federations/${f.id}-logo.webp`}
                alt={`${f.name} logo`}
                width={f.width}
                height={f.height}
                className="h-[26px] w-auto max-w-full object-contain mix-blend-multiply transition-transform group-hover:scale-105 md:h-9"
              />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
