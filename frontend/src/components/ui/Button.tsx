import type { ComponentPropsWithoutRef } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

type ButtonVariant = 'primary' | 'secondary' | 'outlineInverse'
type ButtonSize = 'md' | 'sm'

interface ButtonOwnProps {
  variant?: ButtonVariant
  size?: ButtonSize
}

type ButtonAsLink = ButtonOwnProps & ComponentPropsWithoutRef<'a'> & { href: string }
type ButtonAsButton = ButtonOwnProps & ComponentPropsWithoutRef<'button'> & { href?: undefined }

export type ButtonProps = ButtonAsLink | ButtonAsButton

const BASE =
  'inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-plug-200'

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-plug-600 text-white shadow-button hover:bg-plug-700 active:bg-plug-800',
  secondary: 'border border-border-strong bg-white text-ink hover:bg-surface',
  outlineInverse: 'border border-white/30 text-white hover:bg-white/10',
}

const SIZES: Record<ButtonSize, string> = {
  md: 'h-[52px] px-[26px] text-[15px]',
  sm: 'h-[42px] px-5 text-sm',
}

/** Renders a Router Link for app routes, <a> for hashes/external URLs, or <button>. */
export function Button({ variant = 'primary', size = 'md', className, ...props }: ButtonProps) {
  const classes = cn(BASE, SIZES[size], VARIANTS[variant], className)

  if (props.href !== undefined) {
    const { href, ...rest } = props
    if (href.startsWith('/') && !href.startsWith('//')) {
      return <Link to={href} className={classes} {...rest} />
    }
    return <a href={href} className={classes} {...rest} />
  }

  return <button type="button" className={classes} {...props} />
}
