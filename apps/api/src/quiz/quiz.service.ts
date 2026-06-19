import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common'
import { PrismaService } from '../common/prisma/prisma.service'
import { QuestionsService } from '../questions/questions.service'

@Injectable()
export class QuizService {
  constructor(
    private prisma: PrismaService,
    private questionsService: QuestionsService,
  ) {}

  async startSession(params: {
    userId: string
    mode: string
    topic?: string
    source?: string
    count?: number
  }) {
    const { userId, mode, topic, source, count = 10 } = params

    // Kullanıcı için soruları seç
    const questions = await this.questionsService.findForQuiz({
      topic,
      source,
      count: Math.min(count, 30), // max 30 soru
    })

    if (questions.length === 0) {
      throw new BadRequestException('No questions found for given criteria')
    }

    // Session oluştur
    const session = await this.prisma.quizSession.create({
      data: {
        userId,
        mode: mode as any,
        topic,
        source: source as any,
        totalQuestions: questions.length,
        items: {
          create: questions.map((q, idx) => ({
            questionId: q.id,
            order: idx,
          }))
        }
      },
      include: { items: { include: { question: true } } }
    })

    // İlk soruyu döndür (cevap olmadan)
    const firstQuestion = questions[0]
    const { answer, explanation, explanationTR, ...safeQuestion } = firstQuestion

    return {
      sessionId: session.id,
      mode: session.mode,
      totalQuestions: session.totalQuestions,
      currentIndex: 0,
      question: safeQuestion,
    }
  }

  async getSession(sessionId: string) {
    const session = await this.prisma.quizSession.findUnique({
      where: { id: sessionId },
      include: {
        items: {
          include: { question: true },
          orderBy: { order: 'asc' }
        },
        attempts: true,
      }
    })
    if (!session) throw new NotFoundException('Session not found')
    return session
  }

  async submitAnswer(sessionId: string, params: {
    userId: string
    questionId: string
    selected: string
    timeSpent?: number
  }) {
    const { userId, questionId, selected, timeSpent } = params

    // Tam soruyu al (cevap dahil)
    const question = await this.prisma.question.findUnique({ where: { id: questionId } })
    if (!question) throw new NotFoundException('Question not found')

    // Short answer: büyük/küçük harf ve boşluk farkı gözetme
    const correct = question.type === 'SHORT_ANSWER'
      ? question.answer.trim().toLowerCase() === selected.trim().toLowerCase()
      : question.answer === selected

    // Cevabı kaydet
    const attempt = await this.prisma.quizAttempt.create({
      data: {
        userId,
        questionId,
        sessionId,
        selected,
        correct,
        timeSpent,
      }
    })

    // Session correct count güncelle
    if (correct) {
      await this.prisma.quizSession.update({
        where: { id: sessionId },
        data: { correctCount: { increment: 1 } }
      })
    }

    // Progress güncelle
    await this.updateProgress(userId, question.topic, question.source as any, correct)

    // Sonraki soruyu bul
    const session = await this.prisma.quizSession.findUnique({
      where: { id: sessionId },
      include: {
        items: { orderBy: { order: 'asc' } },
        attempts: true,
      }
    })

    const answeredIds = session!.attempts.map(a => a.questionId)
    const nextItem = session!.items.find(item => !answeredIds.includes(item.questionId))

    let nextQuestion = null
    if (nextItem) {
      const q = await this.prisma.question.findUnique({ where: { id: nextItem.questionId } })
      if (q) {
        const { answer: a, explanation: e, explanationTR: et, ...safeQ } = q
        nextQuestion = safeQ
      }
    }

    return {
      correct,
      correctAnswer: question.answer,
      explanation: correct ? null : question.explanation, // Yanlışsa açıklama ver
      nextQuestion,
      isComplete: !nextQuestion,
      currentScore: {
        correct: session!.correctCount + (correct ? 1 : 0),
        total: answeredIds.length + 1,
      }
    }
  }

  async endSession(sessionId: string) {
    const session = await this.prisma.quizSession.update({
      where: { id: sessionId },
      data: { completedAt: new Date() },
      include: { attempts: { include: { question: true } } }
    })

    // Konu bazlı performans
    const byTopic: Record<string, { correct: number; total: number }> = {}
    for (const attempt of session.attempts) {
      const t = attempt.question.topic
      if (!byTopic[t]) byTopic[t] = { correct: 0, total: 0 }
      byTopic[t].total++
      if (attempt.correct) byTopic[t].correct++
    }

    const total = session.attempts.length
    const correct = session.correctCount
    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0
    const estimatedSAT = this.estimateSATScore(percentage)

    return {
      sessionId,
      score: { correct, total, percentage },
      estimatedSATScore: estimatedSAT,
      byTopic,
      completedAt: session.completedAt,
    }
  }

  async getHistory(userId: string) {
    const sessions = await this.prisma.quizSession.findMany({
      where: { userId, completedAt: { not: null } },
      orderBy: { startedAt: 'desc' },
      take: 20,
      select: {
        id: true,
        mode: true,
        topic: true,
        totalQuestions: true,
        correctCount: true,
        startedAt: true,
        completedAt: true,
      }
    })

    return sessions.map(s => ({
      ...s,
      percentage: s.totalQuestions > 0
        ? Math.round((s.correctCount / s.totalQuestions) * 100)
        : 0
    }))
  }

  private async updateProgress(userId: string, topic: string, source: any, correct: boolean) {
    await this.prisma.progress.upsert({
      where: { userId_topic_source: { userId, topic, source } },
      update: {
        total: { increment: 1 },
        correct: correct ? { increment: 1 } : undefined,
      },
      create: {
        userId,
        topic,
        source,
        total: 1,
        correct: correct ? 1 : 0,
      }
    })
  }

  // Basit SAT puan tahmini (raw score → scaled)
  private estimateSATScore(percentage: number): number {
    if (percentage >= 95) return 800
    if (percentage >= 85) return 750
    if (percentage >= 75) return 700
    if (percentage >= 65) return 650
    if (percentage >= 55) return 600
    if (percentage >= 45) return 550
    if (percentage >= 35) return 500
    return 450
  }
}
