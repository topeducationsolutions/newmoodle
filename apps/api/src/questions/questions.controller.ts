import {
  Controller, Get, Post, Put, Delete,
  Param, Body, Query, UseGuards, HttpCode, HttpStatus
} from '@nestjs/common'
import { QuestionsService } from './questions.service'
import { CreateQuestionDto } from './dto/create-question.dto'
import { UpdateQuestionDto } from './dto/update-question.dto'
import { FilterQuestionsDto } from './dto/filter-questions.dto'

@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  // GET /api/questions?topic=Algebra&difficulty=MEDIUM&source=SAT&limit=10&page=1
  @Get()
  findAll(@Query() filter: FilterQuestionsDto) {
    return this.questionsService.findAll(filter)
  }

  // GET /api/questions/topics — konu listesi
  @Get('topics')
  getTopics() {
    return this.questionsService.getTopics()
  }

  // GET /api/questions/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.questionsService.findOne(id)
  }

  // POST /api/questions
  @Post()
  create(@Body() dto: CreateQuestionDto) {
    return this.questionsService.create(dto)
  }

  // PUT /api/questions/:id
  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateQuestionDto) {
    return this.questionsService.update(id, dto)
  }

  // DELETE /api/questions/:id
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.questionsService.remove(id)
  }
}
