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
}
