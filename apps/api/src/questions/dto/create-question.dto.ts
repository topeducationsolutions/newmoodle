import { IsString, IsOptional, IsEnum, IsArray } from 'class-validator'

export enum QuestionTypeEnum { MULTIPLE_CHOICE = 'MULTIPLE_CHOICE', SHORT_ANSWER = 'SHORT_ANSWER' }
export enum DifficultyEnum { EASY = 'EASY', MEDIUM = 'MEDIUM', HARD = 'HARD' }
export enum SourceEnum { SAT = 'SAT', IB_HL = 'IB_HL', IB_SL = 'IB_SL', MYP = 'MYP', CUSTOM = 'CUSTOM' }

export class CreateQuestionDto {
  @IsOptional() @IsEnum(QuestionTypeEnum) type?: QuestionTypeEnum  // default: MULTIPLE_CHOICE
  @IsString() textEN: string
  @IsOptional() @IsString() textTR?: string
  @IsOptional() @IsString() formula?: string
  @IsOptional() @IsString() imageUrl?: string
  @IsOptional() options?: any   // MC: [{letter, text}] | Short answer: null/undefined
  @IsString() answer: string    // MC: "A" | Short: "42"
  @IsOptional() @IsString() explanation?: string
  @IsOptional() @IsString() explanationTR?: string
  @IsString() topic: string
  @IsOptional() @IsString() subtopic?: string
  @IsOptional() @IsEnum(DifficultyEnum) difficulty?: DifficultyEnum
  @IsOptional() @IsEnum(SourceEnum) source?: SourceEnum
  @IsOptional() @IsArray() tags?: string[]
  @IsOptional() @IsString() createdBy?: string
}
