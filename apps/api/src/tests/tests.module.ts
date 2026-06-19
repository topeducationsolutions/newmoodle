import { Module } from '@nestjs/common'
import { MulterModule } from '@nestjs/platform-express'
import { memoryStorage } from 'multer'
import { TestsController } from './tests.controller'
import { TestsService } from './tests.service'

@Module({
  imports: [
    MulterModule.register({ storage: memoryStorage() }),
  ],
  controllers: [TestsController],
  providers: [TestsService],
})
export class TestsModule {}
