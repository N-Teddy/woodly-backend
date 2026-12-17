export type Loaded<Entity, Relations extends keyof Entity> = Entity & {
  [Relation in Relations]-?: NonNullable<Entity[Relation]>;
};

const hasAll = <Entity, Relations extends keyof Entity>(
  entity: Entity,
  relations: Relations[],
): entity is Loaded<Entity, Relations> => relations.every((relation) => entity[relation] != null);

/** TypeORM's types cannot tell which relations a query loaded: this checks it and adds it to the type. */
export function loaded<Entity, Relations extends keyof Entity>(
  entity: Entity,
  ...relations: Relations[]
): Loaded<Entity, Relations> {
  if (!hasAll(entity, relations)) {
    throw new Error(`The query did not load ${relations.map(String).join(' and ')}`);
  }
  return entity;
}
