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

@Entity('payment')
export class Payment extends Timestamps {
  @PrimaryGeneratedColumn()
  paymentId!: number;

  @Column({ type: 'date' })
  paymentDate!: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount!: string;

  @Column({ type: 'varchar', length: 50 })
  paymentMethod!: 'Mobile Money' | 'Orange Money';

  @Column({ type: 'varchar', length: 45, default: 'pending' })
  status!: 'pending' | 'paid';

  @Column({ type: 'integer' })
  orderId!: number;

  @Column({ type: 'integer' })
  userId!: number;

  @ManyToOne(() => Order, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  @JoinColumn([
    { name: 'orderId', referencedColumnName: 'orderId' },
    { name: 'userId', referencedColumnName: 'userId' },
  ])
  order?: Relation<Order>;
}
