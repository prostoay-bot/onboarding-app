import { readOfficeContent } from '../lib/content'

export default function OfficePage() {
  const office = readOfficeContent()
  const officeCards = [
    {
      emoji: '🍽️',
      title: 'ГДЕ ПОЕСТЬ',
      text: office.food,
    },
    {
      emoji: '🚻',
      title: 'ГДЕ ТУАЛЕТ',
      text: office.toilet,
    },
    {
      emoji: '🅿️',
      title: 'ПАРКОВКА',
      text: office.parking,
    },
    {
      emoji: '📞',
      title: 'ВАЖНЫЕ КОНТАКТЫ',
      text: office.contacts,
    },
  ]

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-6">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#2D6AFF]">
            Чтобы не бегать в панике
          </p>
          <h1 className="text-4xl font-black text-black md:text-5xl">
            ОФИС И БЫТ
          </h1>
          <p className="mt-3 text-base text-gray-600 md:text-lg">
            Самое нужное. Коротко. По делу.
          </p>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {officeCards.map((card) => (
            <article
              key={card.title}
              className="rounded-3xl bg-white p-6 shadow-sm"
            >
              <div className="mb-4 text-4xl">{card.emoji}</div>
              <h2 className="text-2xl font-black text-black">{card.title}</h2>
              <p className="mt-3 text-lg text-gray-600">{card.text}</p>
            </article>
          ))}
        </section>
      </div>
    </main>
  )
}
