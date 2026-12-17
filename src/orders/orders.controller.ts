import { Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AdminOnly, type AuthUser, CurrentUser } from '../auth/auth.decorators.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import { MessageDto } from '../common/responses.dto.js';
import { Order } from './order.entity.js';
import { OrderPlacedDto } from './orders.dto.js';
import { OrdersService } from './orders.service.js';

@ApiTags('Orders')
@Controller('checkout')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  @ApiCreatedResponse({ type: OrderPlacedDto })
  async checkout(@CurrentUser() { userId }: AuthUser): Promise<OrderPlacedDto> {
    return {
      message: 'Order placed successfully',
      orderId: await this.orders.checkout(userId),
    };
  }

  @Get('getAll')
  @AdminOnly()
  @ApiOkResponse({ type: [Order] })
  findAll(): Promise<Order[]> {
    return this.orders.findAll();
  }

  @Delete('delete/:id')
  @AdminOnly()
  @ApiOkResponse({ type: MessageDto })
  async remove(@Param('id', ParseIdPipe) id: number): Promise<MessageDto> {
    await this.orders.remove(id);
    return { message: 'Order deleted successfully' };
  }
}
