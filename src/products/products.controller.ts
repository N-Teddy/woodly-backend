import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UploadedFiles,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AdminOnly, Public } from '../auth/auth.decorators.js';
import { UploadImages } from '../common/image-upload.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import { MessageDto } from '../common/responses.dto.js';
import {
  CreateProductDto,
  ProductDetailsDto,
  ProductResponseDto,
  UpdateProductDto,
} from './products.dto.js';
import { ProductsService } from './products.service.js';

@ApiTags('Products')
@Controller('product')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Post('create')
  @AdminOnly()
  @UploadImages('images', 10)
  async create(
    @Body() body: CreateProductDto,
    @UploadedFiles() files: Express.Multer.File[] = [],
  ): Promise<ProductResponseDto> {
    if (files.length === 0) {
      throw new BadRequestException('At least one image is required.');
    }
    const data = await this.products.create(body, fileNames(files));
    return { message: 'Product created.', data };
  }

  @Get('getAll')
  @Public()
  findAll(): Promise<ProductDetailsDto[]> {
    return this.products.findAll();
  }

  @Get('getOne/:id')
  @Public()
  findOne(@Param('id', ParseIdPipe) id: number): Promise<ProductDetailsDto> {
    return this.products.findOne(id);
  }

  @Put('update/:id')
  @AdminOnly()
  @UploadImages('images', 10)
  async update(
    @Param('id', ParseIdPipe) id: number,
    @Body() body: UpdateProductDto,
    @UploadedFiles() files: Express.Multer.File[] = [],
  ): Promise<ProductResponseDto> {
    const data = await this.products.update(id, body, fileNames(files));
    return { message: 'Product updated.', data };
  }

  @Delete('delete/:id')
  @AdminOnly()
  async remove(@Param('id', ParseIdPipe) id: number): Promise<MessageDto> {
    await this.products.remove(id);
    return { message: 'Product deleted.' };
  }
}

function fileNames(files: Express.Multer.File[]): string[] {
  return files.map((file) => file.filename);
}
