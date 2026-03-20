import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { AppStatus } from '@prisma/client'
import { IsDateString, IsEnum, IsOptional, IsString, IsUrl, MinLength } from 'class-validator'

export class CreateApplicationDto {
  @ApiProperty({ example: 'Google' })
  @IsString()
  @MinLength(1)
  company!: string

  @ApiProperty({ example: 'Senior Frontend Developer' })
  @IsString()
  @MinLength(1)
  position!: string

  @ApiPropertyOptional({ enum: AppStatus, default: AppStatus.SENT })
  @IsEnum(AppStatus)
  @IsOptional()
  status?: AppStatus

  @ApiPropertyOptional({ example: 'https://jobs.google.com/...' })
  @IsUrl()
  @IsOptional()
  link?: string

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string

  @ApiPropertyOptional({ example: '2026-03-20T00:00:00.000Z' })
  @IsDateString()
  @IsOptional()
  appliedAt?: string
}
