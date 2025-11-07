"use client"
import React from 'react'

type DaisyColor =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'ghost'
  | 'info'
  | 'success'
  | 'warning'
  | 'error'

type Size = 'xs' | 'sm' | 'md' | 'lg'

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  color?: DaisyColor
  size?: Size
  className?: string
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ color = 'primary', size = 'md', className = '', children, ...props }, ref) => {
    const classes = ['btn', `btn-${color}`, `btn-${size}`, className].filter(Boolean).join(' ')

    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'

export default Button
