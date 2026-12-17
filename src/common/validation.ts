import { applyDecorators } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { ArrayNotEmpty, IsInt, IsString, Matches, Max, Min } from 'class-validator';

const MAX_POSTGRES_INTEGER = 2_147_483_647;

/** Form fields arrive as strings. Blank and non-text values are left as they are, to fail validation. */
export const ToNumber = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' && value.trim() !== '' ? Number(value) : value,
  );

/** Text with at least one visible character. */
export const IsText = () =>
  applyDecorators(IsString(), Matches(/\S/, { message: '$property must not be blank' }));

/** A whole number, also accepted as a string. The default range is that of an id. */
export const IsInteger = (minimum = 1, maximum = MAX_POSTGRES_INTEGER) =>
  applyDecorators(
    ToNumber(),
    IsInt(),
    Min(minimum),
    Max(maximum),
    ApiProperty({ type: 'integer', minimum, maximum }),
  );

/** One or more names; a single one may be sent without a list. */
export const IsNameList = () =>
  applyDecorators(
    Transform(({ value }: { value: unknown }) =>
      value === undefined || Array.isArray(value) ? value : [value],
    ),
    IsString({ each: true }),
    ArrayNotEmpty(),
    ApiProperty({ type: [String], description: 'One or more names' }),
  );
