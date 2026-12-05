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
      className={`abh-christmas-hat pointer-events-none absolute -right-[16%] -top-[27%] z-20 w-[68%] rotate-[12deg] drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)] ${className ?? ""}`}
    >
      <svg viewBox="0 0 96 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-auto w-full">
        {/* Red cone, rising from the brim */}
        <path d="M14 50C20 32 34 14 45 8c4-2.2 8.4-.4 9.2 4 1.6 8 4.8 15.4 8.8 21.6l4 6.4-53 10Z" fill="#D62828" />
        {/* Soft highlight down the front face */}
        <path d="M45 8c4-2.2 8.4-.4 9.2 4 1.2 6 3.4 11.6 6.4 16.6-5.6-2.8-11.8-4.6-18-4.8.6-5.6 1.4-10.6 2.4-15.8Z" fill="#EF4444" fillOpacity=".55" />
        {/* Fold shadow where the tip bends over */}
        <path d="M54.2 12c1.6 8 4.8 15.4 8.8 21.6" stroke="#9B1C1C" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
        {/* White fur brim */}
        <rect x="6" y="46" width="72" height="16" rx="8" fill="#fff" stroke="#E5E7EB" strokeWidth="1.2" />
        <path d="M15 54h52" stroke="#F3F4F6" strokeWidth="1.6" strokeLinecap="round" />
        {/* Tip curling down in front of the brim's right end */}
        <path d="M70 34c4.4 6.4 8 13 10 18.4 1.6 4.4-1.4 8.4-5.8 8.4-4 0-6.2-3.6-5.4-7.6.9-4.8-.2-10.4-1.8-15.2l3-4Z" fill="#D62828" />
        <path d="M73 39c2.8 4.4 5.2 9 6.8 13" stroke="#FCA5A5" strokeOpacity=".45" strokeWidth="1.6" strokeLinecap="round" />
        {/* Pom-pom hanging past the lower-right corner of the brim */}
        <circle cx="85.5" cy="65" r="10.5" fill="#fff" stroke="#E5E7EB" strokeWidth="1.2" />
        <circle cx="82.2" cy="61.8" r="3" fill="#F9FAFB" />
      </svg>
    </span>
  )
}
