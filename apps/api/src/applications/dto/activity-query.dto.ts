import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsInt, IsIn, IsOptional } from 'class-validator'
import { Type } from 'class-transformer'

export class ActivityQueryDto {
  @ApiPropertyOptional({ example: 30, enum: [30, 90, 180], default: 30 })
  @Type(() => Number)
  @IsInt()
  @IsIn([30, 90, 180])
  @IsOptional()
  days: number = 30
}
