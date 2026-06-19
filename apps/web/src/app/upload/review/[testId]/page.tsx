'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { testsApi } from '@/lib/api'

const TOPICS = ['Algebra', 'Quadratics', 'Geometry', 'Statistics', 'Ratios & Proportions',
  'Exponents & Radicals', 'Systems of Equations', 'Word Problems', 'Advanced Math', 'Trigonometry']

const MOCK_USER_ID = 'demo-user'

export default function ReviewPage() {
  const params = useParams()
  const router = useRouter()
  const testId = params.testId as string

  const [test, setTest] = useState<any>(null)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [forms, setForms] = useState<Record<string, any>>({})
  const [saving, setSaving] = useState(false)
  const [finalizing, setFinalizing] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    testsApi.get(testId).then(data => {
      setTest(data)
      // Her pending soru için form başlat (AI tespitini default olarak kullan)
      const initForms: Record<string, any> = {}
      for (const pq of data.pending) {
        initForms[pq.id] = {
          type: pq.detectedType || 'MULTIPLE_CHOICE',
          answer: '',
          explanation: '',
          topic: '',
          subtopic: '',
          difficulty: 'MEDIUM',
          tags: [],
          status: pq.status,
          // AI tarafından tespit edilenler
          detectedOpts: pq.detectedOpts,
          detectedText: pq.detectedText,
        }
      }
      setForms(initForms)
    })
  }, [testId])

  if (!test) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
    </div>
  )

  const pending = test.pending
  const current = pending[currentIdx]
  const form = forms[current?.id] || {}
  const setForm = (key: string, val: any) =>
    setForms(f => ({ ...f, [current.id]: { ...f[current.id], [key]: val } }))

  const totalPending = pending.length
  const reviewed = Object.values(forms).filter((f: any) => f.answer && f.topic && f.status !== 'SKIPPED').length

  const saveAndNext = async () => {
    if (!form.answer || !form.topic) {
      alert('Cevap ve konu zorunlu')
      return
    }
    setSaving(true)
    try {
      await testsApi.updatePending(testId, current.id, {
        type: form.type,
        answer: form.answer,
        explanation: form.explanation,
        topic: form.topic,
        subtopic: form.subtopic,
        difficulty: form.difficulty,
        tags: form.tags,
      })
      setForms(f => ({ ...f, [current.id]: { ...f[current.id], _saved: true } }))
      if (currentIdx < totalPending - 1) setCurrentIdx(i => i + 1)
    } finally {
      setSaving(false)
    }
  }

  const skip = async () => {
    await testsApi.skip(testId, current.id)
    setForms(f => ({ ...f, [current.id]: { ...f[current.id], status: 'SKIPPED' } }))
    if (currentIdx < totalPending - 1) setCurrentIdx(i => i + 1)
  }

  const finalize = async () => {
    setFinalizing(true)
    try {
      const result = await testsApi.finalize(testId, MOCK_USER_ID, test.source)
      setDone(true)
      setTimeout(() => router.push('/question-bank'), 2000)
    } finally {
      setFinalizing(false)
    }
  }

  if (done) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-6xl mb-4">🎉</p>
        <p className="text-2xl font-bold">Sorular soru bankasına eklendi!</p>
        <p className="text-gray-500 mt-2">Yönlendiriliyorsunuz...</p>
      </div>
    </div>
  )

  if (!current) return null

  const isMC = form.type === 'MULTIPLE_CHOICE'

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="font-bold text-gray-900">📋 {test.name}</h1>
            <p className="text-xs text-gray-500">
              Soru {currentIdx + 1}/{totalPending} • {reviewed} onaylandı
            </p>
          </div>
          <div className="flex gap-2">
            <button
              className="btn-secondary text-sm"
              onClick={finalize}
              disabled={finalizing || reviewed === 0}
            >
              {finalizing ? '⏳...' : `✅ Bitir & Kaydet (${reviewed})`}
            </button>
          </div>
        </div>
        {/* Progress bar */}
        <div className="h-1 bg-gray-100">
          <div className="h-1 bg-primary-500 transition-all"
            style={{ width: `${((currentIdx + 1) / totalPending) * 100}%` }} />
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Sol: Görsel */}
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <span className="font-semibold text-gray-700">Soru {current.order}</span>
              <div className="flex gap-2">
                {/* AI tespiti badge */}
                {current.detectedType && (
                  <span className={`badge text-xs ${
                    current.detectedType === 'MULTIPLE_CHOICE'
                      ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
                  }`}>
                    🤖 {current.detectedType === 'MULTIPLE_CHOICE' ? 'MC' : 'SA'} (AI)
                  </span>
                )}
                {forms[current.id]?._saved && (
                  <span className="badge bg-green-100 text-green-700">✅ Kaydedildi</span>
                )}
                {forms[current.id]?.status === 'SKIPPED' && (
                  <span className="badge bg-gray-100 text-gray-500">⏭️ Atlandı</span>
                )}
              </div>
            </div>

            {/* Görsel */}
            <div className="bg-gray-50 rounded-xl overflow-hidden min-h-48 flex items-center justify-center">
              <img
                src={current.imageUrl}
                alt={`Soru ${current.order}`}
                className="max-w-full max-h-96 object-contain"
                onError={e => (e.currentTarget.style.display = 'none')}
              />
            </div>

            {/* AI'ın okuduğu metin */}
            {current.detectedText && (
              <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-xs font-semibold text-amber-700 mb-1">🤖 AI'ın okuduğu metin:</p>
                <p className="text-sm text-amber-800">{current.detectedText}</p>
              </div>
            )}

            {/* Navigasyon */}
            <div className="flex gap-2 mt-4">
              <button className="btn-secondary text-sm flex-1"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx(i => i - 1)}>← Önceki</button>
              <button className="btn-secondary text-sm flex-1"
                disabled={currentIdx === totalPending - 1}
                onClick={() => setCurrentIdx(i => i + 1)}>Sonraki →</button>
            </div>

            {/* Mini thumbnail listesi */}
            <div className="mt-4 flex gap-1 flex-wrap">
              {pending.map((pq: any, i: number) => {
                const f = forms[pq.id] || {}
                const isApproved = f._saved
                const isSkipped = f.status === 'SKIPPED'
                const isCurrent = i === currentIdx
                return (
                  <button key={pq.id}
                    onClick={() => setCurrentIdx(i)}
                    className={`w-8 h-8 rounded text-xs font-bold transition-all ${
                      isCurrent ? 'bg-primary-600 text-white' :
                      isApproved ? 'bg-green-100 text-green-700' :
                      isSkipped ? 'bg-gray-100 text-gray-400' :
                      'bg-gray-200 text-gray-600 hover:bg-gray-300'
                    }`}>
                    {pq.order}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Sağ: Form */}
          <div className="space-y-4">

            {/* Soru tipi */}
            <div className="card">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Soru Tipi</label>
              <div className="flex gap-2">
                {['MULTIPLE_CHOICE', 'SHORT_ANSWER'].map(t => (
                  <button key={t}
                    className={`flex-1 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                      form.type === t
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 text-gray-600'
                    }`}
                    onClick={() => setForm('type', t)}>
                    {t === 'MULTIPLE_CHOICE' ? '🔤 Çoktan Seçmeli' : '✏️ Kısa Cevap'}
                  </button>
                ))}
              </div>
            </div>

            {/* Cevap */}
            <div className="card">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                {isMC ? 'Doğru Şık *' : 'Doğru Cevap *'}
              </label>

              {isMC ? (
                <div>
                  <div className="flex gap-2 mb-3">
                    {['A','B','C','D'].map(l => (
                      <button key={l}
                        className={`flex-1 py-3 rounded-lg font-bold text-lg transition-all ${
                          form.answer === l
                            ? 'bg-green-500 text-white shadow-md'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                        onClick={() => setForm('answer', l)}>{l}</button>
                    ))}
                  </div>
                  {/* AI'dan gelen seçenekler */}
                  {form.detectedOpts && (
                    <div className="space-y-1">
                      {form.detectedOpts.map((opt: any) => (
                        <div key={opt.letter}
                          className={`flex gap-2 p-2 rounded text-sm cursor-pointer transition-all ${
                            form.answer === opt.letter ? 'bg-green-50 border border-green-300' : 'bg-gray-50'
                          }`}
                          onClick={() => setForm('answer', opt.letter)}>
                          <span className="font-bold text-gray-500 w-5">{opt.letter}</span>
                          <span className="text-gray-700">{opt.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <input
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Örn: 42 veya x = 3"
                  value={form.answer || ''}
                  onChange={e => setForm('answer', e.target.value)}
                />
              )}
            </div>

            {/* Konu ve Zorluk */}
            <div className="card">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Konu *</label>
                  <select
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    value={form.topic || ''}
                    onChange={e => setForm('topic', e.target.value)}>
                    <option value="">Seç...</option>
                    {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Zorluk</label>
                  <select
                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                    value={form.difficulty || 'MEDIUM'}
                    onChange={e => setForm('difficulty', e.target.value)}>
                    <option value="EASY">Kolay</option>
                    <option value="MEDIUM">Orta</option>
                    <option value="HARD">Zor</option>
                  </select>
                </div>
              </div>
              <div className="mt-3">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Açıklama / Çözüm</label>
                <textarea rows={2}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Adım adım çözüm..."
                  value={form.explanation || ''}
                  onChange={e => setForm('explanation', e.target.value)}
                />
              </div>
            </div>

            {/* Aksiyonlar */}
            <div className="flex gap-3">
              <button className="btn-secondary flex-1 py-3 text-red-500 hover:bg-red-50"
                onClick={skip}>⏭️ Atla</button>
              <button className="btn-primary flex-1 py-3"
                onClick={saveAndNext}
                disabled={saving}>
                {saving ? '⏳...' : currentIdx < totalPending - 1 ? '💾 Kaydet & Sonraki' : '💾 Kaydet'}
              </button>
            </div>

            {/* Bitir */}
            {reviewed > 0 && (
              <button
                className="w-full py-3 rounded-xl bg-green-600 text-white font-semibold hover:bg-green-700 transition-colors"
                onClick={finalize}
                disabled={finalizing}>
                {finalizing ? '⏳ Kaydediliyor...' : `🎯 ${reviewed} Soruyu Soru Bankasına Ekle`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
