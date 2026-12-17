import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { orNotFound } from '../common/not-found.js';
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
    const review = orNotFound(await this.reviews.findOneBy({ reviewId }), 'Review');
    await this.users.assertOwnerOrAdmin(
      userId,
      review.userId,
      'You can only delete your own reviews.',
    );
    await this.reviews.delete({ reviewId });
  }
}
