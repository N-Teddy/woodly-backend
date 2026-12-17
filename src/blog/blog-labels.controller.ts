import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminOnly } from '../auth/auth.decorators.js';
import {
  BlogCategoryResponseDto,
  CreateBlogCategoryDto,
  CreateTagDto,
  TagResponseDto,
} from './blog.dto.js';
import { BlogService } from './blog.service.js';

/** Tags and categories for blog posts, under the API's original /index path. */
@ApiTags('Blog')
@AdminOnly()
@Controller('index')
export class BlogLabelsController {
  constructor(private readonly blog: BlogService) {}

  @Post('tag')
  async createTag(@Body() { tagName }: CreateTagDto): Promise<TagResponseDto> {
    return { message: 'Tag created.', data: await this.blog.createTag(tagName) };
  }

  @Post('blog')
  async createCategory(
    @Body() { categoryName }: CreateBlogCategoryDto,
  ): Promise<BlogCategoryResponseDto> {
    return { message: 'Category created.', data: await this.blog.createCategory(categoryName) };
  }
}
