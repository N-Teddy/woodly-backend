import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';

@Entity('blogTag')
export class BlogTag extends Timestamps {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  blogTagId!: number;

  @ApiProperty()
  @Column({ type: 'citext', unique: true })
  tagName!: string;
}
