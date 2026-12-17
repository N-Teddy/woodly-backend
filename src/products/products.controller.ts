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
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AdminOnly, Public } from '../auth/auth.decorators.js';
import { UploadImages } from '../common/image-upload.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import { SuccessDto } from '../common/responses.dto.js';
import { Product } from './product.entity.js';
import { CreateProductDto, ProductResponseDto, UpdateProductDto } from './products.dto.js';
import { ProductsService } from './products.service.js';

@ApiTags('Products')
@Controller('product')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Post('create')
  @AdminOnly()
  @UploadImages('images', 10)
  @ApiCreatedResponse({ type: ProductResponseDto })
  async create(
    @Body() body: CreateProductDto,
    @UploadedFiles() files: Express.Multer.File[] = [],
  ): Promise<ProductResponseDto> {
    if (files.length === 0) {
      throw new BadRequestException('At least one image is required.');
    }
    const product = await this.products.create(body, fileNames(files));
    return { message: 'Product created successfully!', product };
  }

  @Get('getAll')
  @Public()
  @ApiOkResponse({ type: [Product] })
  findAll(): Promise<Product[]> {
    return this.products.findAll();
  }

  @Get('getOne/:id')
  @Public()
  @ApiOkResponse({ type: Product })
  findOne(@Param('id', ParseIdPipe) id: number): Promise<Product> {
    return this.products.findOne(id);
  }

  @Put('update/:id')
  @AdminOnly()
  @UploadImages('images', 10)
  @ApiOkResponse({ type: ProductResponseDto })
  async update(
    @Param('id', ParseIdPipe) id: number,
    @Body() body: UpdateProductDto,
    @UploadedFiles() files: Express.Multer.File[] = [],
  ): Promise<ProductResponseDto> {
    const product = await this.products.update(id, body, fileNames(files));
    return { message: 'Product updated successfully', product };
  }

  @Delete('delete/:id')
  @AdminOnly()
  @ApiOkResponse({ type: SuccessDto })
  async remove(@Param('id', ParseIdPipe) id: number): Promise<SuccessDto> {
    await this.products.remove(id);
    return { error: false, message: 'Product was successfully deleted.' };
  }
}

function fileNames(files: Express.Multer.File[]): string[] {
  return files.map((file) => file.filename);
}
