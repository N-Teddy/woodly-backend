import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminOnly, type AuthUser, CurrentUser } from '../auth/auth.decorators.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import { MessageDto } from '../common/responses.dto.js';
import { AddCartItemDto, CartItemDto, CartItemResponseDto, UpdateCartItemDto } from './cart.dto.js';
import { CartService } from './cart.service.js';

@ApiTags('Cart')
@Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Post('create')
  async add(
    @CurrentUser() { userId }: AuthUser,
    @Body() body: AddCartItemDto,
  ): Promise<CartItemResponseDto> {
    return {
      message: 'Cart item added.',
      data: await this.cart.add(userId, body),
    };
  }

  @Get('getAll')
  @AdminOnly()
  findAll(): Promise<CartItemDto[]> {
    return this.cart.find();
  }

  @Get('getUserCart')
  findMine(@CurrentUser() { userId }: AuthUser): Promise<CartItemDto[]> {
    return this.cart.find({ userId });
  }

  /** The cart of one user: your own, or anyone's for an admin. */
  @Get('getOne/:userId')
  findForUser(
    @CurrentUser() user: AuthUser,
    @Param('userId', ParseIdPipe) userId: number,
  ): Promise<CartItemDto[]> {
    return this.cart.findForUser(user.userId, userId);
  }

  @Put('update/:id')
  async update(
    @CurrentUser() { userId }: AuthUser,
    @Param('id', ParseIdPipe) id: number,
    @Body() { quantity }: UpdateCartItemDto,
  ): Promise<CartItemResponseDto> {
    return {
      message: 'Cart item updated.',
      data: await this.cart.update(userId, id, quantity),
    };
  }

  @Delete('delete/:id')
  async remove(
    @CurrentUser() { userId }: AuthUser,
    @Param('id', ParseIdPipe) id: number,
  ): Promise<MessageDto> {
    await this.cart.remove(userId, id);
    return { message: 'Cart item deleted.' };
  }
}
