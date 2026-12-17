import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, type FindManyOptions, Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service.js';
import { deleteImages } from '../common/image-upload.js';
import { loaded } from '../common/loaded.js';
import { deleteOrNotFound, orNotFound } from '../common/not-found.js';
import { Product } from './product.entity.js';
import { ProductImage } from './product-image.entity.js';
import type {
  CreateProductDto,
  ProductDetailsDto,
  ProductFieldsDto,
  UpdateProductDto,
} from './products.dto.js';

const withDetails = {
  relations: { Categories: true, Images: true },
  order: { productId: 'ASC', Images: { productImageId: 'ASC' } },
} satisfies FindManyOptions<Product>;

const toDetails = (product: Product) => loaded(product, 'Images', 'Categories');

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product) private readonly products: Repository<Product>,
    private readonly dataSource: DataSource,
    private readonly categories: CategoriesService,
  ) {}

  async findAll(): Promise<ProductDetailsDto[]> {
    return (await this.products.find(withDetails)).map(toDetails);
  }

  async findOne(productId: number): Promise<ProductDetailsDto> {
    const product = await this.products.findOne({ where: { productId }, ...withDetails });
    return toDetails(orNotFound(product, 'Product'));
  }

  async create(body: CreateProductDto, images: string[]): Promise<ProductDetailsDto> {
    // Saved in one transaction, together with its images and category links
    const { productId } = await this.products.save({
      ...(await this.toColumns(body)),
      Images: images.map((imageUrl) => ({ imageUrl })),
    });
    return this.findOne(productId);
  }

  /** Without new images, the current ones are kept. */
  async update(
    productId: number,
    body: UpdateProductDto,
    images: string[],
  ): Promise<ProductDetailsDto> {
    const changes = await this.toColumns(body);

    const replaced = await this.dataSource.transaction(async (manager) => {
      const product = orNotFound(await manager.findOneBy(Product, { productId }), 'Product');
      await manager.save(Product, Object.assign(product, changes));

      if (images.length === 0) {
        return [];
      }
      const oldImages = await manager.findBy(ProductImage, { productId });
      await manager.delete(ProductImage, { productId });
      await manager.insert(
        ProductImage,
        images.map((imageUrl) => ({ imageUrl, productId })),
      );
      return oldImages;
    });
    await deleteImages(replaced.map(({ imageUrl }) => imageUrl));

    return this.findOne(productId);
  }

  async remove(productId: number): Promise<void> {
    const { Images } = await this.findOne(productId);
    await deleteOrNotFound(this.products, { productId }, 'Product');
    await deleteImages(Images.map(({ imageUrl }) => imageUrl));
  }

  private async toColumns({ productName, description, price, stock, category }: ProductFieldsDto) {
    return {
      productName,
      description,
      price: String(price),
      stock,
      Categories: await this.categories.findByNames(category),
    };
  }
}
