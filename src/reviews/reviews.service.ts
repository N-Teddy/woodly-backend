import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service.js';
import { Review } from './review.entity.js';
import type { CreateReviewDto } from './reviews.dto.js';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review) private readonly reviews: Repository<Review>,
    private readonly users: UsersService,
  ) {}

  create(userId: number, { rating, comment, productId }: CreateReviewDto): Promise<Review> {
    return this.reviews.save({ rating, comment, productId, userId });
  }

  findAll(): Promise<Review[]> {
    return this.reviews.find({ order: { reviewId: 'ASC' } });
  }

  findForProduct(productId: number): Promise<Review[]> {
    return this.reviews.find({ where: { productId }, order: { reviewId: 'ASC' } });
  }

  async remove(userId: number, reviewId: number): Promise<void> {
    const review = await this.reviews.findOneBy({ reviewId });
    if (!review) {
      throw new NotFoundException('Review not found');
    }
    if (review.userId !== userId && !(await this.users.isAdmin(userId))) {
      throw new ForbiddenException('You can only delete your own reviews.');
    }
    await this.reviews.delete({ reviewId });
  }
}
