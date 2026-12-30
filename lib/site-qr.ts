export const SITE_QR = {
  src: "/qr1.png",
  href: "/contact",
  platform: "contact card",
  reason: "save our contact details",
  detail: "Add ApexBytesHub to your phone",
} as const

export const FOOTER_QR_OPTIONS = [
  SITE_QR,
  {
    src: "/qr2.png",
    href: "https://g.page/r/CVVs3_phvYjJEAE/review",
    platform: "Google reviews",
    reason: "leave us a Google review",
    detail: "Share your experience on Google",
  },
  {
    src: "/qr3.png",
    href: "https://maps.app.goo.gl/v25Le9SfmCBfTh616",
    platform: "Google Maps",
    reason: "find us on Google Maps",
    detail: "Open our location in Bothaville",
  },
  {
    src: "/qr4.png",
    href: "https://www.apexbytes.co.za",
    platform: "website",
    reason: "visit our website",
    detail: "Explore ApexBytesHub online",
  },
  {
    src: "/qr5.png",
    href: "https://instagram.com/apexbytesza",
    platform: "Instagram",
    reason: "follow us on Instagram",
    detail: "See our latest posts",
  },
  {
    src: "/qr6.png",
    href: "https://facebook.com/ApexbytesHub",
    platform: "Facebook",
    reason: "follow us on Facebook",
    detail: "Connect with ApexBytesHub on Facebook",
  },
  {
    src: "/qr7.png",
    href: "mailto:apexbytesza@gmail.com",
    platform: "email",
    reason: "email us",
    detail: "Write to apexbytesza@gmail.com",
  },
  {
    src: "/qr8.png",
    href: "https://wa.me/27753338260",
    platform: "WhatsApp",
    reason: "message us on WhatsApp",
    detail: "Start a WhatsApp chat with ApexBytesHub",
  },
  {
    src: "/qr9.png",
    href: "tel:+27784978755",
    platform: "phone",
    reason: "call us",
    detail: "Call ApexBytesHub at 078 497 8755",
  },
] as const
