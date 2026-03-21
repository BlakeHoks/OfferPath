import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { Bot, type Context, InlineKeyboard } from 'grammy'
import { randomBytes } from 'crypto'
import { PrismaService } from '../prisma/prisma.service'
import type { UpdateNotificationSettingsDto } from './dto/update-notification-settings.dto'

const NOTIFICATION_FIELDS = {
  notifyDailyDigest: true,
  notifyGoalReminder: true,
  notifyFollowup: true,
  notifyFollowupDays: true,
} as const

const STATUS_LABEL: Record<string, string> = {
  SENT:           'Отправлен',
  HR_SCREEN:      'HR-скрининг',
  TECH_INTERVIEW: 'Техническое',
  OFFER:          'Оффер',
  REJECTED:       'Отказ',
}

@Injectable()
export class TelegramService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TelegramService.name)
  private bot: Bot | null = null

  constructor(private readonly prisma: PrismaService) {}

  onModuleInit() {
    const token = process.env.TELEGRAM_BOT_TOKEN
    if (!token) {
      this.logger.warn('TELEGRAM_BOT_TOKEN not set — Telegram bot disabled')
      return
    }
    this.bot = new Bot(token)
    this.registerHandlers(this.bot)
    this.bot.start().catch((err: unknown) => {
      this.logger.error('Failed to start Telegram bot', err)
    })
    this.logger.log('Telegram bot started')
  }

  onModuleDestroy() {
    this.bot?.stop()
  }

  // ── Bot command handlers ───────────────────────────────────────

  private registerHandlers(bot: Bot) {
    bot.command('start', (ctx) => this.handleStart(ctx))
    bot.command('status', (ctx) => this.handleStatus(ctx))
    bot.command('settings', (ctx) => this.handleSettings(ctx))
    bot.command('unlink', (ctx) => this.handleUnlink(ctx))

    bot.callbackQuery(/^toggle:(.+)$/, (ctx) => this.handleToggle(ctx))
    bot.callbackQuery(/^followup_days:(\d+)$/, (ctx) => this.handleFollowupDays(ctx))
  }

  private async handleStart(ctx: Context) {
    const chatId = ctx.chat?.id
    if (!chatId) return

    const token = ctx.match as string | undefined

    if (!token) {
      await ctx.reply(
        '👋 Привет! Я бот <b>OfferPath</b> — помогаю отслеживать поиск работы.\n\n' +
        'Чтобы привязать аккаунт, откройте настройки в OfferPath и нажмите «Подключить Telegram».',
        { parse_mode: 'HTML' },
      )
      return
    }

    const linkToken = await this.prisma.telegramLinkToken.findUnique({ where: { token } })

    if (!linkToken || linkToken.expiresAt < new Date()) {
      if (linkToken) {
        await this.prisma.telegramLinkToken.delete({ where: { token } })
      }
      await ctx.reply(
        '❌ Ссылка недействительна или истекла.\n\n' +
        'Сгенерируйте новую в настройках OfferPath.',
      )
      return
    }

    await Promise.all([
      this.prisma.user.update({
        where: { id: linkToken.userId },
        data: { telegramChatId: String(chatId) },
      }),
      this.prisma.telegramLinkToken.delete({ where: { token } }),
    ])

    await ctx.reply(
      '✅ Аккаунт успешно привязан!\n\n' +
      'Теперь я могу присылать:\n' +
      '• Ежедневный дайджест в 9:00\n' +
      '• Напоминание о цели за день в 21:00\n' +
      '• Напоминания об откликах без активности\n\n' +
      '/settings — настроить уведомления\n' +
      '/status — текущая статистика',
    )
  }

  private async handleStatus(ctx: Context) {
    const chatId = ctx.chat?.id
    if (!chatId) return

    const user = await this.prisma.user.findFirst({
      where: { telegramChatId: String(chatId) },
    })

    if (!user) {
      await ctx.reply(
        '❌ Аккаунт не привязан.\n\n' +
        'Откройте OfferPath и нажмите «Подключить Telegram» в настройках.',
      )
      return
    }

    const text = await this.buildStatusMessage(user.id)
    await ctx.reply(text, { parse_mode: 'HTML' })
  }

  private async handleUnlink(ctx: Context) {
    const chatId = ctx.chat?.id
    if (!chatId) return

    await this.prisma.user.updateMany({
      where: { telegramChatId: String(chatId) },
      data: { telegramChatId: null },
    })

    await ctx.reply('✅ Telegram-аккаунт отвязан. Уведомления отключены.')
  }

  // ── Settings (inline keyboard) ──────────────────────────────────

  private async handleSettings(ctx: Context) {
    const user = await this.findUserByChatId(ctx.chat?.id)
    if (!user) {
      await ctx.reply('❌ Аккаунт не привязан. Привяжите его в настройках OfferPath.')
      return
    }

    const text = this.buildSettingsText(user)
    const keyboard = this.buildSettingsKeyboard(user)
    await ctx.reply(text, { parse_mode: 'HTML', reply_markup: keyboard })
  }

  private async handleToggle(ctx: Context) {
    const user = await this.findUserByChatId(ctx.chat?.id)
    if (!user) {
      await ctx.answerCallbackQuery({ text: 'Аккаунт не привязан' })
      return
    }

    const field = (ctx as Context & { match: RegExpMatchArray }).match[1] as
      'notifyDailyDigest' | 'notifyGoalReminder' | 'notifyFollowup'

    if (!(field in NOTIFICATION_FIELDS)) {
      await ctx.answerCallbackQuery()
      return
    }

    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { [field]: !user[field] },
      select: { id: true, ...NOTIFICATION_FIELDS },
    })

    const text = this.buildSettingsText(updated)
    const keyboard = this.buildSettingsKeyboard(updated)
    await ctx.editMessageText(text, { parse_mode: 'HTML', reply_markup: keyboard })
    await ctx.answerCallbackQuery()
  }

  private async handleFollowupDays(ctx: Context) {
    const user = await this.findUserByChatId(ctx.chat?.id)
    if (!user) {
      await ctx.answerCallbackQuery({ text: 'Аккаунт не привязан' })
      return
    }

    const days = parseInt((ctx as Context & { match: RegExpMatchArray }).match[1], 10)
    if (![3, 5, 7, 10].includes(days)) {
      await ctx.answerCallbackQuery()
      return
    }

    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: { notifyFollowupDays: days },
      select: { id: true, ...NOTIFICATION_FIELDS },
    })

    const text = this.buildSettingsText(updated)
    const keyboard = this.buildSettingsKeyboard(updated)
    await ctx.editMessageText(text, { parse_mode: 'HTML', reply_markup: keyboard })
    await ctx.answerCallbackQuery()
  }

  private async findUserByChatId(chatId: number | undefined) {
    if (!chatId) return null
    return this.prisma.user.findFirst({
      where: { telegramChatId: String(chatId) },
      select: { id: true, ...NOTIFICATION_FIELDS },
    })
  }

  private buildSettingsText(user: {
    notifyDailyDigest: boolean
    notifyGoalReminder: boolean
    notifyFollowup: boolean
    notifyFollowupDays: number
  }): string {
    const on = '✅'
    const off = '❌'

    return (
      `⚙️ <b>Настройки уведомлений</b>\n\n` +
      `${user.notifyDailyDigest ? on : off} Ежедневный дайджест <i>(9:00)</i>\n` +
      `${user.notifyGoalReminder ? on : off} Напоминание о цели <i>(21:00)</i>\n` +
      `${user.notifyFollowup ? on : off} Неактивные отклики <i>(через ${user.notifyFollowupDays} дн.)</i>\n\n` +
      `Нажмите на кнопку чтобы включить или выключить.`
    )
  }

  private buildSettingsKeyboard(user: {
    notifyDailyDigest: boolean
    notifyGoalReminder: boolean
    notifyFollowup: boolean
    notifyFollowupDays: number
  }): InlineKeyboard {
    const check = (v: boolean) => v ? '✅' : '⬜'

    const kb = new InlineKeyboard()
      .text(`${check(user.notifyDailyDigest)} Ежедневный дайджест`, 'toggle:notifyDailyDigest')
      .row()
      .text(`${check(user.notifyGoalReminder)} Напоминание о цели`, 'toggle:notifyGoalReminder')
      .row()
      .text(`${check(user.notifyFollowup)} Неактивные отклики`, 'toggle:notifyFollowup')

    if (user.notifyFollowup) {
      const days = [3, 5, 7, 10] as const
      kb.row()
      for (const d of days) {
        const label = d === user.notifyFollowupDays ? `• ${d} дн.` : `${d} дн.`
        kb.text(label, `followup_days:${d}`)
      }
    }

    return kb
  }

  // ── Public methods ─────────────────────────────────────────────

  async sendMessage(chatId: string | number, text: string): Promise<void> {
    if (!this.bot) return
    await this.bot.api.sendMessage(chatId, text, { parse_mode: 'HTML' })
  }

  async generateLinkToken(userId: string): Promise<{ token: string; deepLink: string }> {
    await this.prisma.telegramLinkToken.deleteMany({ where: { userId } })

    const token = randomBytes(16).toString('hex')
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)

    await this.prisma.telegramLinkToken.create({ data: { token, userId, expiresAt } })

    const botUsername = process.env.TELEGRAM_BOT_USERNAME ?? ''
    return { token, deepLink: `https://t.me/${botUsername}?start=${token}` }
  }

  async isLinked(userId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { telegramChatId: true },
    })
    return !!user?.telegramChatId
  }

  async unlinkByUserId(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { telegramChatId: null },
    })
  }

  async getNotificationSettings(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: NOTIFICATION_FIELDS,
    })
    return user ?? { notifyDailyDigest: true, notifyGoalReminder: true, notifyFollowup: true, notifyFollowupDays: 7 }
  }

  async updateNotificationSettings(userId: string, dto: UpdateNotificationSettingsDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: dto,
      select: NOTIFICATION_FIELDS,
    })
  }

  // ── Message builders ───────────────────────────────────────────

  async buildStatusMessage(userId: string): Promise<string> {
    const now = new Date()
    const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
    const weekStart = new Date(todayStart)
    weekStart.setUTCDate(weekStart.getUTCDate() - ((now.getUTCDay() + 6) % 7))
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))

    const [activeStats, goals, dailyCount, weeklyCount, monthlyCount, streak] = await Promise.all([
      this.prisma.application.groupBy({
        by: ['status'],
        where: { userId, status: { notIn: ['OFFER', 'REJECTED'] } },
        _count: { status: true },
      }),
      this.prisma.goal.findMany({ where: { userId } }),
      this.prisma.application.count({ where: { userId, appliedAt: { gte: todayStart } } }),
      this.prisma.application.count({ where: { userId, appliedAt: { gte: weekStart } } }),
      this.prisma.application.count({ where: { userId, appliedAt: { gte: monthStart } } }),
      this.getStreakDays(userId),
    ])

    const activeTotal = activeStats.reduce((sum, s) => sum + s._count.status, 0)
    const goalByType = Object.fromEntries(goals.map((g) => [g.type, g.target]))

    let text = `📊 <b>Статистика</b>\n\n`

    if (streak > 0) {
      text += `🔥 Стрик: <b>${streak} ${pluralizeDays(streak)}</b>\n\n`
    }

    text += `📋 Активных откликов: <b>${activeTotal}</b>\n`
    for (const row of activeStats) {
      text += `   • ${STATUS_LABEL[row.status] ?? row.status}: ${row._count.status}\n`
    }

    text += `\n🎯 Цели:\n`
    text += `   • День: <b>${dailyCount}</b>${goalByType['DAILY'] ? ` / ${goalByType['DAILY']}` : ''}\n`
    text += `   • Неделя: <b>${weeklyCount}</b>${goalByType['WEEKLY'] ? ` / ${goalByType['WEEKLY']}` : ''}\n`
    text += `   • Месяц: <b>${monthlyCount}</b>${goalByType['MONTHLY'] ? ` / ${goalByType['MONTHLY']}` : ''}\n`

    return text
  }

  async getStreakDays(userId: string): Promise<number> {
    const rows = await this.prisma.$queryRaw<{ day: Date }[]>`
      SELECT DISTINCT DATE("appliedAt") as day
      FROM "Application"
      WHERE "userId" = ${userId}
      ORDER BY day DESC
      LIMIT 365
    `
    if (!rows.length) return 0

    const days = rows.map((r) => r.day.toISOString().slice(0, 10))
    const todayStr = new Date().toISOString().slice(0, 10)
    const yesterdayStr = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10)

    if (days[0] !== todayStr && days[0] !== yesterdayStr) return 0

    let streak = 0
    let expected = new Date(days[0])
    for (const dayStr of days) {
      if (dayStr === expected.toISOString().slice(0, 10)) {
        streak++
        expected = new Date(expected.getTime() - 86_400_000)
      } else {
        break
      }
    }
    return streak
  }
}

function pluralizeDays(n: number): string {
  if (n % 10 === 1 && n % 100 !== 11) return 'день'
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return 'дня'
  return 'дней'
}
