"use client"
import React, { FC } from 'react'

type Size = 'sm' | 'md' | 'lg'

type ModalProps = {
  isOpen: boolean
  title?: string
  subtitle?: string
  onClose: () => void
  children?: React.ReactNode
  /** Optional action buttons/controls rendered in the footer */
  actions?: React.ReactNode
  /** Control modal max width */
  size?: Size
}

const sizeClassMap: Record<Size, string> = {
  sm: 'max-w-md',
  md: 'max-w-2xl',
  lg: 'max-w-4xl',
}

const Modal: FC<ModalProps> = ({ isOpen, title, subtitle, onClose, children, actions, size = 'md' }) => {
  const modalRef = React.useRef<HTMLDivElement | null>(null)
  const prevFocusRef = React.useRef<HTMLElement | null>(null)
  const prevOverflowRef = React.useRef<string | null>(null)
  const [mounted, setMounted] = React.useState(false)
  const [exiting, setExiting] = React.useState(false)

  const titleId = React.useId()
  const subtitleId = React.useId()

  const requestClose = React.useCallback(() => {
    setExiting(true)
    setMounted(false)
    // allow exit animation to play
    const timeout = setTimeout(() => {
      onClose()
      clearTimeout(timeout)
    }, 180)
  }, [onClose])

  React.useEffect(() => {
    if (!isOpen) return
    setMounted(true)
    setExiting(false)
    prevFocusRef.current = document.activeElement as HTMLElement | null

    // lock scroll on <html>
    prevOverflowRef.current = document.documentElement.style.overflow || null
    document.documentElement.style.overflow = 'hidden'

    // focus first focusable element in modal after a tick
    const timer = setTimeout(() => {
      const node = modalRef.current
      if (!node) return
      const focusable = node.querySelector<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      if (focusable) focusable.focus()
    }, 10)

    function onKey(e: KeyboardEvent) {
      if (!modalRef.current) return

      if (e.key === 'Escape') {
        e.preventDefault()
        requestClose()
        return
      }

      if (e.key === 'Tab') {
        const focusables = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ).filter(el => !el.hasAttribute('disabled') && el.tabIndex !== -1 && el.offsetParent !== null)
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        const active = document.activeElement as HTMLElement | null
        if (e.shiftKey) {
          if (active === first || !modalRef.current.contains(active)) {
            e.preventDefault()
            last.focus()
          }
        } else {
          if (active === last) {
            e.preventDefault()
            first.focus()
          }
        }
      }
    }

    function onFocusIn(e: FocusEvent) {
      if (!modalRef.current) return
      if (modalRef.current.contains(e.target as Node)) return
      // redirect focus back to modal
      const focusable = modalRef.current.querySelector<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
      if (focusable) focusable.focus()
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('focusin', onFocusIn)

    return () => {
      clearTimeout(timer)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', onFocusIn)
      setMounted(false)
      setExiting(false)
      // restore scroll lock
      if (prevOverflowRef.current !== null) {
        document.documentElement.style.overflow = prevOverflowRef.current
      } else {
        document.documentElement.style.removeProperty('overflow')
      }
      const prev = prevFocusRef.current
      if (prev) prev.focus()
    }
  }, [isOpen, requestClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* overlay */}
      <div
        className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-150 ${exiting || !mounted ? 'opacity-0' : 'opacity-100'}`}
        onClick={requestClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? `modal-title-${titleId}` : undefined}
        aria-describedby={subtitle ? `modal-sub-${subtitleId}` : undefined}
        ref={modalRef}
        className={`relative bg-base-100/95 text-base-content border border-base-300/60 rounded-xl shadow-2xl w-full ${sizeClassMap[size]} mx-4 overflow-hidden transform transition-all duration-200 ${exiting || !mounted ? 'opacity-0 scale-95' : 'opacity-100 scale-100'} max-h-[85vh] flex flex-col`}
      >
        {/* close */}
        <button
          type="button"
          onClick={requestClose}
          className="btn btn-sm btn-ghost btn-circle absolute right-4 top-4 z-10"
          aria-label="Close modal"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>

        {/* header */}
        {title && (
          <header className="pt-6 px-6 pb-2 text-center">
            <h3 id={`modal-title-${titleId}`} className="font-bold text-xl text-theme-primary">{title}</h3>
            {subtitle && <p id={`modal-sub-${subtitleId}`} className="text-sm text-muted">{subtitle}</p>}
          </header>
        )}

        {/* body: center content and constrain width so form elements don't hug the left edge */}
        <div className="px-6 py-4 flex-1 overflow-auto">
          <div className="max-w-[720px] mx-auto">{children}</div>
        </div>

        {/* actions */}
        {actions ? (
          <footer className="border-t border-base-300/60 px-6 py-4 flex justify-end gap-3 bg-base-100/95">{actions}</footer>
        ) : null}
      </div>
    </div>
  )
}

export default Modal
