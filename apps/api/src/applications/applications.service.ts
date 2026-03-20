import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateApplicationDto } from './dto/create-application.dto'
import { UpdateApplicationDto } from './dto/update-application.dto'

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
    })
    if (!existing) {
      throw new NotFoundException(`Application ${id} not found`)
    }

    const statusChanged = dto.status && dto.status !== existing.status

    return this.prisma.application.update({
      where: { id },
      data: {
        ...dto,
        ...(statusChanged && {
          statusHistory: {
            create: { status: dto.status! },
          },
        }),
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
}
