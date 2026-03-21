import { IsBoolean, IsIn, IsOptional } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'

export class UpdateNotificationSettingsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  notifyDailyDigest?: boolean

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  notifyGoalReminder?: boolean

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  notifyFollowup?: boolean

  @ApiPropertyOptional({ enum: [3, 5, 7, 10] })
  @IsOptional()
  @IsIn([3, 5, 7, 10])
  notifyFollowupDays?: number
}
