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
import { User } from '../users/user.entity.js';
import { BlogPost } from './blog-post.entity.js';

@Entity('comment')
export class Comment extends Timestamps {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  commentId!: number;

  @ApiProperty()
  @Column({ type: 'text' })
  content!: string;

  @ApiProperty()
  @Column({ type: 'integer' })
  blogPostId!: number;

  @ApiProperty()
  @Column({ type: 'integer' })
  postAuthorId!: number;

  @ApiProperty()
  @Column({ type: 'integer' })
  userId!: number;

  @ManyToOne(() => BlogPost, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  @JoinColumn([
    { name: 'blogPostId', referencedColumnName: 'blogPostId' },
    { name: 'postAuthorId', referencedColumnName: 'userId' },
  ])
  BlogPost?: Relation<BlogPost>;

  @ManyToOne(() => User, { onDelete: 'CASCADE', onUpdate: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  User?: Relation<User>;
}
