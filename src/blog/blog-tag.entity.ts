import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';

@Entity('blogTag')
export class BlogTag extends Timestamps {
  @PrimaryGeneratedColumn()
  blogTagId!: number;

  @Column({ type: 'citext', unique: true })
  tagName!: string;
}
