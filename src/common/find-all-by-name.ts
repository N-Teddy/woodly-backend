import { BadRequestException } from '@nestjs/common';
import { type FindOptionsWhere, In, type ObjectLiteral, type Repository } from 'typeorm';

/** Find the row of every name, rejecting names that do not exist. */
export async function findAllByName<Entity extends ObjectLiteral>(
  repository: Repository<Entity>,
  column: keyof Entity & string,
  names: string[],
): Promise<Entity[]> {
  const unique = [...new Set(names.map((name) => name.toLowerCase()))];
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- TypeScript cannot check a computed key of a generic type
  const where = { [column]: In(unique) } as FindOptionsWhere<Entity>;
  const rows = await repository.find({ where });

  if (rows.length !== unique.length) {
    throw new BadRequestException(`Invalid ${column}(s).`);
  }
  return rows;
}
