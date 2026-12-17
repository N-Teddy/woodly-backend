import { ApiProperty } from '@nestjs/swagger';
import { IsByteLength, IsEmail, MaxLength, MinLength } from 'class-validator';
import { MessageDto } from '../common/responses.dto.js';
import { IsText } from '../common/validation.js';

export class LoginDto {
  @ApiProperty({ example: 'ada@example.com' })
  @IsText()
  email!: string;

  @IsText()
  password!: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'Ada' })
  @IsText()
  @MaxLength(255)
  firstName!: string;

  @ApiProperty({ example: 'Lovelace' })
  @IsText()
  @MaxLength(255)
  lastName!: string;

  @ApiProperty({ example: 'ada@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '+237600000000' })
  @IsText()
  @MaxLength(255)
  phone!: string;

  @ApiProperty({ minLength: 8, description: 'At most 72 bytes; bcrypt ignores the rest' })
  @IsText()
  @MinLength(8)
  @IsByteLength(0, 72)
  password!: string;
}

export class LoginResponseDto extends MessageDto {
  token!: string;
}
