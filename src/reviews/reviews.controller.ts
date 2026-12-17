import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { type AuthUser, CurrentUser, Public } from '../auth/auth.decorators.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import { MessageDto } from '../common/responses.dto.js';
import { Review } from './review.entity.js';
import { CreateReviewDto, ReviewResponseDto } from './reviews.dto.js';
import { ReviewsService } from './reviews.service.js';

@ApiTags('Reviews')
@Controller('review')
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Post('create')
  async create(
    @CurrentUser() { userId }: AuthUser,
    @Body() body: CreateReviewDto,
  ): Promise<ReviewResponseDto> {
    return {
      message: 'Review created.',
      data: await this.reviews.create(userId, body),
    };
  }

  @Get('getAll')
  @Public()
  findAll(): Promise<Review[]> {
    return this.reviews.findAll();
  }

  @Get('getSome/:productId')
  @Public()
  findForProduct(@Param('productId', ParseIdPipe) productId: number): Promise<Review[]> {
    return this.reviews.findForProduct(productId);
  }

  @Delete('delete/:id')
  async remove(
    @CurrentUser() { userId }: AuthUser,
    @Param('id', ParseIdPipe) id: number,
  ): Promise<MessageDto> {
    await this.reviews.remove(userId, id);
    return { message: 'Review deleted.' };
  }
}
