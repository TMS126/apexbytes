'use client'

import * as React from 'react'

import { cn } from '@/lib/utils'

type TooltipContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
}

const TooltipContext = React.createContext<TooltipContextValue | null>(null)

type TooltipProviderProps = React.HTMLAttributes<HTMLSpanElement> & {
  delayDuration?: number
}

function TooltipProvider({ className, children, ...props }: TooltipProviderProps) {
  return (
    <span data-slot="tooltip-provider" className={cn('contents', className)} {...props}>
      {children}
    </span>
  )
}

type TooltipProps = React.HTMLAttributes<HTMLSpanElement>

function Tooltip({ className, children, ...props }: TooltipProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <TooltipContext.Provider value={{ open, setOpen }}>
      <span data-slot="tooltip" className={cn('relative inline-flex', className)} {...props}>
        {children}
      </span>
    </TooltipContext.Provider>
  )
}

type TooltipTriggerProps = React.HTMLAttributes<HTMLElement> & {
  asChild?: boolean
}

function TooltipTrigger({ asChild = false, children, onMouseEnter, onMouseLeave, onFocus, onBlur, ...props }: TooltipTriggerProps) {
  const context = React.useContext(TooltipContext)
  const triggerProps = {
    ...props,
    onMouseEnter: (event: React.MouseEvent<HTMLElement>) => {
      onMouseEnter?.(event)
      context?.setOpen(true)
    },
    onMouseLeave: (event: React.MouseEvent<HTMLElement>) => {
      onMouseLeave?.(event)
      context?.setOpen(false)
    },
    onFocus: (event: React.FocusEvent<HTMLElement>) => {
      onFocus?.(event)
      context?.setOpen(true)
    },
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      onBlur?.(event)
      context?.setOpen(false)
    },
  }

  if (asChild) {
    const child = React.Children.only(children) as React.ReactElement
    return React.cloneElement(child, triggerProps)
  }

  return <button type="button" data-slot="tooltip-trigger" {...triggerProps}>{children}</button>
}

type TooltipContentProps = React.HTMLAttributes<HTMLSpanElement> & {
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  sideOffset?: number
}

function TooltipContent({ className, children, side = 'top', align = 'center', sideOffset = 8, hidden, style, ...props }: TooltipContentProps) {
  const context = React.useContext(TooltipContext)
  const positionClass = {
    top: 'bottom-full mb-2',
    right: 'left-full ml-2',
    bottom: 'top-full mt-2',
    left: 'right-full mr-2',
  }[side]
  const alignClass = {
    start: side === 'left' || side === 'right' ? 'top-0' : 'left-0',
    center: side === 'left' || side === 'right' ? 'top-1/2 -translate-y-1/2' : 'left-1/2 -translate-x-1/2',
    end: side === 'left' || side === 'right' ? 'bottom-0' : 'right-0',
  }[align]

  return (
    <span
      data-slot="tooltip-content"
      role="tooltip"
      hidden={hidden || !context?.open}
      className={cn(
        'abh-tooltip abh-tooltip-surface pointer-events-none absolute z-50 w-max max-w-xs px-3.5 py-2 text-balance',
        positionClass,
        alignClass,
        className,
      )}
      style={{ ...style, ...(side === 'top' || side === 'bottom' ? { marginLeft: sideOffset ? undefined : 0 } : {}) }}
      {...props}
    >
      {children}
    </span>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
