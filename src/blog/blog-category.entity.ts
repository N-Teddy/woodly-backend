import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';

@Entity('blogCategory')
export class BlogCategory extends Timestamps {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  blogCategoryId!: number;

  @ApiProperty()
  @Column({ type: 'citext', unique: true })
  categoryName!: string;
}
