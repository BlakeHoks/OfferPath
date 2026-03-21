import { Module } from '@nestjs/common'
import { TelegramService } from './telegram.service'
import { TelegramController } from './telegram.controller'
import { NotificationsService } from './notifications.service'

@Module({
  controllers: [TelegramController],
  providers: [TelegramService, NotificationsService],
  exports: [TelegramService],
})
export class TelegramModule {}
