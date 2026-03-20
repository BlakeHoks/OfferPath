import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common'
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger'
import { JwtAuthGuard } from '../auth/auth.guard'
import { CurrentUser } from '../auth/current-user.decorator'
import type { AuthUser } from '../auth/jwt.strategy'
import { ApplicationsService } from './applications.service'
import { CreateApplicationDto } from './dto/create-application.dto'
import { UpdateApplicationDto } from './dto/update-application.dto'
import { ActivityQueryDto } from './dto/activity-query.dto'

@ApiTags('applications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Get()
  findAll(@CurrentUser() user: AuthUser) {
    return this.applicationsService.findAll(user.id)
  }

  @Get('stats')
  getStats(@CurrentUser() user: AuthUser) {
    return this.applicationsService.getStats(user.id)
  }

  @Get('streak')
  getStreak(@CurrentUser() user: AuthUser) {
    return this.applicationsService.getStreak(user.id)
  }

  @Get('activity')
  getActivity(@CurrentUser() user: AuthUser, @Query() query: ActivityQueryDto) {
    return this.applicationsService.getActivity(user.id, query.days)
  }

  @Get('metrics')
  getMetrics(@CurrentUser() user: AuthUser) {
    return this.applicationsService.getMetrics(user.id)
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.applicationsService.findOne(id, user.id)
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateApplicationDto) {
    return this.applicationsService.create(user.id, dto)
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateApplicationDto,
  ) {
    return this.applicationsService.update(id, user.id, dto)
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.applicationsService.remove(id, user.id)
  }
}
