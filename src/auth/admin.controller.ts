import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MessageDto } from '../common/responses.dto.js';
import { AdminOnly, Public } from './auth.decorators.js';
import { LoginDto, LoginResponseDto, RegisterDto } from './auth.dto.js';
import { AuthService } from './auth.service.js';

@ApiTags('Admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly auth: AuthService) {}

  /** Only an admin can create another admin; woodly.sql explains how to create the first one. */
  @Post('register')
  @AdminOnly()
  async register(@Body() body: RegisterDto): Promise<MessageDto> {
    await this.auth.register(body, 'admin');
    return { message: 'Admin registered successfully.' };
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  async login(@Body() body: LoginDto): Promise<LoginResponseDto> {
    const token = await this.auth.login(body, 'admin');
    return { message: 'Login successful.', token };
  }
}
