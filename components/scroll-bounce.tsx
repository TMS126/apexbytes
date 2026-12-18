// components/scroll-bounce.tsx — full file
"use client"

import { motion, MotionConfig } from "framer-motion"
import type { ReactNode } from "react"

interface ScrollBounceProps {
  children: ReactNode
  className?: string
  delay?: number
}

// Material Design 3 "Emphasized Decelerate": one soft settle, no oscillation.
const ANDROID_EMPHASIZED_DECELERATE: [number, number, number, number] = [0.05, 0.7, 0.1, 1.0]

export function ScrollBounce({ children, className, delay = 0 }: ScrollBounceProps) {
  return (
    // reducedMotion="user": when the OS asks for reduced motion, framer skips
    // the y/scale movement and only fades opacity. Content always ends visible.
    <MotionConfig reducedMotion="user">
      <motion.div
        className={className}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        // Positive bottom margin = counts as "in view" 200px before it is on
        // screen, which covers the mobile toolbar gap near the fold.
        viewport={{ once: true, amount: 0, margin: "0px 0px 200px 0px" }}
        transition={{
          duration: 0.5,
          ease: ANDROID_EMPHASIZED_DECELERATE,
          delay,
        }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  )
}
