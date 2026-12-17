import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service.js';
import type { CreateCommentDto } from './blog.dto.js';
import { BlogPost } from './blog-post.entity.js';
import { Comment } from './comment.entity.js';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment) private readonly comments: Repository<Comment>,
    @InjectRepository(BlogPost) private readonly posts: Repository<BlogPost>,
    private readonly users: UsersService,
  ) {}

  async create(userId: number, { content, blogPostId }: CreateCommentDto): Promise<Comment> {
    const post = await this.posts.findOneBy({ blogPostId });
    if (!post) {
      throw new BadRequestException('Invalid blog post id.');
    }
    return this.comments.save({ content, blogPostId, postAuthorId: post.userId, userId });
  }

  findAll(): Promise<Comment[]> {
    return this.comments.find({ order: { commentId: 'ASC' } });
  }

  async remove(userId: number, commentId: number): Promise<void> {
    const comment = await this.comments.findOneBy({ commentId });
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
    if (comment.userId !== userId && !(await this.users.isAdmin(userId))) {
      throw new ForbiddenException('You can only delete your own comments.');
    }
    await this.comments.delete({ commentId });
  }
}
