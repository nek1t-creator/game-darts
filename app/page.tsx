"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface Circle {
  id: number
  x: number
  y: number
}

export default function ReactionGame() {
  const [score, setScore] = useState(0)
  const [timeLeft, setTimeLeft] = useState(15) // изменил начальное время с 30 на 15 секунд
  const [circle, setCircle] = useState<Circle | null>(null)
  const [gameStarted, setGameStarted] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [highScore, setHighScore] = useState(0)

  const generateCircle = useCallback(() => {
    // Размер игровой области с отступами
    const padding = 80
    const maxX = typeof window !== "undefined" ? Math.min(window.innerWidth - padding, 800) : 600
    const maxY = typeof window !== "undefined" ? Math.min(window.innerHeight - 300, 500) : 400

    setCircle({
      id: Date.now(),
      x: Math.random() * (maxX - padding) + padding,
      y: Math.random() * (maxY - padding) + padding + 150,
    })
  }, [])

  const handleCircleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!circle) return

      const rect = e.currentTarget.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const clickX = e.clientX
      const clickY = e.clientY

      // Расстояние от центра круга
      const distance = Math.sqrt(Math.pow(clickX - centerX, 2) + Math.pow(clickY - centerY, 2))

      const radius = rect.width / 2

      // Рассчитываем очки в зависимости от расстояния от центра
      let points = 0
      if (distance <= radius * 0.3) {
        points = 100 // Центр
      } else if (distance <= radius * 0.6) {
        points = 50 // Средняя зона
      } else if (distance <= radius) {
        points = 25 // Край
      }

      setScore((prev) => prev + points)
      setCircle(null)
    },
    [circle],
  )

  const startGame = () => {
    setGameStarted(true)
    setGameOver(false)
    setScore(0)
    setTimeLeft(15) // изменил начальное время игры с 30 на 15 секунд
    generateCircle()
  }

  const resetGame = () => {
    setGameStarted(false)
    setGameOver(false)
    setScore(0)
    setTimeLeft(15) // изменил начальное время с 30 на 15 секунд
    setCircle(null)
  }

  // Таймер игры
  useEffect(() => {
    if (!gameStarted || gameOver) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setGameOver(true)
          setGameStarted(false)
          setCircle(null)
          if (score > highScore) {
            setHighScore(score)
          }
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [gameStarted, gameOver, score, highScore])

  // Генерация кружков каждые 2 секунды
  useEffect(() => {
    if (!gameStarted || gameOver) return

    const circleTimer = setInterval(() => {
      generateCircle()
    }, 1000) // изменил интервал с 2000 на 1000 мс (1 секунда)

    return () => clearInterval(circleTimer)
  }, [gameStarted, gameOver, generateCircle])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 flex flex-col items-center justify-center p-4">
      <Card className="w-full max-w-4xl p-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Игра на Реакцию
          </h1>
          <p className="text-muted-foreground">
            Нажимайте на появляющиеся кружки! Центр = 100 очков, середина = 50, край = 25
          </p>
        </div>

        {/* Статистика */}
        <div className="flex justify-between items-center mb-6 gap-4">
          <div className="flex-1 text-center p-4 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            <div className="text-sm text-muted-foreground mb-1">Очки</div>
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{score}</div>
          </div>
          <div className="flex-1 text-center p-4 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
            <div className="text-sm text-muted-foreground mb-1">Время</div>
            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">{timeLeft}с</div>
          </div>
          <div className="flex-1 text-center p-4 bg-green-100 dark:bg-green-900/30 rounded-lg">
            <div className="text-sm text-muted-foreground mb-1">Рекорд</div>
            <div className="text-3xl font-bold text-green-600 dark:text-green-400">{highScore}</div>
          </div>
        </div>

        {/* Игровая область */}
        <div className="relative w-full h-[500px] bg-white dark:bg-gray-950 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700 overflow-hidden">
          {!gameStarted && !gameOver && (
            <div className="absolute inset-0 flex items-center justify-center">
              <Button onClick={startGame} size="lg" className="text-lg px-8 py-6">
                Начать Игру
              </Button>
            </div>
          )}

          {gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/95">
              <div className="text-center">
                <h2 className="text-3xl font-bold mb-2">Игра окончена!</h2>
                <p className="text-xl mb-1">
                  Ваш счёт: <span className="font-bold text-blue-600">{score}</span>
                </p>
                {score === highScore && score > 0 && <p className="text-green-600 font-semibold">🎉 Новый рекорд!</p>}
              </div>
              <div className="flex gap-4">
                <Button onClick={startGame} size="lg">
                  Играть Снова
                </Button>
                <Button onClick={resetGame} variant="outline" size="lg">
                  Выйти
                </Button>
              </div>
            </div>
          )}

          {gameStarted && circle && (
            <div
              onClick={handleCircleClick}
              className="absolute cursor-pointer transition-all hover:scale-105 active:scale-95"
              style={{
                left: `${circle.x}px`,
                top: `${circle.y}px`,
                transform: "translate(-50%, -50%)",
              }}
            >
              {/* Внешний круг (край) */}
              <div className="relative w-24 h-24">
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-red-400 to-orange-400 animate-pulse shadow-lg" />
                {/* Средний круг */}
                <div className="absolute inset-[25%] rounded-full bg-gradient-to-br from-yellow-400 to-orange-400" />
                {/* Центральный круг */}
                <div className="absolute inset-[45%] rounded-full bg-gradient-to-br from-green-400 to-emerald-400 shadow-inner" />
              </div>
            </div>
          )}
        </div>

        {/* Инструкции */}
        {gameStarted && (
          <div className="mt-6 text-center text-sm text-muted-foreground">
            <p>💚 Центр = 100 очков | 💛 Середина = 50 очков | ❤️ Край = 25 очков</p>
          </div>
        )}
      </Card>
    </div>
  )
}
