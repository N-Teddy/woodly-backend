import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';
import { MessageDto } from '../common/responses.dto.js';
import { ToNumber } from '../common/transforms.js';
import { CartItem } from './cart-item.entity.js';

export class UpdateCartItemDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 100 })
  @ToNumber()
  @IsInt()
  @Min(1)
  @Max(100)
  quantity!: number;
}

export class AddCartItemDto extends UpdateCartItemDto {
  @ApiProperty({ type: 'integer' })
  @ToNumber()
  @IsInt()
  productId!: number;
}

export class ImageUrlDto {
  @ApiProperty()
  imageUrl!: string;
}

/** `ProductName` and `Price` are capitalised in the API. */
export class CartProductDto {
  @ApiProperty()
  productId!: number;

  @ApiProperty()
  ProductName!: string;

  @ApiProperty({ example: '19.99' })
  Price!: string;

  @ApiProperty({ type: [ImageUrlDto] })
  Images!: ImageUrlDto[];
}

export class CartItemSummaryDto {
  @ApiProperty()
  cartItemId!: number;

  @ApiProperty()
  productId!: number;

  @ApiProperty()
  quantity!: number;

  @ApiProperty()
  userId!: number;

  @ApiProperty({ type: CartProductDto })
  Product!: CartProductDto;
}

export class UserCartItemDto {
  @ApiProperty()
  cartItemId!: number;

  @ApiProperty()
  productId!: number;

  @ApiProperty()
  quantity!: number;

  @ApiProperty()
  productName!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty({ example: '19.99' })
  price!: string;

  @ApiProperty()
  stock!: number;

  @ApiProperty({ type: [ImageUrlDto] })
  Images!: ImageUrlDto[];
}

export class CartItemDataDto extends MessageDto {
  @ApiProperty({ type: CartItem })
  data!: CartItem;
}

export class CartItemUpdatedDto extends MessageDto {
  @ApiProperty({ type: CartItem })
  cartItem!: CartItem;
}
