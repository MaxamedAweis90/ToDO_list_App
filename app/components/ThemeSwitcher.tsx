'use client';
import React, { FC, useEffect, useState } from 'react'

// Tailwind-based switch that mimics the provided styled toggle design.
// Uses `peer` utilities so the checkbox controls the label/knob styles.
const ThemeSwitcher: FC = () => {
  const [theme, setTheme] = useState<'forest' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'dark'
    return (document.documentElement.getAttribute('data-theme') as 'forest' | 'dark') ?? 'dark'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const toggle = () => setTheme((t) => (t === 'forest' ? 'dark' : 'forest'))

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm select-none text-theme-primary">
        {theme === 'forest' ? 'Forest' : 'Dark'}
      </span>

      <div className="flex items-center">
        {/* input must come before label for peer selector to work */}
        <input
          id="theme-toggle"
          type="checkbox"
          className="sr-only peer"
          checked={theme === 'forest'}
          onChange={toggle}
          aria-label="Toggle theme"
        />

        <label
          htmlFor="theme-toggle"
          className={
            'w-12 h-7 rounded-full relative cursor-pointer transition-colors ' +
            'bg-linear-to-r from-pink-300 to-pink-200 peer-checked:from-green-700 peer-checked:to-green-400'
          }
        >
          {/* knob */}
          <span
            className={
              'absolute top-0.5 left-1 w-6 h-6 bg-white rounded-full shadow transform transition ' +
              'peer-checked:translate-x-5'
            }
          />
        </label>
      </div>
    </div>
  )
}

export default ThemeSwitcher
