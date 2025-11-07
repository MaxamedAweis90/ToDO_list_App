"use client"
import React, { useEffect, useRef, useState } from 'react'
import TodoCard from '../components/TodoCard'
import Modal from '../components/Modal'
import Button from '../components/buttons/Button'

type Todo = {
  id: string
  title: string
  description?: string
  completed?: boolean
  createdAt?: number
}

const STORAGE_KEY = 'todo-list:v1'

export default function ToDoAppClient() {
  const [todos, setTodos] = useState<Todo[]>([])
  const PAGE_SIZE = 4
  const [page, setPage] = useState(1)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const addDescRef = useRef<HTMLTextAreaElement | null>(null)
  const [selected, setSelected] = useState<Todo | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const editDescRef = useRef<HTMLTextAreaElement | null>(null)
  const [editCompleted, setEditCompleted] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed: any[] = JSON.parse(raw)
        // Backfill createdAt for older entries
        const withTime: Todo[] = parsed.map((t) => ({
          ...t,
          createdAt: typeof t.createdAt === 'number' ? t.createdAt : Date.now(),
        }))
        setTodos(withTime)
      }
    } catch (e) {
      // ignore
    }
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch (e) {
      // ignore
    }
  }, [todos, loaded])

  // Clamp page when todos change
  const totalPages = Math.max(1, Math.ceil(todos.length / PAGE_SIZE))
  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [totalPages])

  const start = (page - 1) * PAGE_SIZE
  const visibleTodos = todos.slice(start, start + PAGE_SIZE)

  function addTodo() {
    if (!title.trim()) return
    const t: Todo = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      title: title.trim(),
      description: description.trim(),
      completed: false,
      createdAt: Date.now(),
    }
    setTodos((s) => [t, ...s])
    setTitle('')
    setDescription('')
  }

  function deleteTodo(id: string) {
    setTodos((s) => s.filter((t) => t.id !== id))
    if (selected?.id === id) setSelected(null)
  }

  function toggleComplete(id: string) {
    setTodos((s) => s.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)))
  }

  function openTodoView(todo: Todo) {
    setSelected(todo)
    setIsEditing(false)
  }

  function openTodoEdit(todo: Todo) {
    setSelected(todo)
    setIsEditing(true)
    setEditTitle(todo.title)
    setEditDescription(todo.description || '')
    setEditCompleted(!!todo.completed)
    // ensure textarea grows on open
    setTimeout(() => {
      if (editDescRef.current) {
        editDescRef.current.style.height = 'auto'
        editDescRef.current.style.height = editDescRef.current.scrollHeight + 'px'
      }
    }, 0)
  }

  function saveSelected(updated: Todo) {
    setTodos((s) => s.map((t) => (t.id === updated.id ? updated : t)))
    setSelected(null)
    setIsEditing(false)
  }

  function toggleSelectedComplete() {
    if (!selected) return
    const updated = { ...selected, completed: !selected.completed }
    setTodos((s) => s.map((t) => (t.id === updated.id ? updated : t)))
    setSelected(updated)
  }

  const onAddDescriptionInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget
    el.style.height = 'auto'
    el.style.height = el.scrollHeight + 'px'
  }

  const onEditDescriptionInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget
    el.style.height = 'auto'
    el.style.height = el.scrollHeight + 'px'
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-theme-primary">Tasks</h2>
        <div className="flex items-center gap-2">
          <Button color="error" onClick={() => { setTodos([]); localStorage.removeItem(STORAGE_KEY) }}>Clear All</Button>
          <Button onClick={() => setShowForm((s) => !s)}>{showForm ? 'Close' : 'New Task'}</Button>
        </div>
      </div>

      {showForm && (
        <div className="card bg-base-100 text-base-content p-4 mb-4 border border-base-300">
          <h3 className="text-md font-semibold mb-2 text-theme-primary">Add task</h3>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="input input-bordered w-full mb-2"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onInput={onAddDescriptionInput}
            placeholder="Description (optional)"
            className="textarea textarea-bordered w-full mb-2 resize-none overflow-hidden"
            ref={addDescRef}
          />
          <div className="flex gap-2">
            <Button onClick={addTodo} disabled={!title.trim()}>Add</Button>
            <Button color="ghost" onClick={() => { setTitle(''); setDescription('') }}>Clear</Button>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {todos.length === 0 && (
          <div className="text-muted">No tasks yet — add one above.</div>
        )}

        {visibleTodos.map((t) => (
          <TodoCard
            key={t.id}
            todo={t}
            onOpen={openTodoView}
            onEdit={openTodoEdit}
            onDelete={deleteTodo}
            onToggle={toggleComplete}
          />
        ))}
      </div>

      {/* Pagination */}
      {todos.length > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <div className="text-base-content/70">
            Showing {start + 1}–{Math.min(start + PAGE_SIZE, todos.length)} of {todos.length}
          </div>
          <div className="join">
            <Button
              size="sm"
              color="ghost"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="join-item"
            >
              Prev
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <Button
                key={n}
                size="sm"
                color={n === page ? 'primary' : 'ghost'}
                onClick={() => setPage(n)}
                className="join-item"
              >
                {n}
              </Button>
            ))}
            <Button
              size="sm"
              color="ghost"
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="join-item"
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <Modal
        isOpen={!!selected}
        onClose={() => { setSelected(null); setIsEditing(false) }}
        title={isEditing ? 'Edit Task' : selected?.title}
        size="md"
        actions={
          selected ? (
            isEditing ? (
              <>
                <Button color="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button onClick={() => saveSelected({ ...selected, title: editTitle.trim() || selected.title, description: editDescription.trim(), completed: editCompleted })}>Save</Button>
              </>
            ) : (
              <>
                <Button color="ghost" onClick={() => setSelected(null)}>Close</Button>
                <Button color="info" onClick={() => openTodoEdit(selected)}>Edit</Button>
                <Button color={selected.completed ? 'warning' : 'success'} onClick={toggleSelectedComplete}>
                  {selected.completed ? 'Mark Incomplete' : 'Mark Complete'}
                </Button>
              </>
            )
          ) : null
        }
      >
        {selected && (
          isEditing ? (
            <div className="flex flex-col gap-4">
              <label className="w-full">
                <span className="text-sm text-base-content/70 block mb-1">Title</span>
                <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="input input-bordered w-full" />
              </label>

              <label className="w-full">
                <span className="text-sm text-base-content/70 block mb-1">Description</span>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  onInput={onEditDescriptionInput}
                  className="textarea textarea-bordered w-full resize-none overflow-hidden"
                  ref={editDescRef}
                />
              </label>

              <label className="flex items-center gap-2">
                <input type="checkbox" className="checkbox" checked={editCompleted} onChange={() => setEditCompleted((c) => !c)} />
                <span className="text-sm text-base-content/70">Completed</span>
              </label>
            </div>
          ) : (
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-base-content">{selected.title}</h3>
              {selected.description && (
                <p className="text-base-content/80 whitespace-pre-wrap">{selected.description}</p>
              )}
            </div>
          )
        )}
      </Modal>
    </div>
  )
}
