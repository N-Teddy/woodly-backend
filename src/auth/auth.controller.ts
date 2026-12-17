import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { SuccessDto } from '../common/responses.dto.js';
import { Public } from './auth.decorators.js';
import { LoginDto, LoginResponseDto, RegisterDto } from './auth.dto.js';
import { AuthService } from './auth.service.js';

@ApiTags('Auth')
@Public()
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  @ApiCreatedResponse({ type: SuccessDto })
  async register(@Body() body: RegisterDto): Promise<SuccessDto> {
    await this.auth.register(body, 'user');
    return { error: false, message: 'User registered successfully.' };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ type: LoginResponseDto })
  async login(@Body() body: LoginDto): Promise<LoginResponseDto> {
    return { error: false, message: 'Login successful.', token: await this.auth.login(body) };
  }
}
