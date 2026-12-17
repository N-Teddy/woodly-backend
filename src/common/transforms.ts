import { Transform } from 'class-transformer';

/** Form fields arrive as strings. Blank and non-text values are left as they are, to fail validation. */
export const ToNumber = (): PropertyDecorator =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' && value.trim() !== '' ? Number(value) : value,
  );

/** Accept a single value where a list is expected. */
export const ToArray = (): PropertyDecorator =>
  Transform(({ value }: { value: unknown }) =>
    value === undefined || Array.isArray(value) ? value : [value],
  );
