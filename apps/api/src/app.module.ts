import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { ThrottlerModule } from '@nestjs/throttler'
import { PrismaModule } from './common/prisma/prisma.module'
import { QuestionsModule } from './questions/questions.module'
import { AuthModule } from './auth/auth.module'
import { QuizModule } from './quiz/quiz.module'
import { AiModule } from './ai/ai.module'
import { TestsModule } from './tests/tests.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    // Rate limiting (free tier protection)
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 60,  // 60 req/min
    }]),

    PrismaModule,
    QuestionsModule,
    AuthModule,
    QuizModule,
    AiModule,
    TestsModule,
  ],
})
export class AppModule {}
