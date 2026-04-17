'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import {
  readDocumentsContent,
  readLnaContent,
  readSettings,
  readStatuses,
  readTasksContent,
  DOCUMENTS_STATUS_KEY,
  LNA_STATUS_KEY,
  TASKS_STATUS_KEY,
} from './lib/content'

function readProgress() {
  const tasks = readTasksContent()
  const documents = readDocumentsContent()
  const lna = readLnaContent()
  const settings = readSettings()

  return {
    settings,
    tasksCount: tasks.length,
    documentsCount: documents.length,
    lnaCount: lna.length,
    completedTasks: readStatuses(TASKS_STATUS_KEY, tasks.length).filter(Boolean)
      .length,
    completedDocuments: readStatuses(
      DOCUMENTS_STATUS_KEY,
      documents.length,
    ).filter(Boolean).length,
    completedLna: readStatuses(LNA_STATUS_KEY, lna.length).filter(Boolean)
      .length,
    hrDeadlines: lna.map((item) => `${item.title}: ${item.deadline}`),
  }
}

export default function Home() {
  const router = useRouter()
  const [employeeName, setEmployeeName] = useState('Анна')
  const [companyName, setCompanyName] = useState('Rocket Corp')
  const [teamSize, setTeamSize] = useState(42)
  const [completedTasks, setCompletedTasks] = useState(0)
  const [completedDocuments, setCompletedDocuments] = useState(0)
  const [completedLna, setCompletedLna] = useState(0)
  const [tasksCount, setTasksCount] = useState(0)
  const [documentsCount, setDocumentsCount] = useState(0)
  const [lnaCount, setLnaCount] = useState(0)
  const [hrDeadlines, setHrDeadlines] = useState<string[]>([])
  const [copied, setCopied] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const isAdmin = true

  useEffect(() => {
    const quizCompleted = window.localStorage.getItem('quizCompleted')

    if (quizCompleted !== 'true') {
      router.replace('/quiz')
      return
    }

    const syncProgress = () => {
      const progress = readProgress()
      setEmployeeName(progress.settings.employeeName)
      setCompanyName(progress.settings.companyName)
      setTeamSize(progress.settings.teamSize)
      setCompletedTasks(progress.completedTasks)
      setCompletedDocuments(progress.completedDocuments)
      setCompletedLna(progress.completedLna)
      setTasksCount(progress.tasksCount)
      setDocumentsCount(progress.documentsCount)
      setLnaCount(progress.lnaCount)
      setHrDeadlines(progress.hrDeadlines)
    }

    syncProgress()
    window.addEventListener('focus', syncProgress)
    window.addEventListener('storage', syncProgress)
    setIsReady(true)

    return () => {
      window.removeEventListener('focus', syncProgress)
      window.removeEventListener('storage', syncProgress)
    }
  }, [router])

  const totalCompleted = completedTasks + completedDocuments
  const totalItems = tasksCount + documentsCount
  const progress = useMemo(
    () => Math.round((totalCompleted / totalItems) * 100),
    [totalCompleted],
  )

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/`

    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  if (!isReady) {
    return null
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#2D6AFF]">
            Онбординг без хаоса
          </p>
          <h1 className="mb-4 text-4xl font-black text-black md:text-6xl">
            ПРИВЕТ, {employeeName.toUpperCase()}! 👋
          </h1>
          <p className="text-xl text-gray-600">
            {companyName}, команда {teamSize} человек. Тут страшно? Бывает. Сейчас всё покажем.
          </p>

          <div className="mt-8 rounded-3xl bg-slate-50 p-5">
            <div className="mb-2 flex items-center justify-between text-sm font-bold text-gray-600">
              <span>Общий прогресс</span>
              <span>
                {totalCompleted} из {totalItems}
              </span>
            </div>
            <div className="h-4 overflow-hidden rounded-full bg-blue-100">
              <div
                className="h-full rounded-full bg-[#2D6AFF] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-4 grid gap-3 text-left md:grid-cols-3">
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-sm font-bold uppercase tracking-wide text-[#2D6AFF]">
                  Задачи
                </p>
                <p className="mt-2 text-2xl font-black text-black">
                  {completedTasks}/{tasksCount}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-sm font-bold uppercase tracking-wide text-[#2D6AFF]">
                  Документы
                </p>
                <p className="mt-2 text-2xl font-black text-black">
                  {completedDocuments}/{documentsCount}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-4 shadow-sm">
                <p className="text-sm font-bold uppercase tracking-wide text-[#2D6AFF]">
                  ЛНА
                </p>
                <p className="mt-2 text-2xl font-black text-black">
                  {completedLna}/{lnaCount}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 md:flex-row">
            <Link
              href="/tasks"
              className="rounded-2xl bg-[#2D6AFF] px-8 py-4 text-center text-xl font-bold text-white transition hover:bg-[#1E4FD8]"
            >
              ПОГНАЛИ! 🚀
            </Link>
            <button
              type="button"
              onClick={handleShare}
              className="rounded-2xl bg-blue-50 px-8 py-4 text-xl font-bold text-[#2D6AFF] transition hover:bg-blue-100"
            >
              {copied ? 'Ссылка скопирована ✅' : 'Поделиться результатом с HR'}
            </button>
          </div>
        </section>

        {isAdmin ? (
          <section className="rounded-3xl bg-white p-6 shadow-sm">
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#2D6AFF]">
              Только для админа
            </p>
            <h2 className="text-3xl font-black text-black md:text-4xl">
              ВАЖНО ДЛЯ HR
            </h2>
            <p className="mt-3 text-base text-gray-600 md:text-lg">
              Обязательные ЛНА должны быть выданы и зафиксированы вовремя.
            </p>
            <div className="mt-5 grid gap-3">
              {hrDeadlines.map((item) => (
                <div
                  key={item}
                  className="rounded-2xl bg-slate-50 p-4 text-lg font-bold text-black"
                >
                  {item}
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-2xl bg-amber-50 p-4 text-amber-900">
              <p className="text-lg font-black">Внимание: нарушение сроков опасно.</p>
              <p className="mt-2 text-base">
                Если не ознакомить сотрудника с обязательными ЛНА и документами по охране труда, возможны претензии инспекции и штрафы.
              </p>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  )
}
