'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'

const links = [
  { href: '/', label: 'Главная' },
  { href: '/tasks', label: 'Задачи' },
  { href: '/lna', label: 'ЛНА' },
  { href: '/structure', label: 'Структура' },
  { href: '/office', label: 'Офис' },
  { href: '/documents', label: 'Документы' },
]

export default function Navbar() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isAdminMode = searchParams.get('admin') === 'true'
  const visibleLinks = isAdminMode
    ? [...links, { href: '/admin', label: 'Админка' }]
    : links

  return (
    <nav className="border-b border-gray-200 bg-white p-4">
      <div className="flex gap-3 overflow-x-auto">
        {visibleLinks.map((link) => {
          const isActive = pathname === link.href
          const href =
            isAdminMode && link.href !== '/admin'
              ? `${link.href}?admin=true`
              : link.href === '/admin'
                ? '/admin?admin=true'
                : link.href

          return (
            <Link
              key={link.href}
              href={href}
              className={`rounded-2xl px-4 py-2 text-base font-bold whitespace-nowrap transition ${
                isActive
                  ? 'bg-[#2D6AFF] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-blue-50 hover:text-[#2D6AFF]'
              }`}
            >
              {link.label}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
