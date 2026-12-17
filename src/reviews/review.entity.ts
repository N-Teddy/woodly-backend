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

@Entity('review')
@Unique(['userId', 'productId'])
export class Review extends Timestamps {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  reviewId!: number;

  @ApiProperty({ minimum: 1, maximum: 5 })
  @Column({ type: 'integer' })
  rating!: number;

  @ApiProperty()
  @Column({ type: 'text' })
  comment!: string;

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
  Product?: Relation<Product>;
}
