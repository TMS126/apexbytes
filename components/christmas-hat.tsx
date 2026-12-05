type ChristmasHatProps = {
  className?: string
}

/**
 * A small Santa hat that sits over the top-right corner of the logo mark.
 * Visibility is controlled by `html[data-christmas="true"]`, set once in the
 * root layout from the seasonal date window. The markup stays hidden outside
 * the window, so there is no layout shift and no client-side date flicker.
 */
export function ChristmasHat({ className }: ChristmasHatProps) {
  return (
    <span
      aria-hidden="true"
      className={`abh-christmas-hat pointer-events-none absolute -right-[16%] -top-[16%] z-20 w-[66%] -rotate-12 drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)] ${className ?? ""}`}
    >
      <svg viewBox="0 0 64 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-auto w-full">
        {/* Red cone, leaning to the right */}
        <path d="M12 33C18 25 27 13 38 5c2.4-1.6 5-1 5.8 1.8C46 14 50 24 54 32L12 33Z" fill="#C81E1E" />
        {/* Soft highlight down the right side */}
        <path d="M38 5c2.4-1.6 5-1 5.8 1.8C45 11 47 18 50 25c-5-2-11-4-17-4 1.6-6 3.3-11 5-16Z" fill="#E53E3E" fillOpacity=".55" />
        {/* Fold line */}
        <path d="M14 32c5-7 12-15 21-21" stroke="#FCA5A5" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />
        {/* White fur brim */}
        <rect x="7" y="30" width="50" height="10" rx="5" fill="#fff" stroke="#E5E7EB" />
        <path d="M13 35h38" stroke="#F3F4F6" strokeWidth="1.2" strokeLinecap="round" />
        {/* Pom-pom */}
        <circle cx="38" cy="5" r="6" fill="#fff" stroke="#E5E7EB" />
        <circle cx="36.2" cy="3.2" r="1.8" fill="#F9FAFB" />
      </svg>
    </span>
  )
}
