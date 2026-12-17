import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { type AuthUser, CurrentUser, Public } from '../auth/auth.decorators.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import { MessageDto } from '../common/responses.dto.js';
import { CommentResponseDto, CreateCommentDto } from './blog.dto.js';
import { Comment } from './comment.entity.js';
import { CommentsService } from './comments.service.js';

@ApiTags('Comments')
@Controller('comment')
export class CommentsController {
  constructor(private readonly comments: CommentsService) {}

  @Post('create')
  async create(
    @CurrentUser() { userId }: AuthUser,
    @Body() body: CreateCommentDto,
  ): Promise<CommentResponseDto> {
    return {
      message: 'Comment created.',
      data: await this.comments.create(userId, body),
    };
  }

  @Get('getAll')
  @Public()
  findAll(): Promise<Comment[]> {
    return this.comments.findAll();
  }

  @Delete('delete/:id')
  async remove(
    @CurrentUser() { userId }: AuthUser,
    @Param('id', ParseIdPipe) id: number,
  ): Promise<MessageDto> {
    await this.comments.remove(userId, id);
    return { message: 'Comment deleted.' };
  }
}
