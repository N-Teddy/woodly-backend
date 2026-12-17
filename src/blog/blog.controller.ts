import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AdminOnly, type AuthUser, CurrentUser, Public } from '../auth/auth.decorators.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import { SuccessDto } from '../common/responses.dto.js';
import { CreatePostDto } from './blog.dto.js';
import { BlogService } from './blog.service.js';
import { BlogPost } from './blog-post.entity.js';

@ApiTags('Blog')
@Controller('blog')
export class BlogController {
  constructor(private readonly blog: BlogService) {}

  @Post('create')
  @AdminOnly()
  @ApiCreatedResponse({ type: BlogPost })
  create(@CurrentUser() { userId }: AuthUser, @Body() body: CreatePostDto): Promise<BlogPost> {
    return this.blog.create(userId, body);
  }

  @Get('getAll')
  @Public()
  @ApiOkResponse({ type: [BlogPost] })
  findAll(): Promise<BlogPost[]> {
    return this.blog.findAll();
  }

  @Get('getOne/:id')
  @Public()
  @ApiOkResponse({ type: BlogPost })
  findOne(@Param('id', ParseIdPipe) id: number): Promise<BlogPost> {
    return this.blog.findOne(id);
  }

  @Delete('delete/:id')
  @AdminOnly()
  @ApiOkResponse({ type: SuccessDto })
  async remove(@Param('id', ParseIdPipe) id: number): Promise<SuccessDto> {
    await this.blog.remove(id);
    return { error: false, message: 'Post deleted successfully' };
  }
}
