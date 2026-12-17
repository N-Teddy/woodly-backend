import { ApiProperty } from '@nestjs/swagger';
import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';
import { User } from '../users/user.entity.js';
import { BlogCategory } from './blog-category.entity.js';
import { BlogTag } from './blog-tag.entity.js';

@Entity('blogPost')
export class BlogPost extends Timestamps {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  blogPostId!: number;

  @ApiProperty()
  @Column({ type: 'citext', unique: true })
  title!: string;

  @ApiProperty()
  @Column({ type: 'text' })
  content!: string;

  @ApiProperty()
  @Column({ type: 'integer' })
  userId!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  User?: Relation<User>;

  @ApiProperty({ type: () => [BlogTag] })
  @ManyToMany(() => BlogTag)
  @JoinTable({
    name: 'postTag',
    joinColumn: { name: 'blogPostId' },
    inverseJoinColumn: { name: 'blogTagId' },
  })
  Tags!: Relation<BlogTag[]>;

  @ApiProperty({ type: () => [BlogCategory] })
  @ManyToMany(() => BlogCategory)
  @JoinTable({
    name: 'blogXCategory',
    joinColumn: { name: 'blogPostId' },
    inverseJoinColumn: { name: 'blogCategoryId' },
  })
  Categories!: Relation<BlogCategory[]>;
}
