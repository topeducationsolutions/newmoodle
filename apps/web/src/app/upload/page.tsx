'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { testsApi } from '@/lib/api'

const MOCK_USER_ID = 'demo-user'
const SOURCES = ['SAT', 'IB_HL', 'IB_SL', 'MYP', 'CUSTOM']

export default function UploadPage() {
  const router = useRouter()
  const [dragging, setDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [source, setSource] = useState('SAT')
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState<string[]>([])
  const [error, setError] = useState('')

  const addProgress = (msg: string) => setProgress(p => [...p, msg])

  const handleFile = (f: File) => {
    if (!f.name.endsWith('.zip')) {
      setError('Sadece .zip dosyası kabul edilir')
      return
    }
    setFile(f)
    setError('')
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [])

  const upload = async () => {
    if (!file) return
    setUploading(true)
    setProgress([])
    setError('')

    try {
      addProgress('📦 ZIP dosyası açılıyor...')
      addProgress('🔍 Görseller tespit ediliyor...')
      addProgress('☁️ Supabase Storage\'a yükleniyor...')
      addProgress('🤖 Claude Vision ile soru tipleri analiz ediliyor...')

      const result = await testsApi.upload(file, MOCK_USER_ID, source)

      addProgress(`✅ ${result.processed} soru başarıyla işlendi!`)
      addProgress(`➡️ Review ekranına yönlendiriliyorsunuz...`)

      setTimeout(() => {
        router.push(`/upload/review/${result.testId}`)
      }, 1000)

    } catch (e: any) {
      setError(e.message)
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <a href="/" className="text-gray-400 hover:text-gray-600">← Ana Sayfa</a>
          <span className="text-gray-300">|</span>
          <h1 className="text-xl font-bold">📤 Test Yükle</h1>
        </div>
      </header>

      <div className="container mx-auto px-4 py-10 max-w-2xl">
        {/* Nasıl Çalışır */}
        <div className="card mb-6 bg-primary-50 border border-primary-200">
          <h2 className="font-bold text-primary-800 mb-3">📖 Nasıl Çalışır?</h2>
          <ol className="space-y-2 text-sm text-primary-700">
            <li><span className="font-bold">1.</span> Bir klasör oluştur (ör: <code className="bg-white px-1 rounded">SAT_Test_1</code>)</li>
            <li><span className="font-bold">2.</span> İçine soru görsellerini ekle: <code className="bg-white px-1 rounded">1.png, 2.png, 3.png...</code></li>
            <li><span className="font-bold">3.</span> Klasörü ZIP'le ve buraya yükle</li>
            <li><span className="font-bold">4.</span> 🤖 AI her görseli analiz eder → MC mi SA mi otomatik algılar</li>
            <li><span className="font-bold">5.</span> Sen cevapları ekleyip onaylarsın → soru bankasına gider</li>
          </ol>
        </div>

        {/* Kaynak seçimi */}
        <div className="card mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Sınav Kaynağı</label>
          <div className="flex gap-2 flex-wrap">
            {SOURCES.map(s => (
              <button key={s}
                className={`px-4 py-2 rounded-lg border-2 font-medium text-sm transition-all ${
                  source === s ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600'
                }`}
                onClick={() => setSource(s)}>{s}</button>
            ))}
          </div>
        </div>

        {/* Drop Zone */}
        <div
          className={`card border-2 border-dashed mb-6 cursor-pointer transition-all text-center ${
            dragging ? 'border-primary-500 bg-primary-50' :
            file ? 'border-green-400 bg-green-50' :
            'border-gray-300 hover:border-primary-400'
          }`}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => document.getElementById('fileInput')?.click()}
        >
          <input
            id="fileInput"
            type="file"
            accept=".zip"
            className="hidden"
            onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
          />

          {file ? (
            <div className="py-8">
              <p className="text-4xl mb-3">📦</p>
              <p className="font-semibold text-green-700 text-lg">{file.name}</p>
              <p className="text-sm text-gray-500 mt-1">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
              <button
                className="mt-3 text-sm text-red-400 hover:text-red-600"
                onClick={e => { e.stopPropagation(); setFile(null) }}>
                ✕ Kaldır
              </button>
            </div>
          ) : (
            <div className="py-12">
              <p className="text-5xl mb-4">📂</p>
              <p className="text-lg font-semibold text-gray-700">ZIP dosyasını buraya sürükle</p>
              <p className="text-sm text-gray-500 mt-2">veya tıklayarak seç</p>
              <p className="text-xs text-gray-400 mt-4">Desteklenen: .zip (içinde PNG/JPG görseller)</p>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
        )}

        {/* Progress */}
        {progress.length > 0 && (
          <div className="card mb-4 bg-gray-50">
            <div className="space-y-1">
              {progress.map((p, i) => (
                <p key={i} className="text-sm text-gray-700">{p}</p>
              ))}
            </div>
            {uploading && progress.length < 5 && (
              <div className="mt-3 flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-600" />
                <span className="text-sm text-gray-500">İşleniyor...</span>
              </div>
            )}
          </div>
        )}

        <button
          className="btn-primary w-full py-4 text-lg"
          onClick={upload}
          disabled={!file || uploading}
        >
          {uploading ? '⏳ Yükleniyor ve analiz ediliyor...' : '🚀 Yükle ve Analiz Et'}
        </button>

        {/* Geçmiş testler */}
        <div className="mt-8">
          <a href="/upload/tests" className="text-sm text-primary-600 hover:underline">
            → Yüklediğim testleri gör
          </a>
        </div>
      </div>
    </div>
  )
}
