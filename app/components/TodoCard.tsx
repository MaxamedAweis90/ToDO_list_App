"use client"
import React, { FC } from 'react'
import Button from './buttons/Button'

type Todo = {
  id: string
  title: string
  description?: string
  completed?: boolean
  createdAt?: number
}

type Props = {
  todo: Todo
  onOpen: (todo: Todo) => void
  onEdit?: (todo: Todo) => void
  onDelete: (id: string) => void
  onToggle: (id: string) => void
}

const TodoCard: FC<Props> = ({ todo, onOpen, onDelete, onToggle, onEdit }) => {
  const handleOpen = () => onOpen(todo)
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    onDelete(todo.id)
  }
  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation()
    onToggle(todo.id)
  }

  const formatTime = (ts?: number) => {
    if (!ts) return ''
    try {
      const d = new Date(ts)
      return d.toLocaleString(undefined, { hour: '2-digit', minute: '2-digit', year: 'numeric', month: 'short', day: '2-digit' })
    } catch {
      return ''
    }
  }

  return (
    <div className="card bg-base-100 text-base-content shadow hover:shadow-md transition w-full cursor-pointer" onClick={handleOpen}>
      <div className="card-body p-4 flex flex-row items-center justify-between">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <input
            type="checkbox"
            className="checkbox checkbox-sm"
            checked={!!todo.completed}
            onChange={() => onToggle(todo.id)}
            onClick={(e) => e.stopPropagation()}
          />
          <div className="min-w-0">
            <h4
              className={`font-semibold ${todo.completed ? 'line-through opacity-70' : ''} text-base-content truncate`}
              title={todo.title}
            >
              {todo.title}
            </h4>
            {todo.createdAt && (
              <p className="text-xs text-base-content/60">
                {formatTime(todo.createdAt)}
              </p>
            )}
            {todo.description && (
              <p className="text-sm text-base-content/70 truncate" title={todo.description}>
                {todo.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button color="secondary" size="sm" onClick={(e) => { e.stopPropagation(); onEdit ? onEdit(todo) : handleOpen() }}>Edit</Button>
          <Button color="error" size="sm" onClick={handleDelete}>Delete</Button>
        </div>
      </div>
    </div>
  )
}

export default TodoCard
