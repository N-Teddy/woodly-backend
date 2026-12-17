import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';
import { Product } from '../products/product.entity.js';
import { Order } from './order.entity.js';

@Entity('orderItem')
export class OrderItem extends Timestamps {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  orderItemId!: number;

  @ApiProperty()
  @Column({ type: 'integer', default: 1 })
  quantity!: number;

  @ApiProperty({ example: '19.99' })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: string;

  @ApiProperty()
  @Column({ type: 'integer' })
  orderId!: number;

  @ApiProperty()
  @Column({ type: 'integer' })
  userId!: number;

  @ApiProperty()
  @Column({ type: 'integer' })
  productId!: number;

  @ManyToOne(
    () => Order,
    (order) => order.OrderItems,
    { onDelete: 'CASCADE', onUpdate: 'CASCADE' },
  )
  @JoinColumn([
    { name: 'orderId', referencedColumnName: 'orderId' },
    { name: 'userId', referencedColumnName: 'userId' },
  ])
  order?: Relation<Order>;

  @ManyToOne(() => Product, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  Product?: Relation<Product>;
}
