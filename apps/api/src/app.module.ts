import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { ScheduleModule } from '@nestjs/schedule'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { ApplicationsModule } from './applications/applications.module'
import { GoalsModule } from './goals/goals.module'
import { TelegramModule } from './telegram/telegram.module'
import { ProfileModule } from './profile/profile.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    ApplicationsModule,
    GoalsModule,
    TelegramModule,
    ProfileModule,
  ],
})
export class AppModule {}
