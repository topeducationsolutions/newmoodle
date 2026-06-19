import { Injectable, BadRequestException } from '@nestjs/common'
import Anthropic from '@anthropic-ai/sdk'
import { PrismaService } from '../common/prisma/prisma.service'

const AI_LIMITS = {
  STUDENT: { hints: 20, explanations: 50 },
  TEACHER: { hints: 100, explanations: 200 },
}

@Injectable()
export class AiService {
  private client: Anthropic

  constructor(private prisma: PrismaService) {
    this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  }

  // ─── HINT ─────────────────────────────────────────────
  async getHint(params: {
    userId: string
    questionId: string
    hintNumber: number   // 1, 2, veya 3
    language: string     // "TR" | "EN"
  }) {
    const { userId, questionId, hintNumber, language } = params

    // Günlük limit kontrolü
    await this.checkLimit(userId, 'hint')

    const question = await this.prisma.question.findUnique({ where: { id: questionId } })
    if (!question) throw new BadRequestException('Question not found')

    const user = await this.prisma.user.findUnique({ where: { id: userId } })

    const isTR = language === 'TR'
    const questionText = isTR && question.textTR ? question.textTR : question.textEN

    const systemPrompt = isTR ? `
Sen PEI platformunda uzman bir matematik öğretmenisin.
Öğrenci seviyesi: ${user?.level || 'SAT'}
Konu: ${question.topic} - ${question.subtopic || ''}
Soru: ${questionText}
Doğru cevap: ${question.answer} (ASLA doğrudan söyleme!)

Kurallar:
- Cevabı asla direkt verme
- Socratic yöntemle düşündür
- İpucu ${hintNumber}/3 — ${hintNumber === 3 ? 'son ipucunda yaklaş ama tam verme' : 'genel yönlendir'}
- Matematiksel ifadeleri backtick içinde yaz
- Kısa ve net ol (max 3 cümle)
- Türkçe yanıt ver
` : `
You are an expert math tutor on the PEI platform.
Student level: ${user?.level || 'SAT'}
Topic: ${question.topic} - ${question.subtopic || ''}
Question: ${questionText}
Correct answer: ${question.answer} (NEVER reveal this directly!)

Rules:
- Never give the answer directly
- Use the Socratic method
- This is hint ${hintNumber}/3 — ${hintNumber === 3 ? 'get close but not explicit' : 'give general direction'}
- Write math in backticks
- Be concise (max 3 sentences)
- Respond in English
`

    const message = await this.client.messages.create({
      model: 'claude-haiku-4-5-20251001', // Ucuz model hints için
      max_tokens: 200,
      system: systemPrompt,
      messages: [{ role: 'user', content: `İpucu ${hintNumber} ver` }]
    })

    // Kullanımı logla
    await this.logUsage(userId, 'hint', (message.usage?.input_tokens || 0) + (message.usage?.output_tokens || 0))

    return {
      hint: (message.content[0] as any).text,
      hintNumber,
      remaining: 3 - hintNumber,
    }
  }

  // ─── EXPLANATION ──────────────────────────────────────
  async explainAnswer(params: {
    userId: string
    questionId: string
    selectedAnswer: string
    language: string
  }) {
    const { userId, questionId, selectedAnswer, language } = params

    await this.checkLimit(userId, 'explanation')

    const question = await this.prisma.question.findUnique({ where: { id: questionId } })
    if (!question) throw new BadRequestException('Question not found')

    const isTR = language === 'TR'
    const questionText = isTR && question.textTR ? question.textTR : question.textEN
    const existingExplanation = isTR && question.explanationTR ? question.explanationTR : question.explanation

    const prompt = isTR ? `
Soru: ${questionText}
Öğrencinin seçtiği cevap: ${selectedAnswer}
Doğru cevap: ${question.answer}
Mevcut açıklama: ${existingExplanation || 'yok'}

Lütfen şunları yap:
1. Öğrencinin neden yanlış yaptığını açıkla (${selectedAnswer} neden yanlış)
2. Adım adım doğru çözümü göster
3. Aklında kalacak bir kural veya ipucu ver

Türkçe, öğrenci dostu bir dille anlat.
` : `
Question: ${questionText}
Student's answer: ${selectedAnswer}
Correct answer: ${question.answer}
Existing explanation: ${existingExplanation || 'none'}

Please:
1. Explain why the student was wrong (why ${selectedAnswer} is incorrect)
2. Show the correct solution step by step
3. Give a memorable rule or tip

Explain in a student-friendly way in English.
`

    const message = await this.client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 500,
      messages: [{ role: 'user', content: prompt }]
    })

    await this.logUsage(userId, 'explanation', (message.usage?.input_tokens || 0) + (message.usage?.output_tokens || 0))

    return {
      explanation: (message.content[0] as any).text,
      correctAnswer: question.answer,
    }
  }

  // ─── WEEKLY REPORT ────────────────────────────────────
  async generateWeeklyReport(userId: string) {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)

    const [attempts, progress, user] = await Promise.all([
      this.prisma.quizAttempt.findMany({
        where: { userId, createdAt: { gte: weekAgo } },
        include: { question: { select: { topic: true, difficulty: true } } }
      }),
      this.prisma.progress.findMany({ where: { userId } }),
      this.prisma.user.findUnique({ where: { id: userId } }),
    ])

    if (attempts.length === 0) {
      return { message: 'No activity this week', report: null }
    }

    // İstatistik hesapla
    const total = attempts.length
    const correct = attempts.filter(a => a.correct).length
    const byTopic: Record<string, { correct: number; total: number }> = {}
    attempts.forEach(a => {
      const t = a.question.topic
      if (!byTopic[t]) byTopic[t] = { correct: 0, total: 0 }
      byTopic[t].total++
      if (a.correct) byTopic[t].correct++
    })

    const weak = Object.entries(byTopic).filter(([_, v]) => v.total > 2 && (v.correct / v.total) < 0.6)
    const strong = Object.entries(byTopic).filter(([_, v]) => v.total > 2 && (v.correct / v.total) > 0.85)

    const prompt = `
Student: ${user?.name}
Level: ${user?.level || 'SAT'}
Week summary: ${correct}/${total} correct (${Math.round(correct/total*100)}%)
Weak topics: ${weak.map(([t]) => t).join(', ') || 'none'}
Strong topics: ${strong.map(([t]) => t).join(', ') || 'none'}

Write a short motivational weekly report in Turkish (3-4 sentences):
1. Acknowledge their effort
2. Highlight what they did well
3. Suggest what to focus on next week
4. Give a specific study tip for their weak topic
`

    const message = await this.client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }]
    })

    return {
      stats: { total, correct, percentage: Math.round(correct/total*100), byTopic },
      weakTopics: weak.map(([t]) => t),
      strongTopics: strong.map(([t]) => t),
      report: (message.content[0] as any).text,
    }
  }

  // ─── HELPERS ──────────────────────────────────────────
  private async checkLimit(userId: string, type: 'hint' | 'explanation') {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const count = await this.prisma.aiUsageLog.count({
      where: { userId, type, createdAt: { gte: today } }
    })

    const limits: Record<string, number> = AI_LIMITS.STUDENT
    if (count >= limits[`${type}s`]) {
      throw new BadRequestException(`Daily ${type} limit reached (${limits[`${type}s`]}/day)`)
    }
  }

  private async logUsage(userId: string, type: string, tokens: number) {
    await this.prisma.aiUsageLog.create({
      data: { userId, type, tokens }
    })
  }
}
