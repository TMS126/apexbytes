export const SITE_QR = {
  src: "/qr1.png",
  platform: "contact card",
  reason: "save our contact details",
  detail: "Add ApexBytesHub to your phone",
} as const

export const FOOTER_QR_OPTIONS = [
  SITE_QR,
  {
    src: "/qr2.png",
    platform: "Google reviews",
    reason: "leave us a Google review",
    detail: "Share your experience on Google",
  },
  {
    src: "/qr3.png",
    platform: "Google Maps",
    reason: "find us on Google Maps",
    detail: "Open our location in Bothaville",
  },
  {
    src: "/qr4.png",
    platform: "website",
    reason: "visit our website",
    detail: "Explore ApexBytesHub online",
  },
  {
    src: "/qr5.png",
    platform: "Instagram",
    reason: "follow us on Instagram",
    detail: "See our latest posts",
  },
  {
    src: "/qr6.png",
    platform: "Facebook",
    reason: "follow us on Facebook",
    detail: "Connect with ApexBytesHub on Facebook",
  },
  {
    src: "/qr7.png",
    platform: "email",
    reason: "email us",
    detail: "Write to apexbytesza@gmail.com",
  },
  {
    src: "/qr8.png",
    platform: "WhatsApp",
    reason: "message us on WhatsApp",
    detail: "Start a WhatsApp chat with ApexBytesHub",
  },
  {
    src: "/qr9.png",
    platform: "phone",
    reason: "call us",
    detail: "Call ApexBytesHub at 078 497 8755",
  },
] as const
