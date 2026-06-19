import { Controller, Post, Get, Body, Param } from '@nestjs/common'
import { AuthService } from './auth.service'

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  register(@Body() body: { email: string; name: string; password: string; role?: string }) {
    return this.authService.register(body)
  }

  @Post('login')
  login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body)
  }

  @Get('me/:userId')
  me(@Param('userId') userId: string) {
    return this.authService.me(userId)
  }
}
