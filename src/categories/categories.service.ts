import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { findAllByName } from '../common/find-all-by-name.js';
import { Category } from './category.entity.js';

@Injectable()
export class CategoriesService {
  constructor(@InjectRepository(Category) private readonly categories: Repository<Category>) {}

  findAll(): Promise<Category[]> {
    return this.categories.find({ order: { categoryId: 'ASC' } });
  }

  async findOne(categoryId: number): Promise<Category> {
    const category = await this.categories.findOneBy({ categoryId });
    if (!category) {
      throw new NotFoundException('Category not found.');
    }
    return category;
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
    category.categoryName = name || category.categoryName;
    category.categoryImage = image ?? category.categoryImage;
    return this.categories.save(category);
  }

  async remove(categoryId: number): Promise<void> {
    const { affected } = await this.categories.delete({ categoryId });
    if (!affected) {
      throw new NotFoundException('Category not found.');
    }
  }
}
