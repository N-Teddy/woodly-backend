import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, type FindOptionsWhere, Repository } from 'typeorm';
import { loaded } from '../common/loaded.js';
import { deleteOrNotFound, orNotFound } from '../common/not-found.js';
import { checkStock } from '../products/check-stock.js';
import { Product } from '../products/product.entity.js';
import { UsersService } from '../users/users.service.js';
import type { AddCartItemDto, CartItemDto } from './cart.dto.js';
import { CartItem } from './cart-item.entity.js';

function toDto(item: CartItem): CartItemDto {
  const { cartItemId, userId, productId, quantity } = item;
  const product = loaded(loaded(item, 'Product').Product, 'Images');
  return {
    cartItemId,
    userId,
    productId,
    quantity,
    productName: product.productName,
    description: product.description,
    price: product.price,
    stock: product.stock,
    Images: product.Images.map(({ imageUrl }) => ({ imageUrl })),
  };
}

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem) private readonly cartItems: Repository<CartItem>,
    private readonly dataSource: DataSource,
    private readonly users: UsersService,
  ) {}

  /** Adding a product that is already in the cart increases its quantity. */
  async add(userId: number, { productId, quantity }: AddCartItemDto): Promise<CartItemDto> {
    const { cartItemId } = await this.dataSource.transaction(async (manager) => {
      await this.users.lock(manager, userId);

      const product = orNotFound(await manager.findOneBy(Product, { productId }), 'Product');
      const item =
        (await manager.findOneBy(CartItem, { userId, productId })) ??
        manager.create(CartItem, { userId, productId, quantity: 0 });
      item.quantity += quantity;
      checkStock(product, item.quantity);

      return manager.save(item);
    });
    return this.findOwn(userId, cartItemId);
  }

  async find(where: FindOptionsWhere<CartItem> = {}): Promise<CartItemDto[]> {
    const items = await this.cartItems.find({
      where,
      relations: { Product: { Images: true } },
      order: { cartItemId: 'ASC', Product: { Images: { productImageId: 'ASC' } } },
    });
    return items.map(toDto);
  }

  async findForUser(requesterId: number, userId: number): Promise<CartItemDto[]> {
    await this.users.assertOwnerOrAdmin(requesterId, userId, 'You can only view your own cart.');
    return this.find({ userId });
  }

  async update(userId: number, cartItemId: number, quantity: number): Promise<CartItemDto> {
    const item = orNotFound(
      await this.cartItems.findOne({
        where: { cartItemId, userId },
        relations: { Product: true },
      }),
      'Cart item',
    );
    checkStock(loaded(item, 'Product').Product, quantity);

    // update(), not save(): save() would recreate an item that a checkout removed in the meantime
    await this.cartItems.update({ cartItemId }, { quantity });
    return this.findOwn(userId, cartItemId);
  }

  remove(userId: number, cartItemId: number): Promise<void> {
    return deleteOrNotFound(this.cartItems, { cartItemId, userId }, 'Cart item');
  }

  /** Another user's cart item is reported as not found. */
  private async findOwn(userId: number, cartItemId: number): Promise<CartItemDto> {
    const [item] = await this.find({ cartItemId, userId });
    return orNotFound(item ?? null, 'Cart item');
  }
}
