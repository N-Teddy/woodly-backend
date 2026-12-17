import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, type FindManyOptions, Repository } from 'typeorm';
import { Product } from '../products/product.entity.js';
import { UsersService } from '../users/users.service.js';
import type {
  AddCartItemDto,
  CartItemSummaryDto,
  ImageUrlDto,
  UserCartItemDto,
} from './cart.dto.js';
import { CartItem } from './cart-item.entity.js';

const withProduct = {
  relations: { Product: { Images: true } },
  order: { cartItemId: 'ASC', Product: { Images: { productImageId: 'ASC' } } },
} satisfies FindManyOptions<CartItem>;

const imageUrls = (product: Product): ImageUrlDto[] =>
  product.Images.map(({ imageUrl }) => ({ imageUrl }));

const toSummary = (item: CartItem): CartItemSummaryDto => ({
  cartItemId: item.cartItemId,
  productId: item.productId,
  quantity: item.quantity,
  userId: item.userId,
  Product: {
    productId: item.productId,
    ProductName: item.Product.productName,
    Price: item.Product.price,
    Images: imageUrls(item.Product),
  },
});

function checkStock(product: Product, quantity: number): void {
  if (quantity > product.stock) {
    throw new BadRequestException(`Only ${product.stock} of ${product.productName} in stock.`);
  }
}

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem) private readonly cartItems: Repository<CartItem>,
    private readonly dataSource: DataSource,
    private readonly users: UsersService,
  ) {}

  /** Adding a product that is already in the cart increases its quantity. */
  async add(userId: number, { productId, quantity }: AddCartItemDto): Promise<CartItem> {
    const { cartItemId } = await this.dataSource.transaction(async (manager) => {
      await this.users.lock(manager, userId);

      const product = await manager.findOneBy(Product, { productId });
      if (!product) {
        throw new NotFoundException('Product not found.');
      }

      const item =
        (await manager.findOneBy(CartItem, { userId, productId })) ??
        manager.create(CartItem, { userId, productId, quantity: 0 });
      item.quantity += quantity;
      checkStock(product, item.quantity);

      return manager.save(item);
    });
    return this.findOwn(userId, cartItemId);
  }

  async findAll(): Promise<CartItemSummaryDto[]> {
    return (await this.cartItems.find(withProduct)).map(toSummary);
  }

  async findForUser(requesterId: number, userId: number): Promise<CartItemSummaryDto[]> {
    if (userId !== requesterId && !(await this.users.isAdmin(requesterId))) {
      throw new ForbiddenException('You can only view your own cart.');
    }
    return (await this.cartItems.find({ where: { userId }, ...withProduct })).map(toSummary);
  }

  async findMine(userId: number): Promise<UserCartItemDto[]> {
    const items = await this.cartItems.find({ where: { userId }, ...withProduct });
    return items.map(({ cartItemId, productId, quantity, Product: product }) => ({
      cartItemId,
      productId,
      quantity,
      productName: product.productName,
      description: product.description,
      price: product.price,
      stock: product.stock,
      Images: imageUrls(product),
    }));
  }

  async update(userId: number, cartItemId: number, quantity: number): Promise<CartItem> {
    const item = await this.cartItems.findOne({
      where: { cartItemId, userId },
      relations: { Product: true },
    });
    if (!item) {
      throw new NotFoundException('Cart item not found');
    }
    checkStock(item.Product, quantity);

    // update(), not save(): save() would recreate an item that a checkout removed in the meantime
    await this.cartItems.update({ cartItemId }, { quantity });
    return this.findOwn(userId, cartItemId);
  }

  async remove(userId: number, cartItemId: number): Promise<CartItem> {
    const item = await this.findOwn(userId, cartItemId);
    await this.cartItems.delete({ cartItemId });
    return item;
  }

  /** Another user's cart item is reported as not found. */
  private async findOwn(userId: number, cartItemId: number): Promise<CartItem> {
    const item = await this.cartItems.findOneBy({ cartItemId, userId });
    if (!item) {
      throw new NotFoundException('Cart item not found');
    }
    return item;
  }
}
