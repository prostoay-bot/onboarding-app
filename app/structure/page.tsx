import { readStructureContent } from '../lib/content'

export default function StructurePage() {
  const departments = readStructureContent()

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 md:px-6">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
        <section className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#2D6AFF]">
            Люди, к которым можно идти
          </p>
          <h1 className="text-4xl font-black text-black md:text-5xl">
            КТО ЗДЕСЬ КТО?
          </h1>
          <p className="mt-3 text-base text-gray-600 md:text-lg">
            Нажми на отдел и быстро поймёшь, кто за что отвечает.
          </p>
        </section>

        {departments.map((department, index) => (
          <details
            key={department.name}
            className="rounded-3xl bg-white p-5 shadow-sm"
            open={index === 0}
          >
            <summary className="cursor-pointer list-none text-2xl font-black text-black">
              <div className="flex items-center justify-between gap-4">
                <span>{department.name}</span>
                <span className="rounded-2xl bg-blue-50 px-3 py-1 text-sm font-bold text-[#2D6AFF]">
                  Открыть
                </span>
              </div>
            </summary>

            <div className="mt-5 grid gap-4">
              {department.people.map((person) => (
                <article
                  key={`${department.name}-${person.name}`}
                  className="flex flex-col gap-4 rounded-3xl bg-slate-50 p-4 md:flex-row md:items-center"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#2D6AFF] text-3xl text-white">
                    👤
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-black">
                      {person.name}
                    </h2>
                    <p className="text-lg font-semibold text-[#2D6AFF]">
                      {person.role}
                    </p>
                    <p className="mt-1 text-gray-600">{person.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </details>
        ))}
      </div>
    </main>
  )
}
