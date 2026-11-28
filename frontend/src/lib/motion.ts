import type { Transition } from 'motion/react'

export const motionEase = [0.22, 1, 0.36, 1] as const

export const defaultMotionTransition: Transition = {
  duration: 0.28,
  ease: motionEase,
}

export const sectionFadeVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, delay: 0.15, ease: motionEase },
  },
}
