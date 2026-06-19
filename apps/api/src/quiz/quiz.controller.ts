import { Controller, Post, Get, Param, Body } from '@nestjs/common'
import { QuizService } from './quiz.service'

@Controller('quiz')
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  // POST /api/quiz/start
  @Post('start')
  start(@Body() body: {
    userId: string
    mode: string
    topic?: string
    source?: string
    count?: number
  }) {
    return this.quizService.startSession(body)
  }

  // GET /api/quiz/:sessionId
  @Get(':sessionId')
  getSession(@Param('sessionId') sessionId: string) {
    return this.quizService.getSession(sessionId)
  }

  // POST /api/quiz/:sessionId/answer
  @Post(':sessionId/answer')
  submitAnswer(
    @Param('sessionId') sessionId: string,
    @Body() body: { userId: string; questionId: string; selected: string; timeSpent?: number }
  ) {
    return this.quizService.submitAnswer(sessionId, body)
  }

  // POST /api/quiz/:sessionId/end
  @Post(':sessionId/end')
  endSession(@Param('sessionId') sessionId: string) {
    return this.quizService.endSession(sessionId)
  }

  // GET /api/quiz/history/:userId
  @Get('history/:userId')
  getHistory(@Param('userId') userId: string) {
    return this.quizService.getHistory(userId)
  }
}
