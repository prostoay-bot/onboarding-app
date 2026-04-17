'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  readStatuses,
  readTasksContent,
  TASKS_STATUS_KEY,
  writeJson,
} from '../lib/content'

export default function TasksPage() {
  const [tasks, setTasks] = useState<string[]>([])
  const [completed, setCompleted] = useState<boolean[]>([])

  useEffect(() => {
    const syncTasks = () => {
      const nextTasks = readTasksContent()
      setTasks(nextTasks)
      setCompleted(readStatuses(TASKS_STATUS_KEY, nextTasks.length))
    }

    syncTasks()
    window.addEventListener('focus', syncTasks)
    window.addEventListener('storage', syncTasks)

    return () => {
      window.removeEventListener('focus', syncTasks)
      window.removeEventListener('storage', syncTasks)
    }
  }, [])

  useEffect(() => {
    if (tasks.length === 0) {
      return
    }

    writeJson(TASKS_STATUS_KEY, completed)
  }, [completed, tasks.length])

  const doneCount = useMemo(
    () => completed.filter(Boolean).length,
    [completed],
  )
  const progress = tasks.length > 0 ? (doneCount / tasks.length) * 100 : 0

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-6">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#2D6AFF]">
            По шагам. Без паники.
          </p>
          <h1 className="text-4xl font-black text-black md:text-5xl">
            ТВОЙ ПЛАН НА СЕГОДНЯ
          </h1>
          <p className="mt-3 text-base text-gray-600 md:text-lg">
            Закрывай пункты один за другим. Прогресс сохраняется.
          </p>
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between text-sm font-bold text-gray-600">
              <span>Готово</span>
              <span>
                {doneCount} из {tasks.length}
              </span>
            </div>
            <div className="h-4 overflow-hidden rounded-full bg-blue-100">
              <div
                className="h-full rounded-full bg-[#2D6AFF] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </section>

        <section className="grid gap-4">
          {tasks.map((task, index) => {
            const isDone = completed[index]

            return (
              <label
                key={task}
                className="flex cursor-pointer items-start gap-4 rounded-3xl bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <input
                  type="checkbox"
                  checked={isDone}
                  onChange={() =>
                    setCompleted((prev) =>
                      prev.map((item, itemIndex) =>
                        itemIndex === index ? !item : item,
                      ),
                    )
                  }
                  className="mt-1 h-7 w-7 shrink-0 rounded-md border-gray-300 accent-[#2D6AFF]"
                />
                <div className="flex-1">
                  <p
                    className={`text-xl font-bold text-black transition ${
                      isDone ? 'text-gray-400 line-through' : ''
                    }`}
                  >
                    {task}
                  </p>
                  {task.includes('Telegram/Slack/Teams') ||
                  task.includes('рабочие чаты') ? (
                    <p className="mt-2 text-sm text-gray-500">
                      Попросить коллегу добавить тебя в Telegram/Slack/Teams.
                    </p>
                  ) : null}
                  {task.includes('инструктаж') ? (
                    <p className="mt-2 text-sm text-gray-500">
                      Обязательный шаг для безопасного старта и соблюдения требований.
                    </p>
                  ) : null}
                </div>
              </label>
            )
          })}
        </section>
      </div>
    </main>
  )
}
