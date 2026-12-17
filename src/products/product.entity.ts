import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Category } from '../categories/category.entity.js';
import { Timestamps } from '../common/timestamps.entity.js';
import { ProductImage } from './product-image.entity.js';

@Entity('product')
export class Product extends Timestamps {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  productId!: number;

  @ApiProperty()
  @Column({ type: 'citext', unique: true })
  productName!: string;

  @ApiProperty()
  @Column({ type: 'text' })
  description!: string;

  /** A string, because PostgreSQL decimals do not fit a JavaScript number exactly. */
  @ApiProperty({ example: '19.99' })
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: string;

  @ApiProperty()
  @Column({ type: 'integer', default: 0 })
  stock!: number;

  @ApiProperty({ type: () => [ProductImage] })
  @OneToMany(
    () => ProductImage,
    (image) => image.Product,
    { cascade: ['insert'] },
  )
  Images!: Relation<ProductImage[]>;

  @ApiProperty({ type: () => [Category] })
  @ManyToMany(() => Category)
  @JoinTable({
    name: 'productCategory',
    joinColumn: { name: 'productId' },
    inverseJoinColumn: { name: 'categoryId' },
  })
  Categories!: Relation<Category[]>;
}
