import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../common/prisma/prisma.service'
import * as bcrypt from 'bcryptjs'

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwt: JwtService,
  ) {}

  async register(dto: { email: string; name: string; password: string; role?: string }) {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email } })
    if (exists) throw new ConflictException('Email already in use')

    const hashed = await bcrypt.hash(dto.password, 10)
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        name: dto.name,
        password: hashed,
        role: (dto.role as any) || 'STUDENT',
      }
    })

    const token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role })
    return { token, user: this.safeUser(user) }
  }

  async login(dto: { email: string; password: string }) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } })
    if (!user || !user.password) throw new UnauthorizedException('Invalid credentials')

    const valid = await bcrypt.compare(dto.password, user.password)
    if (!valid) throw new UnauthorizedException('Invalid credentials')

    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastActiveAt: new Date() }
    })

    const token = this.jwt.sign({ sub: user.id, email: user.email, role: user.role })
    return { token, user: this.safeUser(user) }
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        progress: true,
        _count: { select: { attempts: true, quizSessions: true } }
      }
    })
    if (!user) throw new UnauthorizedException()
    return this.safeUser(user)
  }

  private safeUser(user: any) {
    const { password, ...safe } = user
    return safe
  }
}
