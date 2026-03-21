import { Injectable, NotFoundException } from '@nestjs/common'
import { AppStatus, Prisma } from '@prisma/client'
import { PrismaService } from '../prisma/prisma.service'
import { CreateApplicationDto } from './dto/create-application.dto'
import { UpdateApplicationDto } from './dto/update-application.dto'

const STATUS_ORDER: Record<AppStatus, number> = {
  SENT: 0,
  HR_SCREEN: 1,
  TECH_INTERVIEW: 2,
  OFFER: 3,
  REJECTED: 4,
}

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.application.findMany({
      where: { userId },
      orderBy: { appliedAt: 'desc' },
    })
  }

  async findOne(id: string, userId: string) {
    const application = await this.prisma.application.findFirst({
      where: { id, userId },
      include: { statusHistory: { orderBy: { changedAt: 'asc' } } },
    })
    if (!application) {
      throw new NotFoundException(`Application ${id} not found`)
    }
    return application
  }

  create(userId: string, dto: CreateApplicationDto) {
    return this.prisma.application.create({
      data: {
        ...dto,
        userId,
        statusHistory: {
          create: {
            status: dto.status ?? 'SENT',
            changedAt: dto.appliedAt ?? new Date(),
          },
        },
      },
    })
  }

  async update(id: string, userId: string, dto: UpdateApplicationDto) {
    const existing = await this.prisma.application.findFirst({
      where: { id, userId },
      include: { statusHistory: { orderBy: { changedAt: 'asc' } } },
    })
    if (!existing) {
      throw new NotFoundException(`Application ${id} not found`)
    }

    const statusChanged = dto.status && dto.status !== existing.status
    if (!statusChanged) {
      return this.prisma.application.update({ where: { id }, data: dto })
    }

    const newStatus = dto.status!
    const newOrder = STATUS_ORDER[newStatus]

    // Find statuses that are "after" the new status in the funnel
    const idsToDelete = existing.statusHistory
      .filter((h) => STATUS_ORDER[h.status] > newOrder)
      .map((h) => h.id)

    // Check if this status already exists in history
    const existingEntry = existing.statusHistory.find((h) => h.status === newStatus)

    return this.prisma.application.update({
      where: { id },
      data: {
        ...dto,
        statusHistory: {
          // Remove all entries for later stages
          ...(idsToDelete.length > 0 && {
            deleteMany: { id: { in: idsToDelete } },
          }),
          // Upsert the target status entry
          ...(existingEntry
            ? { update: { where: { id: existingEntry.id }, data: { changedAt: new Date() } } }
            : { create: { status: newStatus } }),
        },
      },
    })
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId)
    return this.prisma.application.delete({ where: { id } })
  }

  getStats(userId: string) {
    return this.prisma.application.groupBy({
      by: ['status'],
      where: { userId },
      _count: { status: true },
    })
  }

  async getStreak(userId: string) {
    const rows = await this.prisma.$queryRaw<{ day: Date }[]>(
      Prisma.sql`SELECT DISTINCT DATE("appliedAt") as day FROM "Application" WHERE "userId" = ${userId} ORDER BY day DESC`,
    )

    const days = rows.map((r) => r.day.toISOString().slice(0, 10))

    const today = new Date()
    const todayStr = today.toISOString().slice(0, 10)
    const yesterdayStr = new Date(Date.now() - 86400000).toISOString().slice(0, 10)

    let currentStreak = 0
    let longestStreak = 0
    let streak = 0

    // Calculate current streak (from today or yesterday backwards)
    if (days.length > 0) {
      const startIdx = days[0] === todayStr ? 0 : days[0] === yesterdayStr ? 0 : -1
      if (startIdx === 0) {
        let expected = new Date(days[0])
        for (const dayStr of days) {
          const expectedStr = expected.toISOString().slice(0, 10)
          if (dayStr === expectedStr) {
            currentStreak++
            expected = new Date(expected.getTime() - 86400000)
          } else {
            break
          }
        }
      }
    }

    // Calculate longest streak
    for (let i = 0; i < days.length; i++) {
      if (i === 0) {
        streak = 1
      } else {
        const prev = new Date(days[i - 1])
        const curr = new Date(days[i])
        const diff = (prev.getTime() - curr.getTime()) / 86400000
        streak = diff === 1 ? streak + 1 : 1
      }
      longestStreak = Math.max(longestStreak, streak)
    }

    return { currentStreak, longestStreak }
  }

  async getActivity(userId: string, days: number) {
    const startDate = new Date()
    startDate.setUTCHours(0, 0, 0, 0)
    startDate.setUTCDate(startDate.getUTCDate() - days + 1)

    const rows = await this.prisma.$queryRaw<{ day: Date; count: bigint }[]>(
      Prisma.sql`
        SELECT DATE("appliedAt") as day, COUNT(*)::bigint as count
        FROM "Application"
        WHERE "userId" = ${userId} AND "appliedAt" >= ${startDate}
        GROUP BY day
        ORDER BY day ASC
      `,
    )

    const countByDay = new Map(
      rows.map((r) => [r.day.toISOString().slice(0, 10), Number(r.count)]),
    )

    const result: { date: string; count: number }[] = []
    const cursor = new Date(startDate)
    const today = new Date()
    today.setUTCHours(23, 59, 59, 999)

    while (cursor <= today) {
      const dateStr = cursor.toISOString().slice(0, 10)
      result.push({ date: dateStr, count: countByDay.get(dateStr) ?? 0 })
      cursor.setUTCDate(cursor.getUTCDate() + 1)
    }

    return result
  }

  async getMetrics(userId: string) {
    const [total, activeCount, offerCount, avgResponse] = await Promise.all([
      this.prisma.application.count({ where: { userId } }),
      this.prisma.application.count({
        where: { userId, status: { notIn: ['OFFER', 'REJECTED'] } },
      }),
      this.prisma.application.count({
        where: { userId, status: 'OFFER' },
      }),
      this.prisma.$queryRaw<{ avg_days: number | null }[]>(
        Prisma.sql`
          SELECT AVG(EXTRACT(EPOCH FROM (sh."changedAt" - a."appliedAt")) / 86400)::float as avg_days
          FROM "status_history" sh
          JOIN "Application" a ON a.id = sh."applicationId"
          WHERE a."userId" = ${userId}
            AND sh.status != 'SENT'
            AND sh.id = (
              SELECT id FROM "status_history"
              WHERE "applicationId" = sh."applicationId" AND status != 'SENT'
              ORDER BY "changedAt" ASC
              LIMIT 1
            )
        `,
      ),
    ])

    return {
      total,
      activeCount,
      offerConversionPct: total > 0 ? Math.round((offerCount / total) * 1000) / 10 : 0,
      avgDaysToResponse: avgResponse[0]?.avg_days
        ? Math.round(avgResponse[0].avg_days * 10) / 10
        : null,
    }
  }
}
