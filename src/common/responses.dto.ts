import { ApiProperty } from '@nestjs/swagger';

export class MessageDto {
  @ApiProperty()
  message!: string;
}

export class SuccessDto extends MessageDto {
  @ApiProperty({ example: false })
  error!: false;
}

/** The body of every failed request. */
export class ErrorDto extends MessageDto {
  @ApiProperty({ example: true })
  error!: true;
}
