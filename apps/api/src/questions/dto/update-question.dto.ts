import { PartialType } from '@nestjs/common'
import { CreateQuestionDto } from './create-question.dto'
import { IsOptional, IsBoolean } from 'class-validator'

export class UpdateQuestionDto extends PartialType(CreateQuestionDto) {
  @IsOptional() @IsBoolean() isActive?: boolean
}
