import { ApiProperty } from '@nestjs/swagger'
import { GoalType } from '@prisma/client'
import { IsEnum, IsInt, Min } from 'class-validator'

export class UpsertGoalDto {
  @ApiProperty({ enum: GoalType })
  @IsEnum(GoalType)
  type!: GoalType

  @ApiProperty({ example: 5, minimum: 1 })
  @IsInt()
  @Min(1)
  target!: number
}
