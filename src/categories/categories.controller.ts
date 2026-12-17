import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UploadedFile,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AdminOnly, Public } from '../auth/auth.decorators.js';
import { UploadImage } from '../common/image-upload.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import { MessageDto } from '../common/responses.dto.js';
import { CategoryResponseDto, CreateCategoryDto, UpdateCategoryDto } from './categories.dto.js';
import { CategoriesService } from './categories.service.js';
import { Category } from './category.entity.js';

@ApiTags('Categories')
@Controller('category')
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @Post('addCategories')
  @AdminOnly()
  @UploadImage('categoryImage')
  @ApiCreatedResponse({ type: Category })
  create(
    @Body() { categoryName }: CreateCategoryDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ): Promise<Category> {
    if (!file) {
      throw new BadRequestException('categoryName and categoryImage are required.');
    }
    return this.categories.create(categoryName, file.filename);
  }

  @Get('getAll')
  @Public()
  @ApiOkResponse({ type: [Category] })
  findAll(): Promise<Category[]> {
    return this.categories.findAll();
  }

  @Get('getOne/:id')
  @Public()
  @ApiOkResponse({ type: Category })
  findOne(@Param('id', ParseIdPipe) id: number): Promise<Category> {
    return this.categories.findOne(id);
  }

  @Put('update/:id')
  @AdminOnly()
  @UploadImage('categoryImage')
  @ApiOkResponse({ type: CategoryResponseDto })
  async update(
    @Param('id', ParseIdPipe) id: number,
    @Body() { categoryName }: UpdateCategoryDto,
    @UploadedFile() file: Express.Multer.File | undefined,
  ): Promise<CategoryResponseDto> {
    const data = await this.categories.update(id, categoryName, file?.filename);
    return { message: 'Category updated successfully!', data };
  }

  @Delete('delete/:id')
  @AdminOnly()
  @ApiOkResponse({ type: MessageDto })
  async remove(@Param('id', ParseIdPipe) id: number): Promise<MessageDto> {
    await this.categories.remove(id);
    return { message: 'Category deleted successfully!' };
  }
}
