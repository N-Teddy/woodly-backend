import { MessageDto } from '../common/responses.dto.js';
import { IsInteger, IsText } from '../common/validation.js';
import { Review } from './review.entity.js';

export class CreateReviewDto {
  @IsInteger(1, 5)
  rating!: number;

  @IsText()
  comment!: string;

  @IsInteger()
  productId!: number;
}

export class ReviewResponseDto extends MessageDto {
  data!: Review;
}
