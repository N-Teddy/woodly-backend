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
import { Product } from './product.entity.js';

@Entity('productImage')
export class ProductImage extends Timestamps {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  productImageId!: number;

  @ApiProperty({ description: 'File name, served under /uploads' })
  @Column({ type: 'varchar' })
  imageUrl!: string;

  @ApiProperty()
  @Column({ type: 'integer' })
  productId!: number;

  @ManyToOne(
    () => Product,
    (product) => product.Images,
    { onDelete: 'CASCADE', onUpdate: 'CASCADE' },
  )
  @JoinColumn({ name: 'productId' })
  Product?: Relation<Product>;
}
