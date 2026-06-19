import {
  Controller, Post, Get, Put, Param, Body,
  UploadedFile, UseInterceptors, Query
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { TestsService } from './tests.service'

@Controller('tests')
export class TestsController {
  constructor(private readonly testsService: TestsService) {}

  // POST /api/tests/upload
  // Multipart: file (ZIP), userId, source
  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: { userId: string; source?: string }
  ) {
    return this.testsService.uploadZip(file, body.userId, body.source)
  }

  // GET /api/tests — öğretmenin testleri
  @Get()
  list(@Query('userId') userId: string) {
    return this.testsService.listTests(userId)
  }

  // GET /api/tests/:id — test + pending sorular
  @Get(':id')
  getTest(@Param('id') id: string) {
    return this.testsService.getTest(id)
  }

  // PUT /api/tests/:testId/questions/:questionId — pending soruyu güncelle
  @Put(':testId/questions/:questionId')
  updatePending(
    @Param('testId') testId: string,
    @Param('questionId') questionId: string,
    @Body() body: {
      type: string
      answer: string
      explanation?: string
      topic: string
      subtopic?: string
      difficulty: string
      tags?: string[]
    }
  ) {
    return this.testsService.updatePending(questionId, body)
  }

  // POST /api/tests/:id/finalize — onaylananları Question tablosuna yaz
  @Post(':id/finalize')
  finalize(
    @Param('id') id: string,
    @Body() body: { userId: string; source?: string }
  ) {
    return this.testsService.finalizeTest(id, body.userId, body.source)
  }

  // POST /api/tests/:testId/questions/:questionId/skip
  @Post(':testId/questions/:questionId/skip')
  skip(@Param('questionId') questionId: string) {
    return this.testsService.skipPending(questionId)
  }
}
