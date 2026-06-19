'use client'

import { useState, useEffect } from 'react'
import { quizApi } from '@/lib/api'

const MOCK_USER_ID = 'demo-user'

export default function DashboardPage() {
  const [history, setHistory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    quizApi.history(MOCK_USER_ID)
      .then(data => setHistory(data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const totalQuestions = history.reduce((s, h) => s + h.totalQuestions, 0)
  const totalCorrect = history.reduce((s, h) => s + h.correctCount, 0)
  const avgPct = history.length > 0
    ? Math.round(history.reduce((s, h) => s + h.percentage, 0) / history.length)
    : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <a href="/" className="text-gray-400 hover:text-gray-600">← Ana Sayfa</a>
          <span className="text-gray-300">|</span>
          <h1 className="text-xl font-bold">📊 Dashboard</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Toplam Soru', value: totalQuestions, icon: '📝' },
            { label: 'Doğru Cevap', value: totalCorrect, icon: '✅' },
            { label: 'Ortalama', value: `${avgPct}%`, icon: '📈' },
          ].map(s => (
            <div key={s.label} className="card text-center">
              <p className="text-3xl mb-1">{s.icon}</p>
              <p className="text-3xl font-bold text-primary-600">{s.value}</p>
              <p className="text-sm text-gray-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Hızlı Aksiyonlar */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <a href="/quiz" className="card hover:shadow-md transition-shadow text-center group">
            <p className="text-4xl mb-2">🎯</p>
            <p className="font-semibold group-hover:text-primary-600">Yeni Quiz</p>
          </a>
          <a href="/question-bank" className="card hover:shadow-md transition-shadow text-center group">
            <p className="text-4xl mb-2">📚</p>
            <p className="font-semibold group-hover:text-primary-600">Soru Bankası</p>
          </a>
        </div>

        {/* Quiz Geçmişi */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4">Son Quiz'ler</h2>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              <p className="text-4xl mb-3">🎮</p>
              <p>Henüz quiz çözmediniz</p>
              <a href="/quiz" className="btn-primary mt-4 inline-block text-sm">İlk Quiz'ini Başlat</a>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-100">
                    <th className="pb-3 font-medium">Mod</th>
                    <th className="pb-3 font-medium">Konu</th>
                    <th className="pb-3 font-medium">Skor</th>
                    <th className="pb-3 font-medium">Tarih</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map(h => (
                    <tr key={h.id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3">
                        <span className="badge bg-blue-100 text-blue-700">{h.mode}</span>
                      </td>
                      <td className="py-3 text-gray-600">{h.topic || 'Karışık'}</td>
                      <td className="py-3">
                        <span className={`font-bold ${h.percentage >= 80 ? 'text-green-600' : h.percentage >= 60 ? 'text-yellow-600' : 'text-red-500'}`}>
                          {h.correctCount}/{h.totalQuestions} ({h.percentage}%)
                        </span>
                      </td>
                      <td className="py-3 text-gray-400">
                        {new Date(h.startedAt).toLocaleDateString('tr-TR')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
