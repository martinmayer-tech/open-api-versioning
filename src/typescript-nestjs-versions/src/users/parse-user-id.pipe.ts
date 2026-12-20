import { ArgumentMetadata, BadRequestException, Injectable, ParseIntPipe, PipeTransform } from '@nestjs/common';

export const MAX_USER_ID = 2_147_483_647;

// ADR-0031: an id outside 1 to 2147483647 gets the same 400 as a non-integer id.
@Injectable()
export class ParseUserIdPipe implements PipeTransform<string, Promise<number>> {
  private readonly parseInt = new ParseIntPipe();

  async transform(value: string, metadata: ArgumentMetadata): Promise<number> {
    // Without the optional flag, ParseIntPipe throws on a missing value and never returns null.
    const id = (await this.parseInt.transform(value, metadata)) as number;
    if (id < 1 || id > MAX_USER_ID) {
      throw new BadRequestException(`Validation failed (id must be from 1 to ${MAX_USER_ID})`);
    }
    return id;
  }
}
