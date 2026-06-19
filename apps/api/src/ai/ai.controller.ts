import { Controller, Post, Body, Param } from '@nestjs/common'
import { AiService } from './ai.service'

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  // POST /api/ai/hint
  @Post('hint')
  getHint(@Body() body: {
    userId: string
    questionId: string
    hintNumber: number
    language: string
  }) {
    return this.aiService.getHint(body)
  }

  // POST /api/ai/explain
  @Post('explain')
  explainAnswer(@Body() body: {
    userId: string
    questionId: string
    selectedAnswer: string
    language: string
  }) {
    return this.aiService.explainAnswer(body)
  }

  // POST /api/ai/weekly-report/:userId
  @Post('weekly-report/:userId')
  weeklyReport(@Param('userId') userId: string) {
    return this.aiService.generateWeeklyReport(userId)
  }
}
