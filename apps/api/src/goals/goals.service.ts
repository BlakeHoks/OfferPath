import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { UpsertGoalDto } from './dto/upsert-goal.dto'

@Injectable()
export class GoalsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.goal.findMany({ where: { userId } })
  }

  upsert(userId: string, dto: UpsertGoalDto) {
    return this.prisma.goal.upsert({
      where: { userId_type: { userId, type: dto.type } },
      update: { target: dto.target },
      create: { userId, type: dto.type, target: dto.target },
    })
  }

  async getProgress(userId: string) {
    const now = new Date()
    const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
    const weekStart = new Date(todayStart)
    weekStart.setUTCDate(weekStart.getUTCDate() - ((now.getUTCDay() + 6) % 7))
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))

    const [goals, dailyCount, weeklyCount, monthlyCount] = await Promise.all([
      this.prisma.goal.findMany({ where: { userId } }),
      this.prisma.application.count({ where: { userId, createdAt: { gte: todayStart } } }),
      this.prisma.application.count({ where: { userId, createdAt: { gte: weekStart } } }),
      this.prisma.application.count({ where: { userId, createdAt: { gte: monthStart } } }),
    ])

    const goalByType = Object.fromEntries(goals.map((g) => [g.type, g.target]))
    return [
      { type: 'DAILY' as const,   current: dailyCount,   target: goalByType['DAILY']   ?? null },
      { type: 'WEEKLY' as const,  current: weeklyCount,  target: goalByType['WEEKLY']  ?? null },
      { type: 'MONTHLY' as const, current: monthlyCount, target: goalByType['MONTHLY'] ?? null },
    ]
  }
}
