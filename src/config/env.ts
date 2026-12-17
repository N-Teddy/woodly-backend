import { plainToInstance } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, validateSync } from 'class-validator';
import { ToNumber } from '../common/transforms.js';

export class Env {
  @IsString()
  @IsNotEmpty()
  DATABASE_NAME!: string;

  @IsString()
  @IsNotEmpty()
  POSTGRES_USERNAME!: string;

  @IsString()
  POSTGRES_PASSWORD!: string;

  @ToNumber()
  @IsInt()
  PORT!: number;

  @IsString()
  @IsNotEmpty()
  JWT_SECRET!: string;
}

/** Stop at startup, naming the variables to fix, instead of failing on a later request. */
export function validateEnv(values: Record<string, unknown>): Env {
  const env = plainToInstance(Env, values);
  const errors = validateSync(env);
  if (errors.length > 0) {
    throw new Error(`Check these variables in .env: ${errors.map((e) => e.property).join(', ')}`);
  }
  return env;
}
