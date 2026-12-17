import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';
import { Order } from './order.entity.js';

@Entity('orderItem')
export class OrderItem extends Timestamps {
  @PrimaryGeneratedColumn()
  orderItemId!: number;

  @Column({ type: 'integer', default: 1 })
  quantity!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: string;

  @Column({ type: 'integer' })
  orderId!: number;

  @Column({ type: 'integer' })
  userId!: number;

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
}
