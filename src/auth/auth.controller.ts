import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MessageDto } from '../common/responses.dto.js';
import { Public } from './auth.decorators.js';
import { LoginDto, LoginResponseDto, RegisterDto } from './auth.dto.js';
import { AuthService } from './auth.service.js';

@ApiTags('Auth')
@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  async register(@Body() body: RegisterDto): Promise<MessageDto> {
    await this.auth.register(body, 'user');
    return { message: 'User registered successfully.' };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: LoginDto): Promise<LoginResponseDto> {
    return { message: 'Login successful.', token: await this.auth.login(body) };
  }
}
