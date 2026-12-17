import { Body, Controller, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { AdminOnly } from '../auth/auth.decorators.js';
import { CreateBlogCategoryDto, CreateTagDto } from './blog.dto.js';
import { BlogService } from './blog.service.js';
import { BlogCategory } from './blog-category.entity.js';
import { BlogTag } from './blog-tag.entity.js';

/** Tags and categories for blog posts, under the API's original /index path. */
@ApiTags('Blog')
@AdminOnly()
@Controller('index')
export class BlogLabelsController {
  constructor(private readonly blog: BlogService) {}

  @Post('tag')
  @ApiCreatedResponse({ type: BlogTag })
  createTag(@Body() { tagName }: CreateTagDto): Promise<BlogTag> {
    return this.blog.createTag(tagName);
  }

  @Post('blog')
  @ApiCreatedResponse({ type: BlogCategory })
  createCategory(@Body() { categoryName }: CreateBlogCategoryDto): Promise<BlogCategory> {
    return this.blog.createCategory(categoryName);
  }
}
