'use client'

import { useEffect, useState } from 'react'
import {
  defaultDocuments,
  defaultLna,
  defaultSettings,
  defaultTasks,
  DOCUMENTS_CONTENT_KEY,
  LNA_CONTENT_KEY,
  defaultStructure,
   defaultOffice,
  readDocumentsContent,
  readLnaContent,
  readSettings,
  readStructureContent,
  readStatuses,
  readTasksContent,
  SETTINGS_KEY,
  TASKS_CONTENT_KEY,
  STRUCTURE_CONTENT_KEY,
  OFFICE_CONTENT_KEY,
  writeJson,
} from '../lib/content'

type DocumentAction = 'Подписать' | 'Ознакомиться'

export default function AdminPage() {
  const [employeeName, setEmployeeName] = useState(defaultSettings.employeeName)
  const [companyName, setCompanyName] = useState(defaultSettings.companyName)
  const [teamSize, setTeamSize] = useState(String(defaultSettings.teamSize))
  const [tasks, setTasks] = useState<string[]>(defaultTasks)
  const [documents, setDocuments] = useState(readDocumentsContent())
  const [documentEditIndex, setDocumentEditIndex] = useState<number | null>(null)
  const [documentEditTitle, setDocumentEditTitle] = useState('')
  const [documentEditAction, setDocumentEditAction] =
    useState<DocumentAction>('Подписать')
  const [newDocumentTitle, setNewDocumentTitle] = useState('')
  const [newDocumentAction, setNewDocumentAction] =
    useState<DocumentAction>('Подписать')
  const [documentsSaved, setDocumentsSaved] = useState(false)
  const [lna, setLna] = useState(readLnaContent())
  const [structure, setStructure] = useState(readStructureContent())
  const [officeFood, setOfficeFood] = useState(defaultOffice.food)
  const [officeToilet, setOfficeToilet] = useState(defaultOffice.toilet)
  const [officeParking, setOfficeParking] = useState(defaultOffice.parking)
  const [officeContacts, setOfficeContacts] = useState(defaultOffice.contacts)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const settings = readSettings()
    setEmployeeName(settings.employeeName)
    setCompanyName(settings.companyName)
    setTeamSize(String(settings.teamSize))
    setTasks(readTasksContent())
    setDocuments(readDocumentsContent())
    setLna(readLnaContent())
    setStructure(readStructureContent())
    const office = defaultOffice // no reader needed here, office page reads directly
    setOfficeFood(office.food)
    setOfficeToilet(office.toilet)
    setOfficeParking(office.parking)
    setOfficeContacts(office.contacts)
  }, [])

  const persistDocuments = (nextDocuments: { title: string; action: DocumentAction }[]) => {
    const normalized = nextDocuments
      .map((item) => ({ ...item, title: item.title.trim() }))
      .filter((item) => item.title)

    writeJson(
      DOCUMENTS_CONTENT_KEY,
      normalized.length > 0 ? normalized : defaultDocuments,
    )
    writeJson(
      'onboarding-documents',
      readStatuses(
        'onboarding-documents',
        normalized.length > 0 ? normalized.length : defaultDocuments.length,
      ),
    )

    setDocuments(normalized.length > 0 ? normalized : defaultDocuments)
    setDocumentsSaved(true)
    window.setTimeout(() => setDocumentsSaved(false), 1500)
    window.dispatchEvent(new Event('storage'))
  }

  const persistStructure = () => {
    const cleaned =
      structure.length > 0
        ? structure
            .map((department) => ({
              name: department.name.trim(),
              people: department.people
                .map((person) => ({
                  name: person.name.trim(),
                  role: person.role.trim(),
                  description: person.description.trim(),
                }))
                .filter((person) => person.name),
            }))
            .filter((department) => department.name && department.people.length > 0)
        : []

    writeJson(
      STRUCTURE_CONTENT_KEY,
      cleaned.length > 0 ? cleaned : defaultStructure,
    )
    setStructure(cleaned.length > 0 ? cleaned : defaultStructure)
    window.dispatchEvent(new Event('storage'))
  }

  const handleSave = () => {
    const nextTasks = tasks.map((item) => item.trim()).filter(Boolean)
    const nextLna = lna
      .map((item) => ({
        title: item.title.trim(),
        deadline: item.deadline.trim() || 'Срок уточнить',
      }))
      .filter((item) => item.title)

    writeJson(OFFICE_CONTENT_KEY, {
      food: officeFood.trim() || defaultOffice.food,
      toilet: officeToilet.trim() || defaultOffice.toilet,
      parking: officeParking.trim() || defaultOffice.parking,
      contacts: officeContacts.trim() || defaultOffice.contacts,
    })
    writeJson(SETTINGS_KEY, {
      employeeName: employeeName.trim() || defaultSettings.employeeName,
      companyName: companyName.trim() || defaultSettings.companyName,
      teamSize: Number(teamSize) || defaultSettings.teamSize,
    })
    writeJson(TASKS_CONTENT_KEY, nextTasks.length > 0 ? nextTasks : defaultTasks)
    writeJson(
      'onboarding-tasks',
      readStatuses('onboarding-tasks', nextTasks.length > 0 ? nextTasks.length : defaultTasks.length),
    )
    writeJson(LNA_CONTENT_KEY, nextLna.length > 0 ? nextLna : defaultLna)
    writeJson(
      'onboarding-lna',
      readStatuses('onboarding-lna', nextLna.length > 0 ? nextLna.length : defaultLna.length),
    )

    setTasks(nextTasks.length > 0 ? nextTasks : defaultTasks)
    setLna(nextLna.length > 0 ? nextLna : defaultLna)
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2000)
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#2D6AFF]">
            Демо-админка
          </p>
          <h1 className="text-4xl font-black text-black md:text-5xl">
            УПРАВЛЕНИЕ КОНТЕНТОМ
          </h1>
          <p className="mt-3 text-base text-gray-600 md:text-lg">
            Всё сохраняется в localStorage и сразу влияет на онбординг.
          </p>
          <button
            type="button"
            onClick={handleSave}
            className="mt-5 rounded-2xl bg-[#2D6AFF] px-6 py-3 text-lg font-bold text-white transition hover:bg-[#1E4FD8]"
          >
            {saved ? 'Сохранено ✅' : 'Сохранить изменения'}
          </button>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-3xl font-black text-black">ОБЩИЕ НАСТРОЙКИ</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <input
              value={employeeName}
              onChange={(event) => setEmployeeName(event.target.value)}
              placeholder="Имя сотрудника"
              className="rounded-2xl border border-gray-200 px-4 py-3 text-lg outline-none"
            />
            <input
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
              placeholder="Название компании"
              className="rounded-2xl border border-gray-200 px-4 py-3 text-lg outline-none"
            />
            <input
              value={teamSize}
              onChange={(event) => setTeamSize(event.target.value)}
              placeholder="Количество человек в команде"
              className="rounded-2xl border border-gray-200 px-4 py-3 text-lg outline-none"
            />
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-3xl font-black text-black">ОФИС И БЫТ</h2>
          <p className="mt-2 text-sm text-gray-600">
            Эти тексты используются на странице «Офис и быт».
          </p>
          <div className="mt-5 grid gap-4">
            <div className="grid gap-2">
              <label className="text-sm font-bold text-gray-700">Где поесть</label>
              <textarea
                value={officeFood}
                onChange={(event) => setOfficeFood(event.target.value)}
                className="min-h-[60px] rounded-2xl border border-gray-200 px-4 py-3 text-base outline-none"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-bold text-gray-700">Где туалет</label>
              <textarea
                value={officeToilet}
                onChange={(event) => setOfficeToilet(event.target.value)}
                className="min-h-[60px] rounded-2xl border border-gray-200 px-4 py-3 text-base outline-none"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-bold text-gray-700">Парковка</label>
              <textarea
                value={officeParking}
                onChange={(event) => setOfficeParking(event.target.value)}
                className="min-h-[60px] rounded-2xl border border-gray-200 px-4 py-3 text-base outline-none"
              />
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-bold text-gray-700">Контакты</label>
              <textarea
                value={officeContacts}
                onChange={(event) => setOfficeContacts(event.target.value)}
                className="min-h-[60px] rounded-2xl border border-gray-200 px-4 py-3 text-base outline-none"
              />
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-3xl font-black text-black">РЕДАКТОР ЗАДАЧ</h2>
            <button
              type="button"
              onClick={() => setTasks((prev) => [...prev, 'Новая задача ✨'])}
              className="rounded-2xl bg-[#2D6AFF] px-5 py-3 text-lg font-bold text-white"
            >
              Добавить задачу
            </button>
          </div>
          <div className="mt-5 grid gap-4">
            {tasks.map((task, index) => (
              <div
                key={`${task}-${index}`}
                className="flex flex-col gap-3 rounded-2xl bg-slate-50 p-4 md:flex-row"
              >
                <input
                  value={task}
                  onChange={(event) =>
                    setTasks((prev) =>
                      prev.map((item, itemIndex) =>
                        itemIndex === index ? event.target.value : item,
                      ),
                    )
                  }
                  className="flex-1 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-lg outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setTasks((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
                  }
                  className="rounded-2xl bg-red-50 px-5 py-3 text-lg font-bold text-red-600"
                >
                  Удалить
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-3xl font-black text-black">РЕДАКТОР ДОКУМЕНТОВ</h2>
            <div className="text-sm font-bold text-gray-500">
              {documentsSaved ? 'Сохранено ✅' : 'Сохраняется автоматически'}
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-slate-50 p-4">
            <h3 className="text-xl font-black text-black">Добавить документ</h3>
            <div className="mt-3 grid gap-3 md:grid-cols-[1fr_220px_160px]">
              <input
                value={newDocumentTitle}
                onChange={(event) => setNewDocumentTitle(event.target.value)}
                placeholder="Название документа"
                className="rounded-2xl border border-gray-200 bg-white px-4 py-3 text-lg outline-none"
              />
              <select
                value={newDocumentAction}
                onChange={(event) =>
                  setNewDocumentAction(event.target.value as DocumentAction)
                }
                className="rounded-2xl border border-gray-200 bg-white px-4 py-3 text-lg outline-none"
              >
                <option value="Подписать">Подписать</option>
                <option value="Ознакомиться">Ознакомиться</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  const title = newDocumentTitle.trim()
                  if (!title) return
                  persistDocuments([...documents, { title, action: newDocumentAction }])
                  setNewDocumentTitle('')
                  setNewDocumentAction('Подписать')
                }}
                className="rounded-2xl bg-[#2D6AFF] px-5 py-3 text-lg font-bold text-white transition hover:bg-[#1E4FD8]"
              >
                Добавить
              </button>
            </div>
          </div>

          <div className="mt-5 grid gap-4">
            {documents.map((document, index) => {
              const isEditing = documentEditIndex === index

              return (
                <div
                  key={`${document.title}-${index}`}
                  className="grid gap-3 rounded-2xl bg-slate-50 p-4 md:grid-cols-[1fr_220px_160px_140px]"
                >
                  {isEditing ? (
                    <input
                      value={documentEditTitle}
                      onChange={(event) => setDocumentEditTitle(event.target.value)}
                      className="rounded-2xl border border-gray-200 bg-white px-4 py-3 text-lg outline-none"
                    />
                  ) : (
                    <div className="rounded-2xl bg-white px-4 py-3 text-lg font-bold text-black">
                      {document.title}
                    </div>
                  )}

                  {isEditing ? (
                    <select
                      value={documentEditAction}
                      onChange={(event) =>
                        setDocumentEditAction(event.target.value as DocumentAction)
                      }
                      className="rounded-2xl border border-gray-200 bg-white px-4 py-3 text-lg outline-none"
                    >
                      <option value="Подписать">Подписать</option>
                      <option value="Ознакомиться">Ознакомиться</option>
                    </select>
                  ) : (
                    <div className="rounded-2xl bg-white px-4 py-3 text-lg text-gray-700">
                      {document.action}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (!isEditing) {
                        setDocumentEditIndex(index)
                        setDocumentEditTitle(document.title)
                        setDocumentEditAction(document.action as DocumentAction)
                        return
                      }

                      const next = documents.map((item, itemIndex) =>
                        itemIndex === index
                          ? {
                              title: documentEditTitle,
                              action: documentEditAction,
                            }
                          : item,
                      )
                      persistDocuments(next)
                      setDocumentEditIndex(null)
                      setDocumentEditTitle('')
                      setDocumentEditAction('Подписать')
                    }}
                    className={`rounded-2xl px-5 py-3 text-lg font-bold transition ${
                      isEditing
                        ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                        : 'bg-blue-50 text-[#2D6AFF] hover:bg-blue-100'
                    }`}
                  >
                    {isEditing ? 'Сохранить' : 'Редактировать'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const next = documents.filter((_, itemIndex) => itemIndex !== index)
                      persistDocuments(next)
                      if (documentEditIndex === index) {
                        setDocumentEditIndex(null)
                        setDocumentEditTitle('')
                        setDocumentEditAction('Подписать')
                      }
                    }}
                    className="rounded-2xl bg-red-50 px-5 py-3 text-lg font-bold text-red-600 hover:bg-red-100"
                  >
                    Удалить
                  </button>
                </div>
              )
            })}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-3xl font-black text-black">РЕДАКТОР ЛНА</h2>
            <button
              type="button"
              onClick={() =>
                setLna((prev) => [
                  ...prev,
                  { title: 'Новый ЛНА', deadline: 'Срок уточнить' },
                ])
              }
              className="rounded-2xl bg-[#2D6AFF] px-5 py-3 text-lg font-bold text-white"
            >
              Добавить ЛНА
            </button>
          </div>
          <div className="mt-5 grid gap-4">
            {lna.map((item, index) => (
              <div
                key={`${item.title}-${index}`}
                className="grid gap-3 rounded-2xl bg-slate-50 p-4 md:grid-cols-[1fr_220px_120px]"
              >
                <input
                  value={item.title}
                  onChange={(event) =>
                    setLna((prev) =>
                      prev.map((currentItem, itemIndex) =>
                        itemIndex === index
                          ? { ...currentItem, title: event.target.value }
                          : currentItem,
                      ),
                    )
                  }
                  className="rounded-2xl border border-gray-200 bg-white px-4 py-3 text-lg outline-none"
                />
                <input
                  value={item.deadline}
                  onChange={(event) =>
                    setLna((prev) =>
                      prev.map((currentItem, itemIndex) =>
                        itemIndex === index
                          ? { ...currentItem, deadline: event.target.value }
                          : currentItem,
                      ),
                    )
                  }
                  className="rounded-2xl border border-gray-200 bg-white px-4 py-3 text-lg outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setLna((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
                  }
                  className="rounded-2xl bg-red-50 px-5 py-3 text-lg font-bold text-red-600"
                >
                  Удалить
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-3xl font-black text-black">РЕДАКТОР СТРУКТУРЫ</h2>
            <button
              type="button"
              onClick={() =>
                setStructure((prev) => [
                  ...prev,
                  {
                    name: 'Новый отдел',
                    people: [
                      {
                        name: 'Новый сотрудник',
                        role: 'Должность',
                        description: 'Чем человек занимается.',
                      },
                    ],
                  },
                ])
              }
              className="rounded-2xl bg-[#2D6AFF] px-5 py-3 text-lg font-bold text-white"
            >
              Добавить отдел
            </button>
          </div>

          <div className="mt-5 grid gap-5">
            {structure.map((department, departmentIndex) => (
              <div
                key={`${department.name}-${departmentIndex}`}
                className="rounded-2xl bg-slate-50 p-4"
              >
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <input
                    value={department.name}
                    onChange={(event) =>
                      setStructure((prev) =>
                        prev.map((item, index) =>
                          index === departmentIndex
                            ? { ...item, name: event.target.value }
                            : item,
                        ),
                      )
                    }
                    className="flex-1 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-lg font-bold outline-none"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setStructure((prev) =>
                          prev.map((item, index) =>
                            index === departmentIndex
                              ? {
                                  ...item,
                                  people: [
                                    ...item.people,
                                    {
                                      name: 'Новый сотрудник',
                                      role: 'Должность',
                                      description: 'Короткое описание роли.',
                                    },
                                  ],
                                }
                              : item,
                          ),
                        )
                      }
                      className="rounded-2xl bg-blue-50 px-4 py-2 text-sm font-bold text-[#2D6AFF]"
                    >
                      Добавить сотрудника
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setStructure((prev) =>
                          prev.filter((_, index) => index !== departmentIndex),
                        )
                      }
                      className="rounded-2xl bg-red-50 px-4 py-2 text-sm font-bold text-red-600"
                    >
                      Удалить отдел
                    </button>
                    <button
                      type="button"
                      onClick={persistStructure}
                      className="rounded-2xl bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-700"
                    >
                      Сохранить
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-3">
                  {department.people.map((person, personIndex) => (
                    <div
                      key={`${person.name}-${personIndex}`}
                      className="grid gap-3 rounded-2xl bg-white p-4 md:grid-cols-[1.2fr_1fr_1.2fr_120px]"
                    >
                      <input
                        value={person.name}
                        onChange={(event) =>
                          setStructure((prev) =>
                            prev.map((item, index) =>
                              index === departmentIndex
                                ? {
                                    ...item,
                                    people: item.people.map((p, pIndex) =>
                                      pIndex === personIndex
                                        ? { ...p, name: event.target.value }
                                        : p,
                                    ),
                                  }
                                : item,
                            ),
                          )
                        }
                        className="rounded-2xl border border-gray-200 bg-slate-50 px-3 py-2 text-base outline-none"
                        placeholder="Имя"
                      />
                      <input
                        value={person.role}
                        onChange={(event) =>
                          setStructure((prev) =>
                            prev.map((item, index) =>
                              index === departmentIndex
                                ? {
                                    ...item,
                                    people: item.people.map((p, pIndex) =>
                                      pIndex === personIndex
                                        ? { ...p, role: event.target.value }
                                        : p,
                                    ),
                                  }
                                : item,
                            ),
                          )
                        }
                        className="rounded-2xl border border-gray-200 bg-slate-50 px-3 py-2 text-base outline-none"
                        placeholder="Должность"
                      />
                      <input
                        value={person.description}
                        onChange={(event) =>
                          setStructure((prev) =>
                            prev.map((item, index) =>
                              index === departmentIndex
                                ? {
                                    ...item,
                                    people: item.people.map((p, pIndex) =>
                                      pIndex === personIndex
                                        ? { ...p, description: event.target.value }
                                        : p,
                                    ),
                                  }
                                : item,
                            ),
                          )
                        }
                        className="rounded-2xl border border-gray-200 bg-slate-50 px-3 py-2 text-base outline-none"
                        placeholder="Чем занимается"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setStructure((prev) =>
                            prev.map((item, index) =>
                              index === departmentIndex
                                ? {
                                    ...item,
                                    people: item.people.filter(
                                      (_, pIndex) => pIndex !== personIndex,
                                    ),
                                  }
                                : item,
                            ),
                          )
                        }
                        className="rounded-2xl bg-red-50 px-3 py-2 text-sm font-bold text-red-600"
                      >
                        Удалить
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}
