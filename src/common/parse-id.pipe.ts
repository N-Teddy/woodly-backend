import { Injectable, NotFoundException, type PipeTransform } from '@nestjs/common';

/** Anything that cannot be an id matches no record. The length keeps it within PostgreSQL's integer. */
@Injectable()
export class ParseIdPipe implements PipeTransform<string, number> {
  transform(value: string): number {
    if (!/^\d{1,9}$/.test(value)) {
      throw new NotFoundException('Not found.');
    }
    return Number(value);
  }
}
