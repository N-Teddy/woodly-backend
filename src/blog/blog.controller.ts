import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminOnly, type AuthUser, CurrentUser, Public } from '../auth/auth.decorators.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import { MessageDto } from '../common/responses.dto.js';
import { BlogPostDetailsDto, BlogPostResponseDto, CreatePostDto } from './blog.dto.js';
import { BlogService } from './blog.service.js';

@ApiTags('Blog')
@Controller('blog')
export class BlogController {
  constructor(private readonly blog: BlogService) {}

  @Post('create')
  @AdminOnly()
  async create(
    @CurrentUser() { userId }: AuthUser,
    @Body() body: CreatePostDto,
  ): Promise<BlogPostResponseDto> {
    return { message: 'Post created.', data: await this.blog.create(userId, body) };
  }

  @Get('getAll')
  @Public()
  findAll(): Promise<BlogPostDetailsDto[]> {
    return this.blog.findAll();
  }

  @Get('getOne/:id')
  @Public()
  findOne(@Param('id', ParseIdPipe) id: number): Promise<BlogPostDetailsDto> {
    return this.blog.findOne(id);
  }

  @Delete('delete/:id')
  @AdminOnly()
  async remove(@Param('id', ParseIdPipe) id: number): Promise<MessageDto> {
    await this.blog.remove(id);
    return { message: 'Post deleted.' };
  }
}
