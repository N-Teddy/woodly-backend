import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { MessageDto } from '../common/responses.dto.js';
import { IsText } from '../common/validation.js';
import { Category } from './category.entity.js';

export class CreateCategoryDto {
  @IsText()
  categoryName!: string;

  /** Only documents the file field; the file itself is read by multer. */
  @ApiProperty({ type: 'string', format: 'binary' })
  readonly categoryImage!: unknown;
}

export class UpdateCategoryDto {
  @IsOptional()
  @IsString()
  categoryName?: string;

  @ApiPropertyOptional({ type: 'string', format: 'binary' })
  readonly categoryImage?: unknown;
}

export class CategoryResponseDto extends MessageDto {
  data!: Category;
}
