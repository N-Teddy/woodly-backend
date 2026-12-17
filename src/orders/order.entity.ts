import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';
import { User } from '../users/user.entity.js';
import { OrderItem } from './order-item.entity.js';

@Entity('order')
export class Order extends Timestamps {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  orderId!: number;

  @ApiProperty({ type: 'string', format: 'date' })
  @Column({ type: 'date', default: () => 'CURRENT_DATE' })
  orderDate!: string;

  @ApiProperty({ example: '19.99' })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total!: string;

  @ApiProperty()
  @Column({ type: 'integer' })
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  User?: Relation<User>;

  @ApiProperty({ type: () => [OrderItem] })
  @OneToMany(
    () => OrderItem,
    (item) => item.order,
  )
  OrderItems!: Relation<OrderItem[]>;
}
