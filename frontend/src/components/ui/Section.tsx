import type { ReactNode } from 'react'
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
    <section id={id} className={className}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  )
}