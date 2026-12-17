import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
} from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';
import { Product } from '../products/product.entity.js';

@Entity('cartItem')
@Unique(['userId', 'productId'])
export class CartItem extends Timestamps {
  @PrimaryGeneratedColumn()
  cartItemId!: number;

  @Column({ type: 'integer', default: 1 })
  quantity!: number;

  @Column({ type: 'integer' })
  userId!: number;

  @Column({ type: 'integer' })
  productId!: number;

  @ManyToOne(() => Product, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  Product?: Relation<Product>;
}
