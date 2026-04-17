'use client'

import { useEffect, useState } from 'react'
import {
  DOCUMENTS_STATUS_KEY,
  getDocumentDoneLabel,
  readDocumentsContent,
  readStatuses,
  writeJson,
} from '../lib/content'

export default function DocumentsPage() {
  const [documents, setDocuments] = useState(readDocumentsContent())
  const [statuses, setStatuses] = useState<boolean[]>([])

  useEffect(() => {
    const syncDocuments = () => {
      const nextDocuments = readDocumentsContent()
      setDocuments(nextDocuments)
      setStatuses(readStatuses(DOCUMENTS_STATUS_KEY, nextDocuments.length))
    }

    syncDocuments()
    window.addEventListener('focus', syncDocuments)
    window.addEventListener('storage', syncDocuments)

    return () => {
      window.removeEventListener('focus', syncDocuments)
      window.removeEventListener('storage', syncDocuments)
    }
  }, [])

  useEffect(() => {
    if (documents.length === 0) {
      return
    }

    writeJson(DOCUMENTS_STATUS_KEY, statuses)
  }, [documents.length, statuses])

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-6">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#2D6AFF]">
            Бумаги без боли
          </p>
          <h1 className="text-4xl font-black text-black md:text-5xl">
            ДОКУМЕНТЫ
          </h1>
          <p className="mt-3 text-base text-gray-600 md:text-lg">
            Нажимай по мере готовности. Статусы сохраняются.
          </p>
        </section>

        <section className="grid gap-4">
          {documents.map((document, index) => {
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
                  <p className="mt-1 text-gray-500">
                    {isDone
                      ? getDocumentDoneLabel(document.action)
                      : `Нужно: ${document.action}`}
                  </p>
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
                  {isDone ? getDocumentDoneLabel(document.action) : document.action}
                </button>
              </article>
            )
          })}
        </section>
      </div>
    </main>
  )
}
