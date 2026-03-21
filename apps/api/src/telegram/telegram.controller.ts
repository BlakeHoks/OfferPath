import { Body, Controller, Delete, Get, Patch, Post, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { JwtAuthGuard } from '../auth/auth.guard'
import { CurrentUser } from '../auth/current-user.decorator'
import type { AuthUser } from '../auth/jwt.strategy'
import { TelegramService } from './telegram.service'
import { UpdateNotificationSettingsDto } from './dto/update-notification-settings.dto'

@ApiTags('telegram')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('telegram')
export class TelegramController {
  constructor(private readonly telegram: TelegramService) {}

  @Post('generate-link')
  @ApiOperation({ summary: 'Generate a one-time deep link for Telegram account linking' })
  generateLink(@CurrentUser() user: AuthUser) {
    return this.telegram.generateLinkToken(user.id)
  }

  @Get('status')
  @ApiOperation({ summary: 'Check whether the current user has linked their Telegram account' })
  async getStatus(@CurrentUser() user: AuthUser) {
    const linked = await this.telegram.isLinked(user.id)
    return { linked }
  }

  @Delete('unlink')
  @ApiOperation({ summary: 'Unlink the Telegram account for the current user' })
  async unlink(@CurrentUser() user: AuthUser) {
    await this.telegram.unlinkByUserId(user.id)
    return { success: true }
  }

  @Get('settings')
  @ApiOperation({ summary: 'Get notification preferences for the current user' })
  getSettings(@CurrentUser() user: AuthUser) {
    return this.telegram.getNotificationSettings(user.id)
  }

  @Patch('settings')
  @ApiOperation({ summary: 'Update notification preferences' })
  updateSettings(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateNotificationSettingsDto,
  ) {
    return this.telegram.updateNotificationSettings(user.id, dto)
  }
}
