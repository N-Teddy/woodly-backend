import { BadRequestException } from '@nestjs/common';
import type { Product } from './product.entity.js';

export function checkStock({ productName, stock }: Product, quantity: number): void {
  if (quantity > stock) {
    throw new BadRequestException(`Only ${stock} of ${productName} in stock.`);
  }
}
