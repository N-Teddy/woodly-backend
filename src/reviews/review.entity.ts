import { Column, Entity, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';

@Entity('review')
@Unique(['userId', 'productId'])
export class Review extends Timestamps {
  @PrimaryGeneratedColumn()
  reviewId!: number;

  @Column({ type: 'integer' })
  rating!: number;

  @Column({ type: 'text' })
  comment!: string;

  @Column({ type: 'integer' })
  userId!: number;

  @Column({ type: 'integer' })
  productId!: number;
}
