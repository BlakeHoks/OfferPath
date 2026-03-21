import { Injectable, Logger } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { PrismaService } from '../prisma/prisma.service'
import { TelegramService } from './telegram.service'

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name)

  constructor(
    private readonly prisma: PrismaService,
    private readonly telegram: TelegramService,
  ) {}

  // ── Daily digest — every day at 09:00 ─────────────────────────

  @Cron('0 9 * * *')
  async sendDailyDigests() {
    const users = await this.prisma.user.findMany({
      where: {
        telegramChatId: { not: null },
        notifyDailyDigest: true,
      },
      select: { id: true, telegramChatId: true },
    })

    this.logger.log(`Sending daily digest to ${users.length} users`)

    for (const user of users) {
      try {
        const text = await this.buildDailyDigest(user.id)
        await this.telegram.sendMessage(user.telegramChatId!, text)
      } catch (err: unknown) {
        this.logger.error(`Failed to send digest to user ${user.id}`, err)
      }
    }
  }

  // ── Follow-up reminders — every day at 10:00 ──────────────────

  @Cron('0 10 * * *')
  async sendFollowupReminders() {
    const users = await this.prisma.user.findMany({
      where: {
        telegramChatId: { not: null },
        notifyFollowup: true,
      },
      select: { id: true, telegramChatId: true, notifyFollowupDays: true },
    })

    this.logger.log(`Checking follow-up reminders for ${users.length} users`)

    for (const user of users) {
      try {
        const threshold = new Date(Date.now() - user.notifyFollowupDays * 86_400_000)

        const staleApps = await this.prisma.application.findMany({
          where: {
            userId: user.id,
            status: { notIn: ['OFFER', 'REJECTED'] },
            statusHistory: {
              every: { changedAt: { lt: threshold } },
            },
          },
          include: {
            statusHistory: { orderBy: { changedAt: 'desc' }, take: 1 },
          },
        })

        for (const app of staleApps) {
          const lastChange = app.statusHistory[0]?.changedAt ?? app.appliedAt
          const daysStale = Math.floor((Date.now() - lastChange.getTime()) / 86_400_000)

          const text = this.buildFollowupMessage(app.company, app.position, app.status, daysStale)
          await this.telegram.sendMessage(user.telegramChatId!, text)
        }
      } catch (err: unknown) {
        this.logger.error(`Failed to send follow-up for user ${user.id}`, err)
      }
    }
  }

  // ── Goal reminder — every day at 21:00 ────────────────────────

  @Cron('0 21 * * *')
  async sendGoalReminders() {
    const users = await this.prisma.user.findMany({
      where: {
        telegramChatId: { not: null },
        notifyGoalReminder: true,
      },
      select: { id: true, telegramChatId: true },
    })

    this.logger.log(`Checking goal reminders for ${users.length} users`)

    const todayStart = new Date()
    todayStart.setUTCHours(0, 0, 0, 0)

    for (const user of users) {
      try {
        const dailyGoal = await this.prisma.goal.findFirst({
          where: { userId: user.id, type: 'DAILY' },
        })
        if (!dailyGoal) continue

        const todayCount = await this.prisma.application.count({
          where: { userId: user.id, appliedAt: { gte: todayStart } },
        })

        if (todayCount >= dailyGoal.target) continue

        const remaining = dailyGoal.target - todayCount
        const text = this.buildGoalReminderMessage(todayCount, dailyGoal.target, remaining)
        await this.telegram.sendMessage(user.telegramChatId!, text)
      } catch (err: unknown) {
        this.logger.error(`Failed to send goal reminder to user ${user.id}`, err)
      }
    }
  }

  // ── Message builders ───────────────────────────────────────────

  private async buildDailyDigest(userId: string): Promise<string> {
    const date = new Date().toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      weekday: 'long',
    })

    const text = await this.telegram.buildStatusMessage(userId)
    return `🌅 <b>Доброе утро!</b> ${date}\n\n${text}`
  }

  private buildFollowupMessage(
    company: string,
    position: string,
    status: string,
    daysStale: number,
  ): string {
    const statusLabels: Record<string, string> = {
      SENT:           'Отправлен',
      HR_SCREEN:      'HR-скрининг',
      TECH_INTERVIEW: 'Техническое интервью',
    }

    return (
      `⏰ <b>Напоминание об отклике</b>\n\n` +
      `🏢 Компания: <b>${company}</b>\n` +
      `💼 Должность: <b>${position}</b>\n` +
      `📌 Статус: ${statusLabels[status] ?? status}\n` +
      `⌛ Без активности: <b>${daysStale} ${pluralizeDays(daysStale)}</b>\n\n` +
      `Пора уточнить статус или обновить информацию в OfferPath!`
    )
  }

  private buildGoalReminderMessage(current: number, target: number, remaining: number): string {
    return (
      `🎯 <b>Напоминание о цели</b>\n\n` +
      `Сегодня вы сделали <b>${current}</b> из <b>${target}</b> ${pluralizeApplications(target)}.\n` +
      `Осталось ещё <b>${remaining}</b> — до конца дня есть время!`
    )
  }
}

function pluralizeDays(n: number): string {
  if (n % 10 === 1 && n % 100 !== 11) return 'день'
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return 'дня'
  return 'дней'
}

function pluralizeApplications(n: number): string {
  if (n % 10 === 1 && n % 100 !== 11) return 'отклик'
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return 'отклика'
  return 'откликов'
}
