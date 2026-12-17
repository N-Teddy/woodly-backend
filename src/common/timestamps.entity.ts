import { CreateDateColumn, UpdateDateColumn } from 'typeorm';

/** Columns shared by every entity, maintained by TypeORM. */
export abstract class Timestamps {
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}
