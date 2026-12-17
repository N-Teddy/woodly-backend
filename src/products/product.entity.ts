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
  @PrimaryGeneratedColumn()
  productId!: number;

  @Column({ type: 'citext', unique: true })
  productName!: string;

  @Column({ type: 'text' })
  description!: string;

  /** A string, because PostgreSQL decimals do not fit a JavaScript number exactly. */
  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price!: string;

  @Column({ type: 'integer', default: 0 })
  stock!: number;

  @OneToMany(
    () => ProductImage,
    (image) => image.Product,
    { cascade: ['insert'] },
  )
  Images?: Relation<ProductImage[]>;

  @ManyToMany(() => Category)
  @JoinTable({
    name: 'productCategory',
    joinColumn: { name: 'productId' },
    inverseJoinColumn: { name: 'categoryId' },
  })
  Categories?: Relation<Category[]>;
}
