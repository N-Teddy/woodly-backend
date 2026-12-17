import { NotFoundException } from '@nestjs/common';
import type { FindOptionsWhere, ObjectLiteral, Repository } from 'typeorm';

export function orNotFound<Entity>(entity: Entity | null, name: string): Entity {
  if (!entity) {
    throw new NotFoundException(`${name} not found.`);
  }
  return entity;
}

export async function deleteOrNotFound<Entity extends ObjectLiteral>(
  repository: Repository<Entity>,
  where: FindOptionsWhere<Entity>,
  name: string,
): Promise<void> {
  const { affected } = await repository.delete(where);
  if (!affected) {
    throw new NotFoundException(`${name} not found.`);
  }
}
