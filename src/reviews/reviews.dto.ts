import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';
import { MessageDto } from '../common/responses.dto.js';
import { ToNumber } from '../common/transforms.js';
import { Review } from './review.entity.js';

export class CreateReviewDto {
  @ApiProperty({ type: 'integer', minimum: 1, maximum: 5 })
  @ToNumber()
  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  comment!: string;

  @ApiProperty({ type: 'integer' })
  @ToNumber()
  @IsInt()
  productId!: number;
}

export class ReviewResponseDto extends MessageDto {
  @ApiProperty({ type: Review })
  data!: Review;
}
