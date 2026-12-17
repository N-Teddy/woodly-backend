import { existsSync } from 'node:fs';
import { plainToInstance } from 'class-transformer';
import { IsString, validateSync } from 'class-validator';
import { IsInteger, IsText } from '../common/validation.js';

class Env {
  @IsText()
  DATABASE_HOST = 'localhost';

  @IsText()
  DATABASE_NAME!: string;

  @IsText()
  POSTGRES_USERNAME!: string;

  @IsString()
  POSTGRES_PASSWORD!: string;

  @IsInteger(1, 65_535)
  PORT!: number;

  @IsText()
  JWT_SECRET!: string;

  /** The only website that may call the API from a browser. */
  @IsText()
  FRONTEND_URL = 'http://localhost:3000';

  /**
   * How many proxies stand in front of the server. Too low: all visitors share one login limit.
   * Too high: visitors can fake their address and avoid the limit.
   */
  @IsInteger(0, 10)
  TRUST_PROXY_HOPS = 0;
}

/** Stop at startup, naming the variables to fix, instead of failing on a later request. */
function loadEnv(): Env {
  if (existsSync('.env')) {
    process.loadEnvFile();
  }
  const values = plainToInstance(Env, { ...process.env });
  const errors = validateSync(values);
  if (errors.length > 0) {
    throw new Error(`Check these variables in .env: ${errors.map((e) => e.property).join(', ')}`);
  }
  return values;
}

export const env = loadEnv();
