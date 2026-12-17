import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { findAllByName } from '../common/find-all-by-name.js';
import type { CreatePostDto } from './blog.dto.js';
import { BlogCategory } from './blog-category.entity.js';
import { BlogPost } from './blog-post.entity.js';
import { BlogTag } from './blog-tag.entity.js';

const relations = { Tags: true, Categories: true };

@Injectable()
export class BlogService {
  constructor(
    @InjectRepository(BlogPost) private readonly posts: Repository<BlogPost>,
    @InjectRepository(BlogCategory) private readonly categories: Repository<BlogCategory>,
    @InjectRepository(BlogTag) private readonly tags: Repository<BlogTag>,
  ) {}

  async create(
    userId: number,
    { title, content, category, tag }: CreatePostDto,
  ): Promise<BlogPost> {
    return this.posts.save({
      title,
      content,
      userId,
      Categories: await findAllByName(this.categories, 'categoryName', category),
      Tags: await findAllByName(this.tags, 'tagName', tag),
    });
  }

  findAll(): Promise<BlogPost[]> {
    return this.posts.find({ relations, order: { blogPostId: 'ASC' } });
  }

  async findOne(blogPostId: number): Promise<BlogPost> {
    const post = await this.posts.findOne({ where: { blogPostId }, relations });
    if (!post) {
      throw new NotFoundException('Post not found');
    }
    return post;
  }

  async remove(blogPostId: number): Promise<void> {
    const { affected } = await this.posts.delete({ blogPostId });
    if (!affected) {
      throw new NotFoundException('Post not found');
    }
  }

  createTag(tagName: string): Promise<BlogTag> {
    return this.tags.save({ tagName });
  }

  createCategory(categoryName: string): Promise<BlogCategory> {
    return this.categories.save({ categoryName });
  }
}
