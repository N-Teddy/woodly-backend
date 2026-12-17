import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Repository } from 'typeorm';
import { CartItem } from '../cart/cart-item.entity.js';
import { loaded } from '../common/loaded.js';
import { deleteOrNotFound } from '../common/not-found.js';
import { checkStock } from '../products/check-stock.js';
import { Product } from '../products/product.entity.js';
import { UsersService } from '../users/users.service.js';
import { Order } from './order.entity.js';
import { OrderItem } from './order-item.entity.js';
import type { OrderDetailsDto } from './orders.dto.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private readonly orders: Repository<Order>,
    private readonly dataSource: DataSource,
    private readonly users: UsersService,
  ) {}

  /**
   * Turn the user's cart into an order. Everything happens in one transaction, so a
   * failure leaves the cart, the stock and the orders as they were.
   */
  checkout(userId: number): Promise<number> {
    return this.dataSource.transaction(async (manager) => {
      await this.users.lock(manager, userId);

      const cartItems = await manager.findBy(CartItem, { userId });
      if (cartItems.length === 0) {
        throw new BadRequestException('Your cart is empty.');
      }

      // Locked in id order so that two checkouts cannot deadlock
      const products = await manager.find(Product, {
        where: { productId: In(cartItems.map((item) => item.productId)) },
        order: { productId: 'ASC' },
        lock: { mode: 'for_no_key_update' },
      });
      const productsById = new Map(products.map((product) => [product.productId, product]));

      const lines = cartItems.map(({ productId, quantity }) => {
        const product = productsById.get(productId);
        if (!product) {
          throw new BadRequestException('A product in your cart is no longer available.');
        }
        checkStock(product, quantity);
        return { productId, quantity, price: product.price };
      });

      const total = lines.reduce((sum, line) => sum + line.quantity * Number(line.price), 0);
      const { orderId } = await manager.save(Order, { userId, total: total.toFixed(2) });
      await manager.insert(
        OrderItem,
        lines.map((line) => ({ ...line, orderId, userId })),
      );

      for (const { productId, quantity } of lines) {
        await manager.decrement(Product, { productId }, 'stock', quantity);
      }
      await manager.delete(CartItem, { userId });

      return orderId;
    });
  }

  async findAll(): Promise<OrderDetailsDto[]> {
    const orders = await this.orders.find({
      relations: { OrderItems: true },
      order: { orderId: 'ASC', OrderItems: { orderItemId: 'ASC' } },
    });
    return orders.map((order) => loaded(order, 'OrderItems'));
  }

  async remove(orderId: number): Promise<void> {
    await deleteOrNotFound(this.orders, { orderId }, 'Order');
  }
}
