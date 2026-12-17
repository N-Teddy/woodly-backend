import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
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
  @ApiCreatedResponse({ type: CommentResponseDto })
  async create(
    @CurrentUser() { userId }: AuthUser,
    @Body() body: CreateCommentDto,
  ): Promise<CommentResponseDto> {
    return {
      message: 'Comment added successfully',
      data: await this.comments.create(userId, body),
    };
  }

  @Get('getAll')
  @Public()
  @ApiOkResponse({ type: [Comment] })
  findAll(): Promise<Comment[]> {
    return this.comments.findAll();
  }

  @Delete('delete/:id')
  @ApiOkResponse({ type: MessageDto })
  async remove(
    @CurrentUser() { userId }: AuthUser,
    @Param('id', ParseIdPipe) id: number,
  ): Promise<MessageDto> {
    await this.comments.remove(userId, id);
    return { message: 'Comment deleted successfully' };
  }
}
