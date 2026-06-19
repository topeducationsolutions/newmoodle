'use client'

import { useState, useEffect, useCallback } from 'react'
import { quizApi, aiApi } from '@/lib/api'

const MODES = [
  { id: 'PRACTICE', label: '🧩 Pratik', desc: 'Serbest çalışma, ipucu serbest' },
  { id: 'TIMED', label: '⏱️ Zamanlı', desc: 'SAT simülasyonu, 90 sn/soru' },
  { id: 'ADAPTIVE', label: '🧠 Adaptif', desc: 'Seviyene göre zorluk ayarlanır' },
  { id: 'TOPIC', label: '🎯 Konu', desc: 'Tek konuya odaklan' },
]

const TOPICS = ['Algebra', 'Quadratics', 'Geometry', 'Statistics', 'Ratios & Proportions', 'Exponents & Radicals', 'Systems of Equations', 'Word Problems', 'Advanced Math', 'Trigonometry']

// Mock userId — auth gelince değişir
const MOCK_USER_ID = 'demo-user'

type Phase = 'setup' | 'quiz' | 'result'

export default function QuizPage() {
  const [phase, setPhase] = useState<Phase>('setup')
  const [session, setSession] = useState<any>(null)
  const [result, setResult] = useState<any>(null)
  const [setup, setSetup] = useState({ mode: 'PRACTICE', topic: '', source: 'SAT', count: 10 })
  const [loading, setLoading] = useState(false)

  // Quiz setup
  const startQuiz = async () => {
    setLoading(true)
    try {
      const res = await quizApi.start({
        userId: MOCK_USER_ID,
        mode: setup.mode,
        topic: setup.topic || undefined,
        source: setup.source,
        count: setup.count,
      })
      setSession(res)
      setPhase('quiz')
    } catch (e: any) {
      alert('Quiz başlatılamadı: ' + e.message)
    } finally {
      setLoading(false)
    }
  }

  const endQuiz = async () => {
    if (!session) return
    setLoading(true)
    try {
      const res = await quizApi.end(session.sessionId)
      setResult(res)
      setPhase('result')
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  if (phase === 'setup') return (
    <SetupScreen setup={setup} setSetup={setSetup} onStart={startQuiz} loading={loading} />
  )
  if (phase === 'quiz' && session) return (
    <QuizScreen session={session} onEnd={endQuiz} onUpdate={setSession} />
  )
  if (phase === 'result' && result) return (
    <ResultScreen result={result} onRetry={() => { setPhase('setup'); setResult(null); setSession(null) }} />
  )
  return null
}

// ─── Setup Screen ─────────────────────────────────────────────────
function SetupScreen({ setup, setSetup, onStart, loading }: any) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <a href="/" className="text-gray-400 hover:text-gray-600">← Ana Sayfa</a>
          <span className="text-gray-300">|</span>
          <h1 className="text-xl font-bold">🎯 Quiz Başlat</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <h2 className="text-2xl font-bold mb-6 text-center">Quiz Ayarları</h2>

        {/* Mode seçimi */}
        <div className="card mb-6">
          <h3 className="font-semibold mb-3">Mod Seç</h3>
          <div className="grid grid-cols-2 gap-3">
            {MODES.map(m => (
              <button key={m.id}
                className={`p-4 rounded-xl border-2 text-left transition-all ${
                  setup.mode === m.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-100 hover:border-primary-200'
                }`}
                onClick={() => setSetup((s: any) => ({ ...s, mode: m.id }))}>
                <div className="font-semibold">{m.label}</div>
                <div className="text-sm text-gray-500 mt-1">{m.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Diğer ayarlar */}
        <div className="card mb-6">
          <h3 className="font-semibold mb-3">Detaylar</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Konu (opsiyonel)</label>
              <select
                className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={setup.topic}
                onChange={e => setSetup((s: any) => ({ ...s, topic: e.target.value }))}>
                <option value="">Karışık Konular</option>
                {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kaynak</label>
              <select
                className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={setup.source}
                onChange={e => setSetup((s: any) => ({ ...s, source: e.target.value }))}>
                <option value="SAT">SAT</option>
                <option value="IB_HL">IB HL</option>
                <option value="IB_SL">IB SL</option>
                <option value="MYP">MYP</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Soru Sayısı: <span className="text-primary-600 font-bold">{setup.count}</span>
              </label>
              <input type="range" min={5} max={30} step={5}
                className="w-full accent-primary-600"
                value={setup.count}
                onChange={e => setSetup((s: any) => ({ ...s, count: Number(e.target.value) }))} />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>5</span><span>10</span><span>15</span><span>20</span><span>25</span><span>30</span>
              </div>
            </div>
          </div>
        </div>

        <button className="btn-primary w-full py-4 text-lg" onClick={onStart} disabled={loading}>
          {loading ? 'Yükleniyor...' : '🚀 Quiz Başlat'}
        </button>
      </div>
    </div>
  )
}

// ─── Quiz Screen ──────────────────────────────────────────────────
function QuizScreen({ session, onEnd, onUpdate }: any) {
  const [currentQ, setCurrentQ] = useState(session.question)
  const [selected, setSelected] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<any>(null)
  const [hint, setHint] = useState<string | null>(null)
  const [hintNum, setHintNum] = useState(0)
  const [score, setScore] = useState({ correct: 0, total: 0 })
  const [timeLeft, setTimeLeft] = useState(90)
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const [hintLoading, setHintLoading] = useState(false)

  const isTimed = session.mode === 'TIMED'

  // Timer
  useEffect(() => {
    if (!isTimed || selected || done) return
    if (timeLeft <= 0) { handleAnswer('') ; return }
    const t = setTimeout(() => setTimeLeft(t => t - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft, selected, isTimed, done])

  const handleAnswer = async (letter: string) => {
    if (selected || loading) return
    setSelected(letter || 'TIMEOUT')
    setLoading(true)

    try {
      const res = await quizApi.answer(session.sessionId, {
        userId: MOCK_USER_ID,
        questionId: currentQ.id,
        selected: letter || currentQ.options?.[0]?.letter,
        timeSpent: isTimed ? (90 - timeLeft) : undefined,
      })
      setFeedback(res)
      setScore(res.currentScore)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleNext = () => {
    if (!feedback) return
    if (feedback.isComplete) { onEnd(); return }
    setCurrentQ(feedback.nextQuestion)
    setSelected(null)
    setFeedback(null)
    setHint(null)
    setHintNum(0)
    setTimeLeft(90)
  }

  const getHint = async () => {
    if (hintNum >= 3 || hintLoading) return
    setHintLoading(true)
    try {
      const res = await aiApi.hint({
        userId: MOCK_USER_ID,
        questionId: currentQ.id,
        hintNumber: hintNum + 1,
        language: 'TR',
      })
      setHint(res.hint)
      setHintNum(n => n + 1)
    } catch (e: any) {
      alert(e.message)
    } finally {
      setHintLoading(false)
    }
  }

  if (!currentQ) return <div className="min-h-screen flex items-center justify-center">Yükleniyor...</div>

  const totalQ = session.totalQuestions
  const answeredQ = score.total
  const progress = (answeredQ / totalQ) * 100

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-500">
              {answeredQ}/{totalQ} soru • ✅ {score.correct} doğru
            </span>
            {isTimed && (
              <span className={`font-mono font-bold text-lg ${timeLeft <= 20 ? 'text-red-500 animate-pulse' : 'text-gray-700'}`}>
                ⏱️ {timeLeft}s
              </span>
            )}
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div className="bg-primary-500 h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-2xl">
        {/* Soru */}
        <div className="card mb-6">
          <div className="flex gap-2 mb-4">
            <span className="badge bg-blue-100 text-blue-700">{currentQ.source}</span>
            <span className="badge bg-gray-100 text-gray-700">{currentQ.topic}</span>
            {currentQ.subtopic && <span className="badge bg-gray-50 text-gray-500">{currentQ.subtopic}</span>}
          </div>
          <p className="text-lg font-semibold text-gray-900">{currentQ.textEN}</p>
          {currentQ.textTR && <p className="text-gray-500 mt-2 text-sm italic">{currentQ.textTR}</p>}
          {currentQ.formula && (
            <div className="mt-3 p-3 bg-gray-50 rounded-lg font-mono text-primary-700">{currentQ.formula}</div>
          )}
        </div>

        {/* Seçenekler — MC veya Short Answer */}
        {currentQ.type === 'SHORT_ANSWER' ? (
          <ShortAnswerInput
            disabled={!!selected || loading}
            onSubmit={handleAnswer}
            feedback={feedback}
          />
        ) : (
        <div className="space-y-3 mb-6">
          {currentQ.options?.map((opt: any) => {
            const isSelected = selected === opt.letter
            const isCorrect = feedback?.correctAnswer === opt.letter
            const isWrong = isSelected && !feedback?.correct

            let cls = 'flex gap-4 items-center p-4 rounded-xl border-2 cursor-pointer transition-all '
            if (!selected) cls += 'border-gray-100 hover:border-primary-300 hover:bg-primary-50'
            else if (isCorrect) cls += 'border-green-500 bg-green-50'
            else if (isWrong) cls += 'border-red-400 bg-red-50'
            else cls += 'border-gray-100 opacity-50'

            return (
              <button key={opt.letter} className={`${cls} w-full text-left`}
                onClick={() => handleAnswer(opt.letter)}
                disabled={!!selected || loading}>
                <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0 ${
                  !selected ? 'bg-gray-100 text-gray-600' :
                  isCorrect ? 'bg-green-500 text-white' :
                  isWrong ? 'bg-red-400 text-white' :
                  'bg-gray-100 text-gray-400'
                }`}>{opt.letter}</span>
                <span className="text-gray-800">{opt.text}</span>
                {isCorrect && <span className="ml-auto">✅</span>}
                {isWrong && <span className="ml-auto">❌</span>}
              </button>
            )
          })}
        </div>
        )}

        {/* Feedback & AI */}
        {feedback && (
          <div className={`card mb-4 ${feedback.correct ? 'border-l-4 border-green-500' : 'border-l-4 border-red-400'}`}>
            <p className="font-semibold text-lg mb-2">
              {feedback.correct ? '🎉 Doğru!' : `❌ Yanlış — Doğru cevap: ${feedback.correctAnswer}`}
            </p>
            {feedback.explanation && (
              <p className="text-gray-600 text-sm">{feedback.explanation}</p>
            )}
          </div>
        )}

        {hint && (
          <div className="card mb-4 bg-amber-50 border border-amber-200">
            <p className="text-sm font-semibold text-amber-700 mb-1">💡 İpucu {hintNum}/3</p>
            <p className="text-amber-800">{hint}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          {!selected && session.mode !== 'TIMED' && hintNum < 3 && (
            <button className="btn-secondary flex-1" onClick={getHint} disabled={hintLoading}>
              {hintLoading ? '...' : `💡 İpucu Al (${3 - hintNum} kaldı)`}
            </button>
          )}
          {selected && (
            <button className="btn-primary flex-1 py-3" onClick={handleNext}>
              {feedback?.isComplete ? '📊 Sonuçları Gör' : 'Sonraki Soru →'}
            </button>
          )}
        </div>

        {/* Bitir */}
        <div className="mt-4 text-center">
          <button className="text-sm text-gray-400 hover:text-red-500" onClick={onEnd}>
            Quiz'i bitir
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Short Answer Input ───────────────────────────────────────────
function ShortAnswerInput({ disabled, onSubmit, feedback }: {
  disabled: boolean
  onSubmit: (val: string) => void
  feedback: any
}) {
  const [value, setValue] = useState('')

  const submit = () => {
    if (!value.trim()) return
    onSubmit(value.trim())
  }

  return (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-700 mb-2">Cevabınız:</label>
      <div className="flex gap-2">
        <input
          type="text"
          className={`flex-1 border-2 rounded-xl px-4 py-3 text-lg focus:outline-none transition-colors ${
            !feedback ? 'border-gray-200 focus:border-primary-500' :
            feedback.correct ? 'border-green-500 bg-green-50' :
            'border-red-400 bg-red-50'
          }`}
          placeholder="Cevabınızı yazın..."
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && !disabled && submit()}
          disabled={disabled}
        />
        {!disabled && (
          <button className="btn-primary px-6" onClick={submit}>
            Gönder
          </button>
        )}
      </div>
      {feedback && !feedback.correct && (
        <p className="mt-2 text-sm text-gray-600">
          Doğru cevap: <span className="font-bold text-green-700">{feedback.correctAnswer}</span>
        </p>
      )}
    </div>
  )
}

// ─── Result Screen ─────────────────────────────────────────────────
function ResultScreen({ result, onRetry }: any) {
  const pct = result.score?.percentage || 0
  const color = pct >= 80 ? 'text-green-600' : pct >= 60 ? 'text-yellow-600' : 'text-red-500'

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-10 max-w-2xl">
        <div className="card text-center mb-6">
          <p className="text-6xl mb-4">{pct >= 80 ? '🏆' : pct >= 60 ? '📈' : '💪'}</p>
          <h1 className="text-3xl font-bold mb-2">Quiz Tamamlandı!</h1>
          <p className={`text-6xl font-black my-4 ${color}`}>{pct}%</p>
          <p className="text-gray-600">
            {result.score?.correct}/{result.score?.total} doğru
          </p>
          {result.estimatedSATScore && (
            <div className="mt-4 p-4 bg-primary-50 rounded-xl">
              <p className="text-sm text-primary-700">Tahmini SAT Puanı</p>
              <p className="text-3xl font-bold text-primary-600">{result.estimatedSATScore}</p>
            </div>
          )}
        </div>

        {/* Konu bazlı sonuçlar */}
        {result.byTopic && Object.keys(result.byTopic).length > 0 && (
          <div className="card mb-6">
            <h3 className="font-semibold mb-4">Konu Bazlı Performans</h3>
            <div className="space-y-3">
              {Object.entries(result.byTopic).map(([topic, stats]: any) => {
                const p = Math.round((stats.correct / stats.total) * 100)
                return (
                  <div key={topic}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{topic}</span>
                      <span className={p >= 80 ? 'text-green-600' : p >= 60 ? 'text-yellow-600' : 'text-red-500'}>
                        {stats.correct}/{stats.total} ({p}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${p >= 80 ? 'bg-green-500' : p >= 60 ? 'bg-yellow-400' : 'bg-red-400'}`}
                        style={{ width: `${p}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        <div className="flex gap-3">
          <button className="btn-primary flex-1 py-3" onClick={onRetry}>🔄 Tekrar Çöz</button>
          <a href="/question-bank" className="btn-secondary flex-1 py-3 text-center">📚 Soru Bankası</a>
        </div>
      </div>
    </div>
  )
}
