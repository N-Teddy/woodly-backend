import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayNotEmpty, IsInt, IsNotEmpty, IsNumber, IsString, Min } from 'class-validator';
import { MessageDto } from '../common/responses.dto.js';
import { ToArray, ToNumber } from '../common/transforms.js';
import { Product } from './product.entity.js';

class ProductFieldsDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  productName!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ minimum: 0 })
  @ToNumber()
  @IsNumber()
  @Min(0)
  price!: number;

  @ApiProperty({ type: 'integer', minimum: 0 })
  @ToNumber()
  @IsInt()
  @Min(0)
  stock!: number;

  @ApiProperty({ type: [String], description: 'One or more category names' })
  @ToArray()
  @IsString({ each: true })
  @ArrayNotEmpty()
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
  readonly images?: unknown;
}

export class UpdateProductDto extends ProductFieldsDto {
  @ApiPropertyOptional({ ...imagesField, description: 'Leave out to keep the current images' })
  readonly images?: unknown;
}

export class ProductResponseDto extends MessageDto {
  @ApiProperty({ type: Product })
  product!: Product;
}
