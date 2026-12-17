import { MessageDto } from '../common/responses.dto.js';
import { IsInteger } from '../common/validation.js';

export class UpdateCartItemDto {
  @IsInteger(1, 100)
  quantity!: number;
}

export class AddCartItemDto extends UpdateCartItemDto {
  @IsInteger()
  productId!: number;
}

export class ImageUrlDto {
  imageUrl!: string;
}

/** A cart item together with the product details that the shop displays. */
export class CartItemDto {
  cartItemId!: number;
  userId!: number;
  productId!: number;
  quantity!: number;
  productName!: string;
  description!: string;
  price!: string;
  stock!: number;
  Images!: ImageUrlDto[];
}

export class CartItemResponseDto extends MessageDto {
  data!: CartItemDto;
}
