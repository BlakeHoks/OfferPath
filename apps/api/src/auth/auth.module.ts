import { Module } from '@nestjs/common'
import { PassportModule } from '@nestjs/passport'
import { JwtStrategy } from './jwt.strategy'
import { PrismaModule } from '../prisma/prisma.module'

@Module({
  imports: [PassportModule, PrismaModule],
  providers: [JwtStrategy],
  exports: [JwtStrategy],
})
export class AuthModule {}
