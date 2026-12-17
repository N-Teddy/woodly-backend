import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { CartController } from './cart.controller.js';
import { CartService } from './cart.service.js';
import { CartItem } from './cart-item.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([CartItem]), UsersModule],
  controllers: [CartController],
  providers: [CartService],
})
export class CartModule {}
