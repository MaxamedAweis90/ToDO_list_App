import React from 'react'
import ThemeSwitcher from '../components/ThemeSwitcher'
import ToDoAppClient from './ToDoAppClient'

function ToDoApp() {
  return (
    <>
    <div className="flex justify-center items-center flex-col min-h-screen w-full gap-6 px-4 py-10">
      {/* Header bar */}
      <div className="w-full max-w-3xl flex items-center justify-between gap-4 rounded-2xl border border-primary bg-primary px-5 py-3 shadow-sm text-primary-content">
        <h1 className="text-lg md:text-xl font-bold">
          Welcome to <span className="font-extrabold">@engaweis</span> To‑Do list app
        </h1>
        <ThemeSwitcher />
      </div>

      {/* App container (primary background as requested) */}
      <div className="w-full max-w-3xl rounded-2xl border border-primary bg-primary px-5 py-4 shadow-sm text-primary-content">
        <ToDoAppClient />
      </div>
      <button>
        <a href="/" className="text-sm text-theme-primary underline">Back to Home</a>
      </button>
    </div>
    </>
  )
}

export default ToDoApp