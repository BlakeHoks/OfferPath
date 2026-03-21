import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger'
import { JwtAuthGuard } from '../auth/auth.guard'
import { CurrentUser } from '../auth/current-user.decorator'
import type { AuthUser } from '../auth/jwt.strategy'
import { ProfileService } from './profile.service'
import { UpdateProfileDto } from './dto/update-profile.dto'

@ApiTags('profile')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user profile' })
  getProfile(@CurrentUser() user: AuthUser) {
    return this.profileService.getProfile(user.id)
  }

  @Patch()
  @ApiOperation({ summary: 'Update target positions (max 3)' })
  updateProfile(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.profileService.updateProfile(user.id, dto)
  }

  @Patch('onboarding-complete')
  @ApiOperation({ summary: 'Mark onboarding as completed' })
  completeOnboarding(@CurrentUser() user: AuthUser) {
    return this.profileService.completeOnboarding(user.id)
  }
}
