import { IsOptional, IsString, IsEnum, IsBoolean, IsNumberString } from 'class-validator'
import { Transform } from 'class-transformer'

export class FilterQuestionsDto {
  @IsOptional() @IsString() topic?: string
  @IsOptional() @IsString() difficulty?: string
  @IsOptional() @IsString() source?: string
  @IsOptional() @IsString() search?: string
  @IsOptional() @IsNumberString() limit?: number
  @IsOptional() @IsNumberString() page?: number

  @IsOptional()
  @Transform(({ value }) => value === 'false' ? false : true)
  isActive?: boolean = true
}
