import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { PrismaService } from '../prisma/prisma.service'

interface JwtPayload {
  sub: string
  email: string
  iat: number
  exp: number
}

export interface AuthUser {
  id: string
  email: string
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET ?? '',
    })
  }

  async validate(payload: JwtPayload): Promise<AuthUser> {
    if (!payload.sub) {
      throw new UnauthorizedException()
    }

    await this.prisma.user.upsert({
      where: { id: payload.sub },
      update: {},
      create: { id: payload.sub, email: payload.email },
    })

    return { id: payload.sub, email: payload.email }
  }
}
