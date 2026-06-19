import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../common/prisma/prisma.service'
import { CreateQuestionDto } from './dto/create-question.dto'
import { UpdateQuestionDto } from './dto/update-question.dto'
import { FilterQuestionsDto } from './dto/filter-questions.dto'

@Injectable()
export class QuestionsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filter: FilterQuestionsDto) {
    const {
      topic, difficulty, source, search,
      limit = 20, page = 1, isActive = true
    } = filter

    const where: any = { isActive }

    if (topic) where.topic = topic
    if (difficulty) where.difficulty = difficulty
    if (source) where.source = source
    if (search) {
      where.OR = [
        { textEN: { contains: search, mode: 'insensitive' } },
        { textTR: { contains: search, mode: 'insensitive' } },
        { tags: { has: search } },
      ]
    }

    const [questions, total] = await Promise.all([
      this.prisma.question.findMany({
        where,
        take: Number(limit),
        skip: (Number(page) - 1) * Number(limit),
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          textEN: true,
          textTR: true,
          formula: true,
          imageUrl: true,
          options: true,
          topic: true,
          subtopic: true,
          difficulty: true,
          source: true,
          tags: true,
          createdAt: true,
          // answer ve explanation quiz dışında dönme
        }
      }),
      this.prisma.question.count({ where }),
    ])

    return {
      data: questions,
      meta: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      }
    }
  }

  async findOne(id: string, includeAnswer = false) {
    const question = await this.prisma.question.findUnique({
      where: { id },
    })
    if (!question) throw new NotFoundException(`Question ${id} not found`)

    if (!includeAnswer) {
      const { answer, explanation, explanationTR, ...rest } = question
      return rest
    }
    return question
  }

  async findForQuiz(params: {
    topic?: string
    difficulty?: string
    source?: string
    count?: number
    excludeIds?: string[]
  }) {
    const { topic, difficulty, source, count = 10, excludeIds = [] } = params

    const where: any = { isActive: true }
    if (topic) where.topic = topic
    if (difficulty) where.difficulty = difficulty
    if (source) where.source = source
    if (excludeIds.length > 0) {
      where.id = { notIn: excludeIds }
    }

    // Rastgele soru seçimi
    const total = await this.prisma.question.count({ where })
    const skip = Math.max(0, Math.floor(Math.random() * (total - count)))

    return this.prisma.question.findMany({
      where,
      take: count,
      skip,
      // Quiz için tüm alanlar gerekli
    })
  }

  async getTopics() {
    const topics = await this.prisma.question.groupBy({
      by: ['topic', 'source'],
      where: { isActive: true },
      _count: { id: true },
      orderBy: { topic: 'asc' },
    })

    return topics.map(t => ({
      topic: t.topic,
      source: t.source,
      count: t._count.id,
    }))
  }

  async create(dto: CreateQuestionDto) {
    return this.prisma.question.create({ data: dto })
  }

  async update(id: string, dto: UpdateQuestionDto) {
    await this.findOne(id)
    return this.prisma.question.update({ where: { id }, data: dto })
  }

  async remove(id: string) {
    await this.findOne(id)
    // Soft delete
    return this.prisma.question.update({
      where: { id },
      data: { isActive: false }
    })
  }
}
