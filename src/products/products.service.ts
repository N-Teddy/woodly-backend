import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, type FindManyOptions, Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service.js';
import { Product } from './product.entity.js';
import { ProductImage } from './product-image.entity.js';
import type { CreateProductDto, UpdateProductDto } from './products.dto.js';

const withDetails = {
  relations: { Categories: true, Images: true },
  order: { productId: 'ASC', Images: { productImageId: 'ASC' } },
} satisfies FindManyOptions<Product>;

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
    private readonly dataSource: DataSource,
    private readonly categories: CategoriesService,
  ) {}

  findAll(): Promise<Product[]> {
    return this.products.find(withDetails);
  }

  async findOne(productId: number): Promise<Product> {
    const product = await this.products.findOne({ where: { productId }, ...withDetails });
    if (!product) {
      throw new NotFoundException('Product not found.');
    }
    return product;
  }

  async create(body: CreateProductDto, images: string[]): Promise<Product> {
    // Saved in one transaction, together with its images and category links
    const { productId } = await this.products.save({
      ...(await this.toColumns(body)),
      Images: images.map((imageUrl) => ({ imageUrl })),
    });
    return this.findOne(productId);
  }

  /** Without new images, the current ones are kept. */
  async update(productId: number, body: UpdateProductDto, images: string[]): Promise<Product> {
    const changes = await this.toColumns(body);

    await this.dataSource.transaction(async (manager) => {
      const product = await manager.findOneBy(Product, { productId });
      if (!product) {
        throw new NotFoundException('Product not found.');
      }

      await manager.save(Product, Object.assign(product, changes));

      if (images.length > 0) {
        await manager.delete(ProductImage, { productId });
        await manager.insert(
          ProductImage,
          images.map((imageUrl) => ({ imageUrl, productId })),
        );
      }
    });

    return this.findOne(productId);
  }

  async remove(productId: number): Promise<void> {
    const { affected } = await this.products.delete({ productId });
    if (!affected) {
      throw new NotFoundException('Product not found.');
    }
  }

  private async toColumns({ productName, description, price, stock, category }: CreateProductDto) {
    return {
      productName,
      description,
      price: String(price),
      stock,
      Categories: await this.categories.findByNames(category),
    };
  }
}
