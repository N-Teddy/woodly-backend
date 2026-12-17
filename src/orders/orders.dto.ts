import { MessageDto } from '../common/responses.dto.js';
import { Order } from './order.entity.js';
import type { OrderItem } from './order-item.entity.js';

export class OrderDetailsDto extends Order {
  override OrderItems!: OrderItem[];
}

export class PlacedOrderDto {
  orderId!: number;
}

export class OrderPlacedDto extends MessageDto {
  data!: PlacedOrderDto;
}
