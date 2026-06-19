'use client'

import { useState, useEffect, useCallback } from 'react'
import { questionsApi } from '@/lib/api'

const TOPICS = ['Algebra', 'Quadratics', 'Geometry', 'Statistics', 'Ratios & Proportions', 'Exponents & Radicals', 'Systems of Equations', 'Word Problems', 'Advanced Math', 'Trigonometry']
const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD']
const SOURCES = ['SAT', 'IB_HL', 'IB_SL', 'MYP', 'CUSTOM']

function DifficultyBadge({ d }: { d: string }) {
  const map: Record<string, string> = { EASY: 'badge-easy', MEDIUM: 'badge-medium', HARD: 'badge-hard' }
  const labels: Record<string, string> = { EASY: 'Kolay', MEDIUM: 'Orta', HARD: 'Zor' }
  return <span className={map[d] || 'badge'}>{labels[d] || d}</span>
}

function QuestionCard({ q, onClick }: { q: any; onClick: () => void }) {
  return (
    <div className="card hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex gap-2 flex-wrap">
          <DifficultyBadge d={q.difficulty} />
          <span className="badge bg-blue-100 text-blue-700">{q.source}</span>
          <span className="badge bg-gray-100 text-gray-700">{q.topic}</span>
          {q.subtopic && <span className="badge bg-gray-50 text-gray-500">{q.subtopic}</span>}
        </div>
      </div>
      <p className="text-gray-800 font-medium line-clamp-2">{q.textEN}</p>
      {q.textTR && <p className="text-gray-500 text-sm mt-1 line-clamp-1">{q.textTR}</p>}
      <div className="mt-3 grid grid-cols-2 gap-1">
        {q.options?.map((opt: any) => (
          <div key={opt.letter} className="text-sm text-gray-600 flex gap-1">
            <span className="font-semibold text-gray-400">{opt.letter}.</span>
            <span className="truncate">{opt.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function QuestionModal({ q, onClose }: { q: any; onClose: () => void }) {
  if (!q) return null
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-2">
            <DifficultyBadge d={q.difficulty} />
            <span className="badge bg-blue-100 text-blue-700">{q.source}</span>
            <span className="badge bg-gray-100 text-gray-700">{q.topic}</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>

        <p className="text-gray-900 font-semibold text-lg mb-2">{q.textEN}</p>
        {q.textTR && <p className="text-gray-600 text-sm mb-4 italic">{q.textTR}</p>}

        <div className="space-y-2 mb-4">
          {q.options?.map((opt: any) => (
            <div key={opt.letter}
              className="flex gap-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
              <span className="font-bold text-primary-600 w-6">{opt.letter}</span>
              <span className="text-gray-700">{opt.text}</span>
            </div>
          ))}
        </div>

        {q.tags?.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            {q.tags.map((tag: string) => (
              <span key={tag} className="badge bg-gray-100 text-gray-600 text-xs">{tag}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Soru Ekle Formu ─────────────────────────────────────────────
const EMPTY_FORM = {
  type: 'MULTIPLE_CHOICE',
  textEN: '', textTR: '', formula: '', imageUrl: '',
  options: [
    { letter: 'A', text: '' }, { letter: 'B', text: '' },
    { letter: 'C', text: '' }, { letter: 'D', text: '' }
  ],
  answer: '', explanation: '', explanationTR: '',
  topic: '', subtopic: '', difficulty: 'MEDIUM', source: 'SAT', tags: '',
}

function AddQuestionModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (key: string, val: any) => setForm(f => ({ ...f, [key]: val }))
  const setOpt = (i: number, val: string) => {
    const opts = [...form.options]
    opts[i] = { ...opts[i], text: val }
    setForm(f => ({ ...f, options: opts }))
  }

  const save = async () => {
    if (!form.textEN || !form.answer || !form.topic) {
      setError('Soru metni, cevap ve konu zorunlu')
      return
    }
    setSaving(true)
    try {
      await questionsApi.create({
        ...form,
        options: form.type === 'MULTIPLE_CHOICE' ? form.options : undefined,
        tags: form.tags ? form.tags.split(',').map((t: string) => t.trim()) : [],
      })
      onSaved()
      onClose()
    } catch (e: any) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const isMC = form.type === 'MULTIPLE_CHOICE'

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl my-4" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">➕ Yeni Soru Ekle</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>

        {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

        <div className="space-y-4">
          {/* Soru tipi */}
          <div className="flex gap-3">
            {['MULTIPLE_CHOICE', 'SHORT_ANSWER'].map(t => (
              <button key={t}
                className={`flex-1 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                  form.type === t ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600'
                }`}
                onClick={() => set('type', t)}>
                {t === 'MULTIPLE_CHOICE' ? '🔤 Çoktan Seçmeli (A/B/C/D)' : '✏️ Kısa Cevap'}
              </button>
            ))}
          </div>

          {/* Soru metni */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Soru (İngilizce) *</label>
            <textarea rows={3} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Question text..." value={form.textEN} onChange={e => set('textEN', e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Soru (Türkçe)</label>
            <textarea rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Türkçe soru metni..." value={form.textTR} onChange={e => set('textTR', e.target.value)} />
          </div>

          {/* Formül */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Formül / Ek bilgi</label>
            <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="f(x) = 2x + 1" value={form.formula} onChange={e => set('formula', e.target.value)} />
          </div>

          {/* Görsel URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Görsel URL (PDF'den kesen görsel)</label>
            <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="https://..." value={form.imageUrl} onChange={e => set('imageUrl', e.target.value)} />
          </div>

          {/* MC seçenekleri */}
          {isMC && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Seçenekler</label>
              <div className="space-y-2">
                {form.options.map((opt, i) => (
                  <div key={opt.letter} className="flex gap-2 items-center">
                    <span className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center font-bold text-gray-600 text-sm">{opt.letter}</span>
                    <input className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder={`${opt.letter} şıkkı...`} value={opt.text} onChange={e => setOpt(i, e.target.value)} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cevap */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {isMC ? 'Doğru Şık *' : 'Doğru Cevap *'}
            </label>
            {isMC ? (
              <div className="flex gap-2">
                {['A','B','C','D'].map(l => (
                  <button key={l}
                    className={`w-10 h-10 rounded-lg font-bold transition-all ${
                      form.answer === l ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    onClick={() => set('answer', l)}>{l}</button>
                ))}
              </div>
            ) : (
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Örn: 42 veya x = 3" value={form.answer} onChange={e => set('answer', e.target.value)} />
            )}
          </div>

          {/* Açıklama */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Çözüm Açıklaması</label>
            <textarea rows={2} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="Adım adım çözüm..." value={form.explanation} onChange={e => set('explanation', e.target.value)} />
          </div>

          {/* Meta */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Konu *</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={form.topic} onChange={e => set('topic', e.target.value)}>
                <option value="">Seç...</option>
                {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alt Konu</label>
              <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Örn: Factoring" value={form.subtopic} onChange={e => set('subtopic', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Zorluk</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                <option value="EASY">Kolay</option>
                <option value="MEDIUM">Orta</option>
                <option value="HARD">Zor</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kaynak</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                value={form.source} onChange={e => set('source', e.target.value)}>
                {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Etiketler (virgülle ayır)</label>
            <input className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              placeholder="linear, equation, word problem" value={form.tags} onChange={e => set('tags', e.target.value)} />
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button className="btn-secondary flex-1" onClick={onClose}>İptal</button>
          <button className="btn-primary flex-1" onClick={save} disabled={saving}>
            {saving ? 'Kaydediliyor...' : '💾 Kaydet'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function QuestionBankPage() {
  const [questions, setQuestions] = useState<any[]>([])
  const [meta, setMeta] = useState({ total: 0, totalPages: 1 })
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<any>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [filters, setFilters] = useState({ topic: '', difficulty: '', source: '', search: '', page: 1 })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params: Record<string, any> = { limit: 12, page: filters.page }
      if (filters.topic) params.topic = filters.topic
      if (filters.difficulty) params.difficulty = filters.difficulty
      if (filters.source) params.source = filters.source
      if (filters.search) params.search = filters.search

      const res = await questionsApi.list(params)
      setQuestions(res.data)
      setMeta(res.meta)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { load() }, [load])

  const setFilter = (key: string, value: string) =>
    setFilters(f => ({ ...f, [key]: value, page: 1 }))

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a href="/" className="text-gray-400 hover:text-gray-600">← Ana Sayfa</a>
            <span className="text-gray-300">|</span>
            <h1 className="text-xl font-bold text-gray-900">📚 Soru Bankası</h1>
            <span className="badge bg-primary-100 text-primary-700">{meta.total} soru</span>
          </div>
          <div className="flex gap-2">
            <button className="btn-secondary text-sm" onClick={() => setShowAddForm(true)}>➕ Soru Ekle</button>
            <a href="/quiz" className="btn-primary text-sm">🎯 Quiz Başlat</a>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Filters */}
        <div className="card mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="🔍 Soru ara..."
              className="col-span-2 md:col-span-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filters.search}
              onChange={e => setFilter('search', e.target.value)}
            />
            <select
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filters.topic}
              onChange={e => setFilter('topic', e.target.value)}
            >
              <option value="">Tüm Konular</option>
              {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filters.difficulty}
              onChange={e => setFilter('difficulty', e.target.value)}
            >
              <option value="">Tüm Zorluklar</option>
              {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <select
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              value={filters.source}
              onChange={e => setFilter('source', e.target.value)}
            >
              <option value="">Tüm Kaynaklar</option>
              {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          {(filters.topic || filters.difficulty || filters.source || filters.search) && (
            <button
              className="mt-3 text-sm text-gray-500 hover:text-red-500"
              onClick={() => setFilters({ topic: '', difficulty: '', source: '', search: '', page: 1 })}
            >
              ✕ Filtreleri temizle
            </button>
          )}
        </div>

        {/* Questions Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
          </div>
        ) : questions.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p className="text-4xl mb-4">🔍</p>
            <p className="text-lg">Soru bulunamadı</p>
            <p className="text-sm">Filtreleri değiştirmeyi dene</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {questions.map(q => (
                <QuestionCard key={q.id} q={q} onClick={() => setSelected(q)} />
              ))}
            </div>

            {/* Pagination */}
            {meta.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <button
                  className="btn-secondary text-sm"
                  disabled={filters.page <= 1}
                  onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}
                >
                  ← Önceki
                </button>
                <span className="flex items-center px-4 text-sm text-gray-600">
                  {filters.page} / {meta.totalPages}
                </span>
                <button
                  className="btn-secondary text-sm"
                  disabled={filters.page >= meta.totalPages}
                  onClick={() => setFilters(f => ({ ...f, page: f.page + 1 }))}
                >
                  Sonraki →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Question Detail Modal */}
      <QuestionModal q={selected} onClose={() => setSelected(null)} />

      {/* Add Question Modal */}
      {showAddForm && (
        <AddQuestionModal
          onClose={() => setShowAddForm(false)}
          onSaved={() => { setShowAddForm(false); load() }}
        />
      )}
    </div>
  )
}
