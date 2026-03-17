import { ApiPropertyOptional } from '@nestjs/swagger'
import { AppStatus } from '@prisma/client'
import { IsEnum, IsOptional, IsString, IsUrl, MinLength } from 'class-validator'

export class UpdateApplicationDto {
  @ApiPropertyOptional({ example: 'Google' })
  @IsString()
  @MinLength(1)
  @IsOptional()
  company?: string

  @ApiPropertyOptional({ example: 'Senior Frontend Developer' })
  @IsString()
  @MinLength(1)
  @IsOptional()
  position?: string

  @ApiPropertyOptional({ enum: AppStatus })
  @IsEnum(AppStatus)
  @IsOptional()
  status?: AppStatus

  @ApiPropertyOptional()
  @IsUrl()
  @IsOptional()
  link?: string

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string
}
