import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { JwtAuthGuard } from '../auth/auth.guard'
import { CurrentUser } from '../auth/current-user.decorator'
import type { AuthUser } from '../auth/jwt.strategy'
import { GoalsService } from './goals.service'
import { UpsertGoalDto } from './dto/upsert-goal.dto'

@ApiTags('goals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('goals')
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Get('progress')
  getProgress(@CurrentUser() user: AuthUser) {
    return this.goalsService.getProgress(user.id)
  }

  @Get()
  findAll(@CurrentUser() user: AuthUser) {
    return this.goalsService.findAll(user.id)
  }

  @Put()
  upsert(@CurrentUser() user: AuthUser, @Body() dto: UpsertGoalDto) {
    return this.goalsService.upsert(user.id, dto)
  }
}
