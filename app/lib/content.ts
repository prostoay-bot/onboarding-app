export type Settings = {
  employeeName: string
  companyName: string
  teamSize: number
}

export type DocumentItem = {
  title: string
  action: 'Подписать' | 'Ознакомиться'
}

export type LnaItem = {
  title: string
  deadline: string
  action: 'Ознакомиться'
  done: 'Ознакомлен(а)'
}

export type StructurePerson = {
  name: string
  role: string
  description: string
}

export type StructureDepartment = {
  name: string
  people: StructurePerson[]
}

export type OfficeContent = {
  food: string
  toilet: string
  parking: string
  contacts: string
}

export const SETTINGS_KEY = 'onboarding-settings'
export const TASKS_CONTENT_KEY = 'onboarding-tasks-content'
export const TASKS_STATUS_KEY = 'onboarding-tasks'
export const DOCUMENTS_CONTENT_KEY = 'onboarding-documents-content'
export const DOCUMENTS_STATUS_KEY = 'onboarding-documents'
export const LNA_CONTENT_KEY = 'onboarding-lna-content'
export const LNA_STATUS_KEY = 'onboarding-lna'
export const STRUCTURE_CONTENT_KEY = 'onboarding-structure-content'
export const OFFICE_CONTENT_KEY = 'onboarding-office-content'

export const defaultSettings: Settings = {
  employeeName: 'Анна',
  companyName: 'Rocket Corp',
  teamSize: 42,
}

export const defaultTasks = [
  'Подписать документы 📄',
  'Познакомиться с наставником 👋',
  'Посмотреть приветственное видео 🎥',
  'Установить рабочие программы 💻',
  'Найти где поесть 🍽️',
  'Вступить в рабочие чаты 💬',
  'Пройти вводный инструктаж по охране труда 🦺',
]

export const defaultDocuments: DocumentItem[] = [
  { title: 'Трудовой договор', action: 'Подписать' },
  { title: 'Политика конфиденциальности', action: 'Ознакомиться' },
  { title: 'Согласие на обработку ПД', action: 'Подписать' },
  { title: 'Правила внутреннего распорядка', action: 'Ознакомиться' },
]

export const defaultLna: LnaItem[] = [
  {
    title: 'Правила внутреннего трудового распорядка',
    deadline: 'До допуска к работе',
    action: 'Ознакомиться',
    done: 'Ознакомлен(а)',
  },
  {
    title: 'Положение об оплате труда',
    deadline: 'До начала работы',
    action: 'Ознакомиться',
    done: 'Ознакомлен(а)',
  },
  {
    title: 'Положение о персональных данных',
    deadline: 'При оформлении',
    action: 'Ознакомиться',
    done: 'Ознакомлен(а)',
  },
  {
    title: 'Правила охраны труда',
    deadline: 'До инструктажа',
    action: 'Ознакомиться',
    done: 'Ознакомлен(а)',
  },
  {
    title: 'Инструкция по охране труда',
    deadline: 'До рабочего места',
    action: 'Ознакомиться',
    done: 'Ознакомлен(а)',
  },
]

export const defaultStructure: StructureDepartment[] = [
  {
    name: 'Руководство',
    people: [
      {
        name: 'Анна Иванова',
        role: 'CEO',
        description: 'Отвечает за всё. Держит курс и принимает главные решения.',
      },
      {
        name: 'Пётр Смирнов',
        role: 'CTO',
        description: 'Отвечает за технику. Следит, чтобы всё работало и росло.',
      },
    ],
  },
  {
    name: 'Разработка',
    people: [
      {
        name: 'Илья Морозов',
        role: 'Team Lead',
        description: 'Собирает команду, помогает с задачами и снимает блокеры.',
      },
      {
        name: '3 разработчика',
        role: 'Команда разработки',
        description: 'Пилят продукт, чинят баги и делают фичи, которыми гордятся.',
      },
    ],
  },
  {
    name: 'HR и администрация',
    people: [
      {
        name: 'Мария Козлова',
        role: 'HR',
        description: 'Помогает адаптироваться, отвечает на бытовые и рабочие вопросы.',
      },
      {
        name: 'Ольга Новикова',
        role: 'Бухгалтер',
        description: 'Ведёт документы, выплаты и всё, что связано с финансами.',
      },
    ],
  },
]

