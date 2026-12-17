import { Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminOnly, type AuthUser, CurrentUser } from '../auth/auth.decorators.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import { MessageDto } from '../common/responses.dto.js';
import { OrderDetailsDto, OrderPlacedDto } from './orders.dto.js';
import { OrdersService } from './orders.service.js';

@ApiTags('Orders')
@Controller('checkout')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  async checkout(@CurrentUser() { userId }: AuthUser): Promise<OrderPlacedDto> {
    return {
      message: 'Order placed.',
      data: { orderId: await this.orders.checkout(userId) },
    };
  }

  @Get('getAll')
  @AdminOnly()
  findAll(): Promise<OrderDetailsDto[]> {
    return this.orders.findAll();
  }

  @Delete('delete/:id')
  @AdminOnly()
  async remove(@Param('id', ParseIdPipe) id: number): Promise<MessageDto> {
    await this.orders.remove(id);
    return { message: 'Order deleted.' };
  }
}
