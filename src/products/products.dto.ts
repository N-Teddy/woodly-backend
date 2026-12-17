import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, Min } from 'class-validator';
import type { Category } from '../categories/category.entity.js';
import { MessageDto } from '../common/responses.dto.js';
import { IsInteger, IsNameList, IsText, ToNumber } from '../common/validation.js';
import { Product } from './product.entity.js';
import type { ProductImage } from './product-image.entity.js';

// Exported because the API documentation skips classes it cannot import
export class ProductFieldsDto {
  @IsText()
  productName!: string;

  @IsText()
  description!: string;

  @ToNumber()
  @IsNumber()
  @Min(0)
  price!: number;

  @IsInteger(0)
  stock!: number;

  @IsNameList()
  category!: string[];
}

const imagesField = {
  type: 'array',
  items: { type: 'string', format: 'binary' },
  maxItems: 10,
} as const;

export class CreateProductDto extends ProductFieldsDto {
  /** Only documents the file field; the files themselves are read by multer. */
  @ApiProperty(imagesField)
  readonly images!: unknown;
}

export class UpdateProductDto extends ProductFieldsDto {
  @ApiPropertyOptional({ ...imagesField, description: 'Leave out to keep the current images' })
  readonly images?: unknown;
}

export class ProductDetailsDto extends Product {
  override Images!: ProductImage[];
  override Categories!: Category[];
}

export class ProductResponseDto extends MessageDto {
  data!: ProductDetailsDto;
}