export const defaultOffice: OfficeContent = {
  food: 'Столовая: 1 этаж, 12:00-15:00. Кухня: 3 этаж.',
  toilet: 'Мужской и женский есть на каждом этаже.',
  parking: 'Гостевая: перед офисом. Сотрудников: подземная.',
  contacts: 'Охрана: 101. IT-поддержка: 102. Администратор: 103.',
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback
  }

  const raw = window.localStorage.getItem(key)
  if (!raw) {
    return fallback
  }

  try {
    return JSON.parse(raw) as T
  } catch {
    window.localStorage.removeItem(key)
    return fallback
  }
}

export function writeJson(key: string, value: unknown) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(key, JSON.stringify(value))
  window.dispatchEvent(new Event('storage'))
}

export function normalizeStatuses(length: number, statuses: boolean[]) {
  return Array.from({ length }, (_, i) => Boolean(statuses[i]))
}

export function readStatuses(key: string, length: number) {
  const parsed = readJson<boolean[]>(key, [])
  return normalizeStatuses(length, Array.isArray(parsed) ? parsed : [])
}

export function readSettings(): Settings {
  const parsed = readJson<Settings>(SETTINGS_KEY, defaultSettings)

  return {
    employeeName:
      typeof parsed.employeeName === 'string' && parsed.employeeName.trim().length > 0
        ? parsed.employeeName
        : defaultSettings.employeeName,
    companyName:
      typeof parsed.companyName === 'string' && parsed.companyName.trim().length > 0
        ? parsed.companyName
        : defaultSettings.companyName,
    teamSize:
      typeof parsed.teamSize === 'number' && !Number.isNaN(parsed.teamSize)
        ? parsed.teamSize
        : defaultSettings.teamSize,
  }
}

export function readTasksContent() {
  const parsed = readJson<string[]>(TASKS_CONTENT_KEY, defaultTasks)
  return Array.isArray(parsed) && parsed.length > 0
    ? parsed.filter((item) => typeof item === 'string' && item.trim().length > 0)
    : defaultTasks
}

export function readDocumentsContent() {
  const parsed = readJson<DocumentItem[]>(DOCUMENTS_CONTENT_KEY, defaultDocuments)

  return Array.isArray(parsed) && parsed.length > 0
    ? parsed.filter(
        (item) =>
          typeof item?.title === 'string' &&
          item.title.trim().length > 0 &&
          (item.action === 'Подписать' || item.action === 'Ознакомиться'),
      )
    : defaultDocuments
}

export function readLnaContent() {
  const parsed = readJson<Partial<LnaItem>[]>(LNA_CONTENT_KEY, defaultLna)

  return Array.isArray(parsed) && parsed.length > 0
    ? parsed
        .map((item) => ({
          title: typeof item?.title === 'string' ? item.title.trim() : '',
          deadline:
            typeof item?.deadline === 'string' && item.deadline.trim().length > 0
              ? item.deadline.trim()
              : 'Срок уточнить',
          action: 'Ознакомиться' as const,
          done: 'Ознакомлен(а)' as const,
        }))
        .filter((item) => item.title)
    : defaultLna
}

export function readStructureContent() {
  const parsed = readJson<StructureDepartment[]>(
    STRUCTURE_CONTENT_KEY,
    defaultStructure,
  )

  if (!Array.isArray(parsed) || parsed.length === 0) {
    return defaultStructure
  }

  return parsed
    .map((department) => ({
      name:
        typeof department?.name === 'string' && department.name.trim().length > 0
          ? department.name.trim()
          : '',
      people:
        Array.isArray(department?.people) && department.people.length > 0
          ? department.people
              .map((person) => ({
                name:
                  typeof person?.name === 'string' &&
                  person.name.trim().length > 0
                    ? person.name.trim()
                    : '',
                role:
                  typeof person?.role === 'string' &&
                  person.role.trim().length > 0
                    ? person.role.trim()
                    : '',
                description:
                  typeof person?.description === 'string'
                    ? person.description.trim()
                    : '',
              }))
              .filter((person) => person.name)
          : [],
    }))
    .filter((department) => department.name && department.people.length > 0)
}

export function readOfficeContent(): OfficeContent {
  const parsed = readJson<OfficeContent>(OFFICE_CONTENT_KEY, defaultOffice)

  return {
    food: parsed.food || defaultOffice.food,
    toilet: parsed.toilet || defaultOffice.toilet,
    parking: parsed.parking || defaultOffice.parking,
    contacts: parsed.contacts || defaultOffice.contacts,
  }
}

export function getDocumentDoneLabel(action: DocumentItem['action']) {
  return action === 'Подписать' ? 'Подписано' : 'Ознакомлен(а)'
}
