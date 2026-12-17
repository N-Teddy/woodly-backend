import { ApiProperty } from '@nestjs/swagger';
import { IsByteLength, IsEmail, Matches, MaxLength, MinLength } from 'class-validator';
import { SuccessDto } from '../common/responses.dto.js';

const IsNotBlank = () => Matches(/\S/, { message: '$property must not be blank' });

export class LoginDto {
  @ApiProperty({ example: 'ada@example.com' })
  @IsNotBlank()
  email!: string;

  @ApiProperty()
  @IsNotBlank()
  password!: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'Ada' })
  @IsNotBlank()
  @MaxLength(255)
  firstName!: string;

  @ApiProperty({ example: 'Lovelace' })
  @IsNotBlank()
  @MaxLength(255)
  lastName!: string;

  @ApiProperty({ example: 'ada@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '+237600000000' })
  @IsNotBlank()
  @MaxLength(255)
  phone!: string;

  @ApiProperty({ minLength: 8, description: 'At most 72 bytes; bcrypt ignores the rest' })
  @IsNotBlank()
  @MinLength(8)
  @IsByteLength(0, 72)
  password!: string;
}

export class LoginResponseDto extends SuccessDto {
  @ApiProperty()
  token!: string;
}
