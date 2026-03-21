import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { UpdateProfileDto } from './dto/update-profile.dto'

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { positions: true, onboardingCompleted: true },
    })
    return {
      positions: user?.positions ?? [],
      onboardingCompleted: user?.onboardingCompleted ?? false,
    }
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const positions = dto.positions
      .map((p) => p.trim())
      .filter((p) => p.length > 0)
      .slice(0, 3)

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: { positions },
      select: { positions: true },
    })
    return { positions: user.positions }
  }

  async completeOnboarding(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { onboardingCompleted: true },
    })
  }
}
