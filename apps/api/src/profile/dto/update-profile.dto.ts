import { ApiProperty } from '@nestjs/swagger'
import { IsArray, IsString, ArrayMaxSize, MaxLength } from 'class-validator'

export class UpdateProfileDto {
  @ApiProperty({ type: [String], maxItems: 3, example: ['Frontend Developer', 'React Developer'] })
  @IsArray()
  @ArrayMaxSize(3)
  @IsString({ each: true })
  @MaxLength(100, { each: true })
  positions: string[]
}
