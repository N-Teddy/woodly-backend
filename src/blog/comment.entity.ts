import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { Timestamps } from '../common/timestamps.entity.js';

@Entity('comment')
export class Comment extends Timestamps {
  @PrimaryGeneratedColumn()
  commentId!: number;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'integer' })
  blogPostId!: number;

  @Column({ type: 'integer' })
  postAuthorId!: number;

  @Column({ type: 'integer' })
  userId!: number;
}
