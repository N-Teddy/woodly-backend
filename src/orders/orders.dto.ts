import { ApiProperty } from '@nestjs/swagger';
import { MessageDto } from '../common/responses.dto.js';

export class OrderPlacedDto extends MessageDto {
  @ApiProperty()
  orderId!: number;
}
