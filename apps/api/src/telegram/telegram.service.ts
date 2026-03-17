import { Injectable, Logger, OnModuleInit } from '@nestjs/common'
import { Telegraf } from 'telegraf'

@Injectable()
export class TelegramService implements OnModuleInit {
  private readonly logger = new Logger(TelegramService.name)
  private bot: Telegraf | null = null

  onModuleInit() {
    const token = process.env.TELEGRAM_BOT_TOKEN
    if (!token) {
      this.logger.warn('TELEGRAM_BOT_TOKEN not set — Telegram bot disabled')
      return
    }
    this.bot = new Telegraf(token)
    this.bot.launch().catch((err: unknown) => {
      this.logger.error('Failed to launch Telegram bot', err)
    })
    this.logger.log('Telegram bot started')
  }

  async sendMessage(chatId: string, text: string): Promise<void> {
    if (!this.bot) return
    await this.bot.telegram.sendMessage(chatId, text, { parse_mode: 'HTML' })
  }
}
