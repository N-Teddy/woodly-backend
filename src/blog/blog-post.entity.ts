import {
  Column,
  Entity,
  JoinTable,
  ManyToMany,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';
import { BlogCategory } from './blog-category.entity.js';
import { BlogTag } from './blog-tag.entity.js';

@Entity('blogPost')
export class BlogPost extends Timestamps {
  @PrimaryGeneratedColumn()
  blogPostId!: number;

  @Column({ type: 'citext', unique: true })
  title!: string;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'integer' })
  userId!: number;

  @ManyToMany(() => BlogTag)
  @JoinTable({
    name: 'postTag',
    joinColumn: { name: 'blogPostId' },
    inverseJoinColumn: { name: 'blogTagId' },
  })
  Tags?: Relation<BlogTag[]>;

  @ManyToMany(() => BlogCategory)
  @JoinTable({
    name: 'blogXCategory',
    joinColumn: { name: 'blogPostId' },
    inverseJoinColumn: { name: 'blogCategoryId' },
  })
  Categories?: Relation<BlogCategory[]>;
}
