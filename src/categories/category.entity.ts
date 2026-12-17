import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';

@Entity('category')
export class Category extends Timestamps {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  categoryId!: number;

  @ApiProperty()
  @Column({ type: 'citext', unique: true })
  categoryName!: string;

  @ApiProperty({ description: 'File name, served under /uploads' })
  @Column({ type: 'varchar' })
  categoryImage!: string;
}
