import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import type { UserType } from '../users/user.entity.js';
import { UsersService } from '../users/users.service.js';
import type { LoginDto, RegisterDto } from './auth.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register(
    { firstName, lastName, email, phone, password }: RegisterDto,
    userType: UserType,
  ): Promise<void> {
    await this.users.create({
      firstName,
      lastName,
      email,
      phone,
      userType,
      password: await bcrypt.hash(password, 10),
    });
  }

  async login({ email, password }: LoginDto, requiredType?: UserType): Promise<string> {
    const user = await this.users.findByEmail(email);

    if (
      !user ||
      !(await bcrypt.compare(password, user.password)) ||
      (requiredType && user.userType !== requiredType)
    ) {
      throw new BadRequestException('Invalid email or password.');
    }

    const { userId, firstName, lastName } = user;
    return this.jwt.signAsync({ userId, firstName, lastName });
  }
}
