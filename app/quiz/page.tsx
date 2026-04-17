'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'

const questions = [
  {
    title: '👑 Кто наш CEO?',
    answers: ['Анна Иванова', 'Пётр Смирнов', 'Мария Козлова'],
    correctIndex: 0,
  },
  {
    title: '🍽️ Где можно пообедать?',
    answers: [
      'Только на кухне',
      'Столовая (1 этаж, 12:00-15:00)',
      'Доставка за наш счёт',
    ],
    correctIndex: 1,
  },
  {
    title: '👕 Какой у нас дресс-код?',
    answers: [
      'Строгий костюм',
      'Кэжуал, можно как хочешь',
      'Фирменная футболка',
    ],
    correctIndex: 1,
  },
  {
    title: '💻 Куда звонить при IT-проблеме?',
    answers: ['HR', '102 (IT-поддержка)', 'Генеральному директору'],
    correctIndex: 1,
  },
]

export default function QuizPage() {
  const router = useRouter()
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [isReady, setIsReady] = useState(false)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [isLocked, setIsLocked] = useState(false)

  useEffect(() => {
    const quizCompleted = window.localStorage.getItem('quizCompleted')

    if (quizCompleted === 'true') {
      router.replace('/')
      return
    }

    setIsReady(true)
  }, [router])

  const score = useMemo(
    () =>
      answers.reduce((total, answer, index) => {
        return total + (answer === questions[index].correctIndex ? 1 : 0)
      }, 0),
    [answers],
  )

  const handleAnswer = (answerIndex: number) => {
    if (isLocked) {
      return
    }

    const currentCorrectIndex = questions[currentQuestion].correctIndex
    const nextAnswers = [...answers, answerIndex]
    setSelectedAnswer(answerIndex)
    setIsLocked(true)

    window.setTimeout(() => {
      setAnswers(nextAnswers)

      if (currentQuestion === questions.length - 1) {
        window.localStorage.setItem('quizCompleted', 'true')
        window.localStorage.setItem(
          'quizScore',
          String(score + (answerIndex === currentCorrectIndex ? 1 : 0)),
        )
        setSelectedAnswer(null)
        setIsLocked(false)
        return
      }

      setCurrentQuestion((prev) => prev + 1)
      setSelectedAnswer(null)
      setIsLocked(false)
    }, 850)
  }

  if (!isReady) {
    return null
  }

  if (answers.length === questions.length) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-4 py-8">
        <section className="mx-auto flex w-full max-w-2xl flex-col items-center rounded-3xl bg-slate-50 p-8 text-center shadow-sm">
          <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-[#2D6AFF]">
            Финальный экран
          </p>
          <h1 className="text-4xl font-black text-black md:text-5xl">
            ✅ Ты готов! Набираем команду!
          </h1>
          <p className="mt-4 text-2xl font-bold text-gray-700">
            {score} из {questions.length}
          </p>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="mt-8 rounded-2xl bg-[#2D6AFF] px-8 py-4 text-xl font-bold text-white transition hover:bg-[#1E4FD8]"
          >
            Погнали!
          </button>
        </section>
      </main>
    )
  }

  const question = questions[currentQuestion]

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 py-8">
      <section className="mx-auto flex w-full max-w-2xl flex-col rounded-3xl bg-slate-50 p-6 shadow-sm md:p-8">
        <div className="mb-6 flex items-center justify-between text-sm font-bold uppercase tracking-[0.2em] text-[#2D6AFF]">
          <span>Квиз-приветствие</span>
          <span>
            {currentQuestion + 1}/{questions.length}
          </span>
        </div>

        <div className="mb-8 h-3 overflow-hidden rounded-full bg-blue-100">
          <div
            className="h-full rounded-full bg-[#2D6AFF] transition-all"
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          />
        </div>

        <h1 className="text-4xl font-black text-black md:text-5xl">
          {question.title}
        </h1>
        <p className="mt-4 text-lg text-gray-600">
          Жми смело. Это быстрый вход в курс дела.
        </p>

        <div className="mt-8 grid gap-4">
          {question.answers.map((answer, index) => {
            const isCorrect = index === question.correctIndex
            const isSelected = index === selectedAnswer

            let buttonClass =
              'rounded-2xl bg-[#2D6AFF] px-6 py-5 text-left text-xl font-bold text-white transition hover:bg-[#1E4FD8]'

            if (isLocked && isCorrect) {
              buttonClass =
                'rounded-2xl bg-emerald-500 px-6 py-5 text-left text-xl font-bold text-white transition'
            } else if (isLocked && isSelected && !isCorrect) {
              buttonClass =
                'rounded-2xl bg-red-500 px-6 py-5 text-left text-xl font-bold text-white transition'
            } else if (isLocked) {
              buttonClass =
                'rounded-2xl bg-blue-200 px-6 py-5 text-left text-xl font-bold text-blue-900 transition'
            }

            return (
              <button
                key={answer}
                type="button"
                onClick={() => handleAnswer(index)}
                disabled={isLocked}
                className={buttonClass}
              >
                {answer}
              </button>
            )
          })}
        </div>
      </section>
    </main>
  )
}
