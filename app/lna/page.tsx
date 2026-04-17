'use client'

import { useEffect, useState } from 'react'
import {
  DOCUMENTS_STATUS_KEY,
  LNA_STATUS_KEY,
  readDocumentsContent,
  readLnaContent,
  readSettings,
  readStatuses,
  writeJson,
} from '../lib/content'

export default function LnaPage() {
  const [lnaDocuments, setLnaDocuments] = useState(readLnaContent())
  const [statuses, setStatuses] = useState<boolean[]>([])

  useEffect(() => {
    const syncLna = () => {
      const nextLna = readLnaContent()
      setLnaDocuments(nextLna)
      setStatuses(readStatuses(LNA_STATUS_KEY, nextLna.length))
    }

    syncLna()
    window.addEventListener('focus', syncLna)
    window.addEventListener('storage', syncLna)

    return () => {
      window.removeEventListener('focus', syncLna)
      window.removeEventListener('storage', syncLna)
    }
  }, [])

  useEffect(() => {
    if (lnaDocuments.length === 0) {
      return
    }

    writeJson(LNA_STATUS_KEY, statuses)
  }, [lnaDocuments.length, statuses])

  const downloadReport = () => {
    const settings = readSettings()
    const documents = readDocumentsContent()
    const documentStatuses = readStatuses(DOCUMENTS_STATUS_KEY, documents.length)

    const report = {
      employee: settings.employeeName,
      company: settings.companyName,
      exportedAt: new Date().toISOString(),
      documents: documents.map((document, index) => ({
        title: document.title,
        status: documentStatuses[index] ? '✅ Готово' : 'В ожидании',
      })),
      lna: lnaDocuments.map((document, index) => ({
        title: document.title,
        deadline: document.deadline,
        status: statuses[index] ? '✅ Ознакомлен(а)' : 'В ожидании',
      })),
    }

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json',
    })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'hr-onboarding-report.json'
    link.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-6">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#2D6AFF]">
            Юридически важно
          </p>
          <h1 className="text-4xl font-black text-black md:text-5xl">
            ЛОКАЛЬНЫЕ НОРМАТИВНЫЕ АКТЫ
          </h1>
          <p className="mt-3 text-base text-gray-600 md:text-lg">
            Эти документы нужно пройти отдельно и вовремя зафиксировать.
          </p>
          <button
            type="button"
            onClick={downloadReport}
            className="mt-5 rounded-2xl bg-[#2D6AFF] px-6 py-3 text-lg font-bold text-white transition hover:bg-[#1E4FD8]"
          >
            Скачать отчёт для HR
          </button>
        </section>

        <section className="grid gap-4">
          {lnaDocuments.map((document, index) => {
            const isDone = statuses[index]

            return (
              <article
                key={document.title}
                className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <h2 className="text-2xl font-bold text-black">
                    {document.title}
                  </h2>
                  <p className="mt-1 text-gray-500">Срок: {document.deadline}</p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setStatuses((prev) =>
                      prev.map((item, itemIndex) =>
                        itemIndex === index ? !item : item,
                      ),
                    )
                  }
                  className={`rounded-2xl px-6 py-3 text-lg font-bold transition ${
                    isDone
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-[#2D6AFF] text-white hover:bg-[#1E4FD8]'
                  }`}
                >
                  {isDone ? document.done : document.action}
                </button>
              </article>
            )
          })}
        </section>
      </div>
    </main>
  )
}
