import { NestFactory } from '@nestjs/core'
import { ValidationPipe } from '@nestjs/common'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  // Global validation
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
  }))

  // CORS - Next.js frontend
  app.enableCors({
    origin: [
      'http://localhost:3000',
      'https://topeducationsolutions.com',
      process.env.NEXT_PUBLIC_APP_URL || '',
    ].filter(Boolean),
    credentials: true,
  })

  // Global prefix
  app.setGlobalPrefix('api')

  const port = process.env.PORT || 3001
  await app.listen(port)
  console.log(`🚀 PEI API running on port ${port}`)
}

bootstrap()
