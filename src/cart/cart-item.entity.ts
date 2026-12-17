import { ApiProperty } from '@nestjs/swagger';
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
import { User } from '../users/user.entity.js';

@Entity('cartItem')
@Unique(['userId', 'productId'])
export class CartItem extends Timestamps {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  cartItemId!: number;

  @ApiProperty()
  @Column({ type: 'integer', default: 1 })
  quantity!: number;

  @ApiProperty()
  @Column({ type: 'integer' })
  userId!: number;

  @ApiProperty()
  @Column({ type: 'integer' })
  productId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  User?: Relation<User>;

  @ManyToOne(() => Product, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  Product!: Relation<Product>;
}
