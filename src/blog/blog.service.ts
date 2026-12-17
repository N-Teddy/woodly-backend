import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { findAllByName } from '../common/find-all-by-name.js';
import { loaded } from '../common/loaded.js';
import { deleteOrNotFound, orNotFound } from '../common/not-found.js';
import type { BlogPostDetailsDto, CreatePostDto } from './blog.dto.js';
import { BlogCategory } from './blog-category.entity.js';
import { BlogPost } from './blog-post.entity.js';
import { BlogTag } from './blog-tag.entity.js';

const relations = { Tags: true, Categories: true };

const toDetails = (post: BlogPost) => loaded(post, 'Tags', 'Categories');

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
  ): Promise<BlogPostDetailsDto> {
    return this.posts.save({
      title,
      content,
      userId,
      Categories: await findAllByName(this.categories, 'categoryName', category),
      Tags: await findAllByName(this.tags, 'tagName', tag),
    });
  }

  async findAll(): Promise<BlogPostDetailsDto[]> {
    const posts = await this.posts.find({ relations, order: { blogPostId: 'ASC' } });
    return posts.map(toDetails);
  }

  async findOne(blogPostId: number): Promise<BlogPostDetailsDto> {
    const post = await this.posts.findOne({ where: { blogPostId }, relations });
    return toDetails(orNotFound(post, 'Post'));
  }

  async remove(blogPostId: number): Promise<void> {
    await deleteOrNotFound(this.posts, { blogPostId }, 'Post');
  }

  createTag(tagName: string): Promise<BlogTag> {
    return this.tags.save({ tagName });
  }

  createCategory(categoryName: string): Promise<BlogCategory> {
    return this.categories.save({ categoryName });
  }
}
