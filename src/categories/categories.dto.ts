import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { MessageDto } from '../common/responses.dto.js';
import { Category } from './category.entity.js';

export class CreateCategoryDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  categoryName!: string;

  /** Only documents the file field; the file itself is read by multer. */
  @ApiProperty({ type: 'string', format: 'binary' })
  readonly categoryImage?: unknown;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryName?: string;

  @ApiPropertyOptional({ type: 'string', format: 'binary' })
  readonly categoryImage?: unknown;
}

export class CategoryResponseDto extends MessageDto {
  @ApiProperty({ type: Category })
  data!: Category;
}
