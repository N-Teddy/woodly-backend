import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module.js';
import { BlogController } from './blog.controller.js';
import { BlogService } from './blog.service.js';
import { BlogCategory } from './blog-category.entity.js';
import { BlogLabelsController } from './blog-labels.controller.js';
import { BlogPost } from './blog-post.entity.js';
import { BlogTag } from './blog-tag.entity.js';
import { Comment } from './comment.entity.js';
import { CommentsController } from './comments.controller.js';
import { CommentsService } from './comments.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([BlogPost, BlogCategory, BlogTag, Comment]), UsersModule],
  controllers: [BlogController, BlogLabelsController, CommentsController],
  providers: [BlogService, CommentsService],
})
export class BlogModule {}
