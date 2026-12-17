import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { findAllByName } from '../common/find-all-by-name.js';
import { deleteImages } from '../common/image-upload.js';
import { deleteOrNotFound, orNotFound } from '../common/not-found.js';
import { Category } from './category.entity.js';

@Injectable()
export class CategoriesService {
  constructor(@InjectRepository(Category) private readonly categories: Repository<Category>) {}

  findAll(): Promise<Category[]> {
    return this.categories.find({ order: { categoryId: 'ASC' } });
  }

  async findOne(categoryId: number): Promise<Category> {
    return orNotFound(await this.categories.findOneBy({ categoryId }), 'Category');
  }

  findByNames(names: string[]): Promise<Category[]> {
    return findAllByName(this.categories, 'categoryName', names);
  }

  create(categoryName: string, categoryImage: string): Promise<Category> {
    return this.categories.save({ categoryName, categoryImage });
  }

  /** A blank name or a missing image keeps the current one. */
  async update(categoryId: number, name?: string, image?: string): Promise<Category> {
    const category = await this.findOne(categoryId);
    const oldImage = category.categoryImage;
    category.categoryName = name?.trim() || category.categoryName;
    category.categoryImage = image ?? oldImage;

    const saved = await this.categories.save(category);
    if (image) {
      await deleteImages([oldImage]);
    }
    return saved;
  }

  async remove(categoryId: number): Promise<void> {
    const { categoryImage } = await this.findOne(categoryId);
    await deleteOrNotFound(this.categories, { categoryId }, 'Category');
    await deleteImages([categoryImage]);
  }
}
