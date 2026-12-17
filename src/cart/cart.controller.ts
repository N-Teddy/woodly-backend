import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AdminOnly, type AuthUser, CurrentUser } from '../auth/auth.decorators.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import {
  AddCartItemDto,
  CartItemDataDto,
  CartItemSummaryDto,
  CartItemUpdatedDto,
  UpdateCartItemDto,
  UserCartItemDto,
} from './cart.dto.js';
import { CartService } from './cart.service.js';

@ApiTags('Cart')
@Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Post('create')
  @ApiCreatedResponse({ type: CartItemDataDto })
  async add(
    @CurrentUser() { userId }: AuthUser,
    @Body() body: AddCartItemDto,
  ): Promise<CartItemDataDto> {
    return {
      message: 'Cart item added successfully',
      data: await this.cart.add(userId, body),
    };
  }

  @Get('getAll')
  @AdminOnly()
  @ApiOkResponse({ type: [CartItemSummaryDto] })
  findAll(): Promise<CartItemSummaryDto[]> {
    return this.cart.findAll();
  }

  @Get('getUserCart')
  @ApiOkResponse({ type: [UserCartItemDto] })
  findMine(@CurrentUser() { userId }: AuthUser): Promise<UserCartItemDto[]> {
    return this.cart.findMine(userId);
  }

  /** The cart of one user: your own, or anyone's for an admin. */
  @Get('getOne/:userId')
  @ApiOkResponse({ type: [CartItemSummaryDto] })
  findForUser(
    @CurrentUser() user: AuthUser,
    @Param('userId', ParseIdPipe) userId: number,
  ): Promise<CartItemSummaryDto[]> {
    return this.cart.findForUser(user.userId, userId);
  }

  @Put('update/:id')
  @ApiOkResponse({ type: CartItemUpdatedDto })
  async update(
    @CurrentUser() { userId }: AuthUser,
    @Param('id', ParseIdPipe) id: number,
    @Body() { quantity }: UpdateCartItemDto,
  ): Promise<CartItemUpdatedDto> {
    return {
      message: 'Cart updated successfully',
      cartItem: await this.cart.update(userId, id, quantity),
    };
  }

  @Delete('delete/:id')
  @ApiOkResponse({ type: CartItemDataDto })
  async remove(
    @CurrentUser() { userId }: AuthUser,
    @Param('id', ParseIdPipe) id: number,
  ): Promise<CartItemDataDto> {
    return {
      message: 'Cart item deleted successfully',
      data: await this.cart.remove(userId, id),
    };
  }
}
