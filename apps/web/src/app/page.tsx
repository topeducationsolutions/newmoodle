import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-700 to-primary-500">
      <div className="container mx-auto px-4 py-20 text-center text-white">
        {/* Logo */}
        <div className="mb-8">
          <span className="text-6xl">📐</span>
          <h1 className="text-5xl font-bold mt-4">PEI</h1>
          <p className="text-xl mt-2 text-primary-100">Personal Education Infrastructure</p>
        </div>

        {/* Tagline */}
        <p className="text-2xl font-light mb-12 max-w-2xl mx-auto text-primary-50">
          AI destekli SAT & IB matematik hazırlık platformu.<br/>
          <span className="font-semibold">Öğren. Pratik yap. Başar.</span>
        </p>

        {/* CTA */}
        <div className="flex gap-4 justify-center flex-wrap">
          <Link href="/question-bank"
            className="bg-white text-primary-700 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-primary-50 transition-colors shadow-lg">
            📚 Soru Bankası
          </Link>
          <Link href="/quiz"
            className="bg-primary-500 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-primary-400 transition-colors border border-primary-300 shadow-lg">
            🎯 Quiz Başlat
          </Link>
          <Link href="/dashboard"
            className="bg-transparent text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white/10 transition-colors border border-white/50">
            📊 Dashboard
          </Link>
          <Link href="/upload"
            className="bg-transparent text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white/10 transition-colors border border-white/50">
            📤 Test Yükle
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 mt-20 max-w-lg mx-auto">
          {[
            { num: '54+', label: 'SAT Sorusu' },
            { num: 'AI', label: 'Claude Tutor' },
            { num: '4', label: 'Quiz Modu' },
          ].map(stat => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold">{stat.num}</div>
              <div className="text-primary-200 text-sm mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
