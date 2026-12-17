import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';

@Entity('blogCategory')
export class BlogCategory extends Timestamps {
  @PrimaryGeneratedColumn()
  blogCategoryId!: number;

  @Column({ type: 'citext', unique: true })
  categoryName!: string;
}
