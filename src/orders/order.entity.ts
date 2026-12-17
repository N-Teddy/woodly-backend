import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn, type Relation } from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';
import { OrderItem } from './order-item.entity.js';

@Entity('order')
export class Order extends Timestamps {
  @PrimaryGeneratedColumn()
  orderId!: number;

  @ApiProperty({ type: 'string', format: 'date' })
  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  orderDate!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total!: string;

  @Column({ type: 'integer' })
  userId!: number;

  @OneToMany(
    () => OrderItem,
    (item) => item.order,
  )
  OrderItems?: Relation<OrderItem[]>;
}
