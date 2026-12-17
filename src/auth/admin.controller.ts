import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { SuccessDto } from '../common/responses.dto.js';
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
  @ApiCreatedResponse({ type: SuccessDto })
  async register(@Body() body: RegisterDto): Promise<SuccessDto> {
    await this.auth.register(body, 'admin');
    return { error: false, message: 'Admin registered successfully.' };
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: LoginResponseDto })
  async login(@Body() body: LoginDto): Promise<LoginResponseDto> {
    const token = await this.auth.login(body, 'admin');
    return { error: false, message: 'Login successful.', token };
  }
}
