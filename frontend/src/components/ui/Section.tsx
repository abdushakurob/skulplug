import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { cn } from '@/lib/cn'
import { sectionFadeVariants } from '@/lib/motion'
import { Container } from './Container'

interface SectionProps {
  id?: string
  className?: string
  containerClassName?: string
  children: ReactNode
}

/** Full-width band (background) with a centered Container inside. */
export function Section({ id, className, containerClassName, children }: SectionProps) {
  return (
    <motion.section
      id={id}
      className={cn('scroll-mt-24', className)}
      variants={sectionFadeVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
    >
      <Container className={containerClassName}>{children}</Container>
    </motion.section>
  )
}