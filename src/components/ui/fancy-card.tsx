import {
  createElement,
  useRef,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { useMotionTemplate, useMotionValue, useMotionValueEvent } from 'motion/react'
import { cn } from '../../lib/cn'

type FancyCardTag = 'div' | 'article' | 'section' | 'button' | 'a'

export type FancyCardProps<T extends FancyCardTag = 'div'> = {
  /** Element to render. Defaults to `div`. */
  as?: T
  /** Lifts on hover. Defaults to true for buttons and links, false otherwise. */
  interactive?: boolean
  /** Slow ambient light sweep around the border, for a highlighted card. */
  shimmer?: boolean
  /** Spotlight radius in pixels. */
  spotlightSize?: number
  className?: string
  children?: ReactNode
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'className' | 'children'>

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)'

function subscribeFinePointer(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {}
  const query = window.matchMedia(FINE_POINTER_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function hasFinePointer() {
  return typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(FINE_POINTER_QUERY).matches
}

/** True on mouse/trackpad devices; false on touch, so the cursor effects never run there. */
function useFinePointer() {
  return useSyncExternalStore(subscribeFinePointer, hasFinePointer, () => false)
}

/**
 * Layered card surface with a cursor-tracking spotlight and a border that lights up
 * near the cursor. Existing layout classes are passed through `className`, so a card
 * keeps its own grid/flex layout; the effect layers are absolutely positioned and
 * sit outside the layout flow.
 */
export function FancyCard<T extends FancyCardTag = 'div'>({
  as,
  interactive,
  shimmer = false,
  spotlightSize = 400,
  className,
  children,
  onPointerMove,
  ...rest
}: FancyCardProps<T>) {
  const tag = as ?? 'div'
  const finePointer = useFinePointer()
  const x = useMotionValue(-spotlightSize)
  const y = useMotionValue(-spotlightSize)
  const spotlight = useMotionTemplate`radial-gradient(${spotlightSize}px circle at ${x}px ${y}px, var(--fc-spotlight), transparent 70%)`
  const borderGlow = useMotionTemplate`radial-gradient(${spotlightSize * 0.6}px circle at ${x}px ${y}px, var(--fc-border-glow), transparent 70%)`
  const lifts = interactive ?? (tag === 'button' || tag === 'a')
  const spotlightRef = useRef<HTMLSpanElement>(null)
  const borderRef = useRef<HTMLSpanElement>(null)

  // Write gradient updates straight to the layers: no React re-render per pointer move,
  // and no animation runtime in the bundle.
  useMotionValueEvent(spotlight, 'change', (value) => spotlightRef.current?.style.setProperty('background', value))
  useMotionValueEvent(borderGlow, 'change', (value) => borderRef.current?.style.setProperty('background', value))

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (finePointer) {
      const rect = event.currentTarget.getBoundingClientRect()
      x.set(event.clientX - rect.left)
      y.set(event.clientY - rect.top)
    }
    ;(onPointerMove as ((event: PointerEvent<HTMLElement>) => void) | undefined)?.(event)
  }

  return createElement(
    tag,
    {
      ...rest,
      className: cn('fancy-card', lifts && 'fancy-card--interactive', shimmer && 'fancy-card--shimmer', className),
      onPointerMove: handlePointerMove,
    },
    children,
    finePointer && <span aria-hidden="true" className="fancy-card__spotlight" key="fc-spotlight" ref={spotlightRef} style={{ background: spotlight.get() }} />,
    finePointer && <span aria-hidden="true" className="fancy-card__border" key="fc-border" ref={borderRef} style={{ background: borderGlow.get() }} />,
  )
}

type SlotProps = ComponentPropsWithoutRef<'div'>

export function FancyCardHeader({ className, ...props }: SlotProps) {
  return <div className={cn('fancy-card__header', className)} {...props} />
}

export function FancyCardTitle({ className, ...props }: ComponentPropsWithoutRef<'h3'>) {
  return <h3 className={cn('fancy-card__title', className)} {...props} />
}

export function FancyCardDescription({ className, ...props }: ComponentPropsWithoutRef<'p'>) {
  return <p className={cn('fancy-card__description', className)} {...props} />
}

export function FancyCardContent({ className, ...props }: SlotProps) {
  return <div className={cn('fancy-card__content', className)} {...props} />
}

export function FancyCardFooter({ className, ...props }: SlotProps) {
  return <div className={cn('fancy-card__footer', className)} {...props} />
}

export function FancyCardBadge({ className, ...props }: ComponentPropsWithoutRef<'span'>) {
  return <span className={cn('fancy-card__badge', className)} {...props} />
}

/** Frosted square icon container with a 1px inner border. */
export function FancyCardIcon({ className, ...props }: ComponentPropsWithoutRef<'span'>) {
  return <span className={cn('fancy-icon', className)} {...props} />
}
